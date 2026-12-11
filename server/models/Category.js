const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    short_name: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    special_instructions: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Category", categorySchema);
