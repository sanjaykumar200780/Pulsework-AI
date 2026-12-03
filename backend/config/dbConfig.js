const mongoose = require("mongoose");

const LOCAL_URI = "mongodb://127.0.0.1:27017/pulsework";

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI || LOCAL_URI;

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  console.log(
    `MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`
  );
};

module.exports = connectDB;
