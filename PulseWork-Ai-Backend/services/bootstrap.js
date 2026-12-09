import bcrypt from "bcryptjs";

const sampleEmployee = {
  name: "Sample Team Member",
  email: "sample.member@example.test",
  department: "Operations",
  title: "Team Member",
  active: true,
};

export async function seedBootstrapData(models, config) {
  const result = { admin: "not_configured", sampleEmployee: "skipped" };

  if (config.adminEmail && config.adminPassword) {
    const email = config.adminEmail.trim().toLowerCase();
    const admin = await models.User.findOne({ email });
    if (!admin) {
      const passwordHash = await bcrypt.hash(config.adminPassword, config.bcryptCost);
      await models.User.create({
        name: "Pulsework Admin",
        email,
        passwordHash,
        role: "admin",
        status: "active",
      });
      result.admin = "created";
    } else if (admin.status !== "active") {
      result.admin = "disabled";
    } else if (admin.role !== "admin") {
      admin.role = "admin";
      await admin.save();
      result.admin = "promoted";
    } else {
      result.admin = "unchanged";
    }
  }

  if (config.seedSampleEmployee) {
    const upsert = await models.Employee.updateOne(
      { email: sampleEmployee.email },
      { $setOnInsert: sampleEmployee },
      { upsert: true },
    );
    result.sampleEmployee = upsert.upsertedCount > 0 ? "created" : "exists";
  }

  return result;
}
