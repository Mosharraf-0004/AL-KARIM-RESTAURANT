const express = require("express");
const Order = require("../models/Order");
const MenuItem = require("../models/MenuItem");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// POST /api/orders (place an order)
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const customer = req.body.customer || {};
    const rawItems = Array.isArray(req.body.items) ? req.body.items : [];

    if (rawItems.length === 0) {
      return res.status(400).json({ message: "Order must contain at least one item." });
    }
    if (!customer.name || !customer.phone || !customer.address) {
      return res.status(400).json({
        message: "Customer name, phone, and delivery address are required.",
      });
    }

    const codes = rawItems.map((i) => String(i.short_name || "").toUpperCase());
    const dbItems = await MenuItem.find({ short_name: { $in: codes } }).lean();
    const dbMap = new Map(dbItems.map((d) => [d.short_name.toUpperCase(), d]));

    let total = 0;
    const normalizedItems = rawItems.map((item) => {
      const code = String(item.short_name || "").toUpperCase();
      const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
      const dbItem = dbMap.get(code);
      const unitPrice = dbItem
        ? Number(dbItem.price_large || dbItem.price_small || item.price || 150)
        : Number(item.price || 0);

      total += unitPrice * qty;
      return {
        short_name: code,
        name: dbItem ? dbItem.name : String(item.name || code),
        description: dbItem ? dbItem.description : String(item.description || ""),
        price: unitPrice,
        portion: String(
          item.portion ||
            (dbItem && (dbItem.large_portion_name || dbItem.small_portion_name)) ||
            "Per Plate"
        ),
        quantity: qty,
      };
    });

    const orderId = "AK-" + Math.floor(100000 + Math.random() * 900000);
    const created = await Order.create({
      id: orderId,
      userId: req.user.id,
      date: new Date(),
      customer: {
        name: String(customer.name).trim(),
        phone: String(customer.phone).trim(),
        email: String(customer.email || req.user.email || "").trim(),
        address: String(customer.address).trim(),
        notes: String(customer.notes || "").trim(),
      },
      items: normalizedItems,
      total,
      status: "Placed",
    });

    return res.status(201).json(created.toObject());
  } catch (err) {
    return next(err);
  }
});

// GET /api/orders (admin: all placed orders)
router.get("/", requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const orders = await Order.find({}).sort({ date: -1 }).lean();
    return res.json(orders);
  } catch (err) {
    return next(err);
  }
});

// GET /api/orders/mine (current user's orders)
router.get("/mine", requireAuth, async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user.id })
      .sort({ date: -1 })
      .lean();
    return res.json(orders);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
