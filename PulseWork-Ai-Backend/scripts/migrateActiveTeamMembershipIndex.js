import mongoose from "mongoose";
import Team from "../model/Team.js";
import { connectDB, databaseNameFromUri } from "../config/dbConfig.js";
import { DEFAULT_MONGODB_URI } from "../config/envConfig.js";

const uri = process.env.MONGODB_URI || DEFAULT_MONGODB_URI;
const databaseName = databaseNameFromUri(uri);
const args = new Map(process.argv.slice(2).map((arg) => {
  const [key, ...value] = arg.replace(/^--/, "").split("=");
  return [key, value.join("=")];
}));
const mode = args.get("mode") || "dry-run";
const indexName = "unique_active_team_members";

if (!["dry-run", "apply", "rollback"].includes(mode)) {
  throw new Error("Use --mode=dry-run, --mode=apply, or --mode=rollback");
}
if (mode !== "dry-run" && args.get("confirm-db") !== databaseName) {
  throw new Error(`Applying or rolling back requires --confirm-db=${databaseName}`);
}

async function collectionExists() {
  return mongoose.connection.db
    .listCollections({ name: Team.collection.collectionName }, { nameOnly: true })
    .hasNext();
}

async function run() {
  await connectDB(uri, { autoIndex: false });

  if (mode === "rollback") {
    if (await collectionExists()) {
      const indexes = await Team.collection.indexes();
      if (indexes.some((index) => index.name === indexName)) {
        await Team.collection.dropIndex(indexName);
      }
    }
    console.info(`Team membership index rollback complete in database ${databaseName}`);
    return;
  }

  const conflicts = await Team.aggregate([
    { $match: { active: true } },
    { $unwind: "$members" },
    { $group: { _id: "$members", teams: { $addToSet: "$_id" }, count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
    { $sort: { count: -1 } },
  ]);
  const indexes = await collectionExists() ? await Team.collection.indexes() : [];
  const indexExists = indexes.some((index) => index.name === indexName);

  console.info(`Active team membership check (${mode}) in database ${databaseName}: ${conflicts.length} conflicting employee memberships; index ${indexExists ? "present" : "missing"}`);
  for (const conflict of conflicts) {
    console.info(`Employee ${conflict._id} appears in teams ${conflict.teams.join(", ")}`);
  }

  if (mode === "dry-run") return;
  if (conflicts.length) {
    throw new Error("Resolve duplicate active team memberships before applying the unique index");
  }
  if (!indexExists) {
    await Team.collection.createIndex(
      { members: 1 },
      {
        name: indexName,
        unique: true,
        partialFilterExpression: { active: true, "members.0": { $exists: true } },
      },
    );
  }
  console.info(`Team membership index applied in database ${databaseName}`);
}

run()
  .catch((error) => {
    console.error("Team membership index migration failed", { name: error.name, message: error.message });
    process.exitCode = 1;
  })
  .finally(async () => mongoose.disconnect());
