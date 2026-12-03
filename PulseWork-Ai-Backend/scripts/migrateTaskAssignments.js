import mongoose from "mongoose";
import Employee from "../model/Employee.js";
import Task from "../model/Task.js";
import { connectDB, databaseNameFromUri } from "../config/dbConfig.js";
import { DEFAULT_MONGODB_URI } from "../config/envConfig.js";

const uri = process.env.MONGODB_URI || DEFAULT_MONGODB_URI;
const databaseName = databaseNameFromUri(uri);
const args = new Map(process.argv.slice(2).map((arg) => {
  const [key, ...value] = arg.replace(/^--/, "").split("=");
  return [key, value.join("=")];
}));
const mode = args.get("mode") || "dry-run";

if (!["dry-run", "apply", "rollback"].includes(mode)) {
  throw new Error("Use --mode=dry-run, --mode=apply, or --mode=rollback");
}
if (mode !== "dry-run" && args.get("confirm-db") !== databaseName) {
  throw new Error(`Applying or rolling back requires --confirm-db=${databaseName}`);
}

async function findEmployee(value) {
  if (mongoose.isValidObjectId(value)) {
    const byId = await Employee.findById(value).select("_id");
    if (byId) return byId;
  }
  return Employee.findOne({ $or: [{ email: value.toLowerCase() }, { name: value }] }).select("_id");
}

async function run() {
  await connectDB(uri);
  const collection = Task.collection;
  if (mode === "rollback") {
    const filter = { legacyAssignedTo: { $exists: true } };
    const count = await collection.countDocuments(filter);
    console.info(`Rollback ${mode}: ${count} migrated task assignments in database ${databaseName}`);
    if (count) {
      await collection.updateMany(filter, [
        { $set: { assignedTo: "$legacyAssignedTo" } },
        { $unset: ["assignedEmployee", "legacyAssignedTo"] },
      ]);
    }
    return;
  }

  const oldTasks = await collection.find({ assignedTo: { $type: "string" } }).toArray();
  let matches = 0;
  let unresolved = 0;
  for (const task of oldTasks) {
    const employee = await findEmployee(task.assignedTo);
    if (employee) matches += 1;
    else unresolved += 1;
    if (mode === "apply" && employee) {
      await collection.updateOne(
        { _id: task._id, assignedTo: task.assignedTo },
        {
          $set: { assignedEmployee: employee._id, legacyAssignedTo: task.assignedTo },
          $unset: { assignedTo: "" },
        },
      );
    }
  }
  console.info(`Task assignment migration (${mode}) in database ${databaseName}: ${oldTasks.length} candidates, ${matches} matches, ${unresolved} unresolved`);
}

run()
  .catch((error) => {
    console.error("Task assignment migration failed", { name: error.name });
    process.exitCode = 1;
  })
  .finally(async () => mongoose.disconnect());
