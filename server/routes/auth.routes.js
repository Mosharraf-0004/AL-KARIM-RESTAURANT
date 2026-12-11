const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { getJwtSecret, requireAuth } = require("../middleware/auth");

const router = express.Router();

function signUserToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: "7d" }
  );
}

function normalizePhoneDigits(raw) {
  let digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  }
  return digits.slice(-10);
}

// POST /api/auth/login (customer login)
router.post("/login", async (req, res, next) => {
  try {
    const identifier = String(req.body.identifier || "").trim().toLowerCase();
    const password = String(req.body.password || "").trim();

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter your email or mobile number and password.",
      });
    }

    const phoneDigits = normalizePhoneDigits(identifier);
    const queryConditions = [{ email: identifier }, { username: identifier }];
    if (phoneDigits.length === 10) {
      queryConditions.push({ phoneDigits });
    }

    const user = await User.findOne({
      role: "user",
      $or: queryConditions,
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid user credentials. Please try again or register.",
      });
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid user credentials. Please try again or register.",
      });
    }

    const token = signUserToken(user);
    return res.json({
      success: true,
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/register (new customer registration)
router.post("/register", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const phoneDigits = normalizePhoneDigits(req.body.phone);
    const password = String(req.body.password || "").trim();

    if (!name || !email || !/^[6-9]\d{9}$/.test(phoneDigits) || password.length < 4) {
      return res.status(400).json({
        success: false,
        message:
          "Enter a valid name, email, 10-digit Indian mobile number, and password (min 4 chars).",
      });
    }

    const existing = await User.findOne({
      $or: [{ email }, { phoneDigits }],
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "An account with this email or mobile number already exists.",
      });
    }

    const formattedPhone = "+91 " + phoneDigits.slice(0, 5) + " " + phoneDigits.slice(5);
    const passwordHash = await bcrypt.hash(password, 10);
    const nameParts = name.split(/\s+/);

    const newUser = await User.create({
      id: "USR-" + Math.floor(1000 + Math.random() * 9000),
      name,
      email,
      username: email.split("@")[0],
      phone: formattedPhone,
      phoneDigits,
      passwordHash,
      role: "user",
      preferences: {
        firstName: nameParts[0] || "",
        lastName: nameParts.slice(1).join(" ") || "",
        email,
        phone: formattedPhone,
        favDish: "BR1",
      },
    });

    const token = signUserToken(newUser);
    return res.status(201).json({
      success: true,
      token,
      user: newUser.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/admin/login
router.post("/admin/login", async (req, res, next) => {
  try {
    const identifier = String(req.body.identifier || "").trim().toLowerCase();
    const password = String(req.body.password || "").trim();

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter the admin ID and password.",
      });
    }

    const adminUser = await User.findOne({
      role: "admin",
      $or: [{ email: identifier }, { username: identifier }],
    });

    if (!adminUser) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials.",
      });
    }

    const validPassword = await bcrypt.compare(password, adminUser.passwordHash);
    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials.",
      });
    }

    const token = signUserToken(adminUser);
    return res.json({
      success: true,
      token,
      user: adminUser.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/auth/me
router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findOne({ id: req.user.id });
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    return res.json({ user: user.toSafeObject() });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
