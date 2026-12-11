const mongoose = require("mongoose");

/**
 * Connects to MongoDB Atlas using the MONGODB_URI environment variable.
 */
async function connectDB() {
  const uri = (process.env.MONGODB_URI || "").trim();

  if (
    !uri ||
    uri.includes("<username>") ||
    uri.includes("<password>") ||
    uri.includes("<db_password>")
  ) {
    throw new Error(
      "MONGODB_URI still contains placeholder credentials. Update .env with your real MongoDB Atlas password."
    );
  }

  mongoose.set("strictQuery", true);

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log("Connected to MongoDB Atlas:", mongoose.connection.host);
}

module.exports = connectDB;
