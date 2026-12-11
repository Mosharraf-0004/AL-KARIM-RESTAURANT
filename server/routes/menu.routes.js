const express = require("express");
const Category = require("../models/Category");
const MenuItem = require("../models/MenuItem");
const { requireAuth, requireAdmin } = require("../middleware/auth");
const { resetMenuToDefaults } = require("../seed/seedData");

const router = express.Router();

// GET /api/menu/categories
router.get("/categories", async (_req, res, next) => {
  try {
    const categories = await Category.find({}).sort({ _id: 1 }).lean();
    return res.json(categories);
  } catch (err) {
    return next(err);
  }
});

// GET /api/menu/items (available items only)
router.get("/items", async (_req, res, next) => {
  try {
    const items = await MenuItem.find({ available: { $ne: false } })
      .sort({ _id: 1 })
      .lean();
    return res.json(items);
  } catch (err) {
    return next(err);
  }
});

// GET /api/menu/admin/items (all items including hidden, admin only)
router.get("/admin/items", requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const items = await MenuItem.find({}).sort({ _id: 1 }).lean();
    return res.json(items);
  } catch (err) {
    return next(err);
  }
});

// GET /api/menu/category/:shortName
router.get("/category/:shortName", async (req, res, next) => {
  try {
    const catUpper = String(req.params.shortName || "").toUpperCase();
    const category = await Category.findOne({ short_name: catUpper }).lean();

    if (!category) {
      return res.json({
        category: { name: "Menu", special_instructions: "" },
        menu_items: [],
      });
    }

    const menuItems = await MenuItem.find({
      category: catUpper,
      available: { $ne: false },
    })
      .sort({ _id: 1 })
      .lean();

    return res.json({
      category,
      menu_items: menuItems,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/menu/items/:shortName
router.get("/items/:shortName", async (req, res, next) => {
  try {
    const upper = String(req.params.shortName || "").toUpperCase();
    const item = await MenuItem.findOne({
      short_name: upper,
      available: { $ne: false },
    }).lean();

    if (!item) {
      return res.status(404).json({ message: "Item not available." });
    }
    return res.json(item);
  } catch (err) {
    return next(err);
  }
});

// POST /api/menu/items (admin: add new dish)
router.post("/items", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const cat = String(req.body.category || "SP").toUpperCase().trim();
    const name = String(req.body.name || "").trim();
    const priceLarge = Number(req.body.price_large);

    if (!name || isNaN(priceLarge) || priceLarge <= 0) {
      return res
        .status(400)
        .json({ message: "Dish name and a positive price are required." });
    }

    let code = String(req.body.short_name || "").toUpperCase().trim();
    if (!code) {
      const existingInCat = await MenuItem.countDocuments({ category: cat });
      let suffix = existingInCat + 1;
      code = cat + suffix;
      while (await MenuItem.exists({ short_name: code })) {
        suffix++;
        code = cat + suffix;
      }
    }

    const categoryDoc = await Category.findOne({ short_name: cat }).lean();
    const catImage = categoryDoc ? categoryDoc.image : "images/menu-tile.jpg";

    await MenuItem.create({
      category: cat,
      short_name: code,
      name,
      description: String(
        req.body.description || "Freshly prepared authentic Indian dish."
      ).trim(),
      price_small: null,
      small_portion_name: "",
      price_large: priceLarge,
      large_portion_name: String(req.body.large_portion_name || "Per Plate").trim(),
      image: catImage,
      available: true,
    });

    const allItems = await MenuItem.find({}).sort({ _id: 1 }).lean();
    return res.status(201).json(allItems);
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/menu/items/:shortName/availability (admin)
router.patch(
  "/items/:shortName/availability",
  requireAuth,
  requireAdmin,
  async (req, res, next) => {
    try {
      const upper = String(req.params.shortName || "").toUpperCase();
      const item = await MenuItem.findOne({ short_name: upper });
      if (!item) {
        return res.status(404).json({ message: "Menu item not found." });
      }
      item.available = item.available === false;
      await item.save();

      const allItems = await MenuItem.find({}).sort({ _id: 1 }).lean();
      return res.json(allItems);
    } catch (err) {
      return next(err);
    }
  }
);

// PATCH /api/menu/items/:shortName/price (admin)
router.patch(
  "/items/:shortName/price",
  requireAuth,
  requireAdmin,
  async (req, res, next) => {
    try {
      const upper = String(req.params.shortName || "").toUpperCase();
      const priceNum = Number(req.body.price_large);
      if (isNaN(priceNum) || priceNum <= 0) {
        return res.status(400).json({ message: "Price must be greater than 0." });
      }

      const item = await MenuItem.findOne({ short_name: upper });
      if (!item) {
        return res.status(404).json({ message: "Menu item not found." });
      }
      item.price_large = priceNum;
      await item.save();

      const allItems = await MenuItem.find({}).sort({ _id: 1 }).lean();
      return res.json(allItems);
    } catch (err) {
      return next(err);
    }
  }
);

// POST /api/menu/reset (admin)
router.post("/reset", requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const items = await resetMenuToDefaults();
    return res.json(items);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
