const mongoose = require("mongoose");

const menuItemSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    short_name: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    price_small: { type: Number, default: null },
    small_portion_name: { type: String, default: "" },
    price_large: { type: Number, required: true, min: 1 },
    large_portion_name: { type: String, default: "Per Plate" },
    image: { type: String, default: "images/menu-tile.jpg" },
    available: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MenuItem", menuItemSchema);
