const express = require("express");
const User = require("../models/User");
const MenuItem = require("../models/MenuItem");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// GET /api/preferences
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findOne({ id: req.user.id }).lean();
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    return res.json(user.preferences || null);
  } catch (err) {
    return next(err);
  }
});

// PUT /api/preferences
router.put("/", requireAuth, async (req, res, next) => {
  try {
    const favDish = String(req.body.favDish || "").trim().toUpperCase();
    if (favDish) {
      const exists = await MenuItem.exists({
        short_name: favDish,
        available: { $ne: false },
      });
      if (!exists) {
        return res.status(400).json({ message: "No such menu item exists." });
      }
    }

    const updatedPrefs = {
      firstName: String(req.body.firstName || "").trim(),
      lastName: String(req.body.lastName || "").trim(),
      email: String(req.body.email || "").trim().toLowerCase(),
      phone: String(req.body.phone || "").trim(),
      favDish,
    };

    const user = await User.findOneAndUpdate(
      { id: req.user.id },
      { $set: { preferences: updatedPrefs } },
      { new: true }
    ).lean();

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    return res.json(user.preferences);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
