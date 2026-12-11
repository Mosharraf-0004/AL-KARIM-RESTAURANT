const bcrypt = require("bcryptjs");
const Category = require("../models/Category");
const MenuItem = require("../models/MenuItem");
const User = require("../models/User");

const DEFAULT_CATEGORIES = [
  {
    short_name: "BR",
    name: "Biryani & Pulao",
    image: "images/menu-tile.jpg",
    special_instructions:
      "Authentic Kolkata Dum Biryani cooked with long-grain Basmati rice, saffron, golden potato & aromatic spices. Served with Raita.",
  },
  {
    short_name: "MC",
    name: "Mughlai & Curries",
    image: "images/menu/curries.jpg",
    special_instructions:
      "Slow-cooked Kolkata Mughlai gravies and rich North Indian curries prepared fresh daily.",
  },
  {
    short_name: "TK",
    name: "Tandoor & Kebabs",
    image: "images/specials-tile.jpg",
    special_instructions:
      "Charcoal-grilled in our clay tandoor and served hot with green mint chutney & onion rings.",
  },
  {
    short_name: "BP",
    name: "Breads & Parathas",
    image: "images/menu/breads.jpg",
    special_instructions:
      "Freshly baked tandoori rotis, naans & crispy Kolkata-style Mughlai parathas.",
  },
  {
    short_name: "SP",
    name: "Kolkata Specials",
    image: "images/specials-tile.jpg",
    special_instructions:
      "House-special Kolkata combos, kathi rolls & signature dishes.",
  },
  {
    short_name: "DD",
    name: "Desserts & Drinks",
    image: "images/menu/desserts.jpg",
    special_instructions:
      "Traditional Indian desserts and refreshing beverages.",
  },
];

const DEFAULT_MENU_ITEMS = [
  {
    category: "BR",
    short_name: "BR1",
    name: "Kolkata Chicken Dum Biryani",
    description:
      "Fragrant Basmati rice slow-cooked on dum with tender spiced chicken, Kolkata aloo, boiled egg, and saffron. Served with cucumber raita.",
    price_small: 190,
    small_portion_name: "Half Plate",
    price_large: 260,
    large_portion_name: "Full Plate",
    image: "images/menu-tile.jpg",
    available: true,
  },
  {
    category: "BR",
    short_name: "BR2",
    name: "Kolkata Mutton Dum Biryani",
    description:
      "Succulent bone-in mutton marinated overnight in yogurt and royal spices, layered with saffron Basmati rice and soft aloo.",
    price_small: 260,
    small_portion_name: "Half Plate",
    price_large: 360,
    large_portion_name: "Full Plate",
    image: "images/menu-tile.jpg",
    available: true,
  },
  {
    category: "BR",
    short_name: "BR3",
    name: "Aloo Dum Biryani (Veg)",
    description:
      "Classic Kolkata vegetarian biryani featuring spiced golden potatoes, caramelized onions, rose water, and saffron rice with raita.",
    price_small: 140,
    small_portion_name: "Half Plate",
    price_large: 200,
    large_portion_name: "Full Plate",
    image: "images/menu-tile.jpg",
    available: true,
  },
  {
    category: "BR",
    short_name: "BR4",
    name: "Egg Dum Biryani",
    description:
      "Aromatic saffron biryani rice cooked with two spiced masala eggs, golden Kolkata potato, and caramelized onions.",
    price_small: 160,
    small_portion_name: "Half Plate",
    price_large: 220,
    large_portion_name: "Full Plate",
    image: "images/menu-tile.jpg",
    available: true,
  },
  {
    category: "BR",
    short_name: "BR5",
    name: "Shahi Chicken Pulao",
    description:
      "Mildly sweet and rich ghee-roasted Basmati pulao cooked with tender chicken, cashews, raisins, and whole garam masala.",
    price_small: null,
    small_portion_name: "",
    price_large: 230,
    large_portion_name: "Per Plate",
    image: "images/menu-tile.jpg",
    available: true,
  },
  {
    category: "MC",
    short_name: "MC1",
    name: "Kolkata Chicken Chaap",
    description:
      "Iconic Kolkata slow-braised chicken leg quarter cooked in rich cashew, poppy seed, saffron, and kewra gravy.",
    price_small: null,
    small_portion_name: "",
    price_large: 220,
    large_portion_name: "Per Plate",
    image: "images/menu/curries.jpg",
    available: true,
  },
  {
    category: "MC",
    short_name: "MC2",
    name: "Mutton Rezala",
    description:
      "Tender mutton simmered in a velvety white yogurt, cashew, and white-pepper Mughlai gravy finished with rose water.",
    price_small: null,
    small_portion_name: "",
    price_large: 290,
    large_portion_name: "Per Plate",
    image: "images/menu/curries.jpg",
    available: true,
  },
  {
    category: "MC",
    short_name: "MC3",
    name: "Butter Chicken (Murgh Makhani)",
    description:
      "Char-grilled chicken tikka simmered in creamy tomato-butter gravy with fenugreek leaves and mild spices.",
    price_small: 240,
    small_portion_name: "Half Plate",
    price_large: 340,
    large_portion_name: "Full Plate",
    image: "images/menu/curries.jpg",
    available: true,
  },
  {
    category: "MC",
    short_name: "MC4",
    name: "Kolkata Mutton Kosha",
    description:
      "Slow-roasted Bengali-style dark spicy mutton curry caramelized with onions, ginger, garlic, and mustard oil.",
    price_small: null,
    small_portion_name: "",
    price_large: 310,
    large_portion_name: "Per Plate",
    image: "images/menu/curries.jpg",
    available: true,
  },
  {
    category: "MC",
    short_name: "MC5",
    name: "Paneer Butter Masala",
    description:
      "Soft cottage cheese cubes cooked in rich spiced tomato-cashew butter gravy topped with fresh cream.",
    price_small: null,
    small_portion_name: "",
    price_large: 210,
    large_portion_name: "Per Plate",
    image: "images/menu/curries.jpg",
    available: true,
  },
  {
    category: "MC",
    short_name: "MC6",
    name: "Dal Makhani",
    description:
      "Whole black urad lentils slow-simmered overnight with tomatoes, ginger, butter, and fresh cream.",
    price_small: null,
    small_portion_name: "",
    price_large: 170,
    large_portion_name: "Per Plate",
    image: "images/menu/curries.jpg",
    available: true,
  },
  {
    category: "TK",
    short_name: "TK1",
    name: "Chicken Tikka Kebab (6 Pcs)",
    description:
      "Boneless chicken marinated in hung curd, Kashmiri red chilli, and tandoori spices, roasted over charcoal.",
    price_small: null,
    small_portion_name: "",
    price_large: 240,
    large_portion_name: "Per Plate",
    image: "images/specials-tile.jpg",
    available: true,
  },
  {
    category: "TK",
    short_name: "TK2",
    name: "Mutton Seekh Kebab (4 Pcs)",
    description:
      "Minced mutton skewers spiced with fresh coriander, green chilli, and roasted cumin, cooked in the tandoor.",
    price_small: null,
    small_portion_name: "",
    price_large: 280,
    large_portion_name: "Per Plate",
    image: "images/specials-tile.jpg",
    available: true,
  },
  {
    category: "TK",
    short_name: "TK3",
    name: "Tandoori Chicken",
    description:
      "Classic bone-in chicken marinated in spiced yogurt and lemon juice, smoky and juicy straight from the clay oven.",
    price_small: 230,
    small_portion_name: "Half Plate",
    price_large: 420,
    large_portion_name: "Full Plate",
    image: "images/specials-tile.jpg",
    available: true,
  },
  {
    category: "TK",
    short_name: "TK4",
    name: "Chicken Reshmi Kebab (6 Pcs)",
    description:
      "Melt-in-mouth boneless chicken marinated with cashew paste, cream, cheese, and gentle white pepper.",
    price_small: null,
    small_portion_name: "",
    price_large: 260,
    large_portion_name: "Per Plate",
    image: "images/specials-tile.jpg",
    available: true,
  },
  {
    category: "TK",
    short_name: "TK5",
    name: "Paneer Tikka (6 Pcs)",
    description:
      "Charred paneer cubes, bell peppers, and onions marinated in spiced yogurt and ajwain.",
    price_small: null,
    small_portion_name: "",
    price_large: 210,
    large_portion_name: "Per Plate",
    image: "images/specials-tile.jpg",
    available: true,
  },
  {
    category: "BP",
    short_name: "BP1",
    name: "Kolkata Mughlai Paratha (Chicken)",
    description:
      "Crispy golden pan-fried paratha stuffed with spiced minced chicken, egg, and onions. Served with potato curry.",
    price_small: null,
    small_portion_name: "",
    price_large: 160,
    large_portion_name: "Per Plate",
    image: "images/menu/breads.jpg",
    available: true,
  },
  {
    category: "BP",
    short_name: "BP2",
    name: "Butter Naan",
    description:
      "Soft tandoor-baked leavened flatbread brushed generously with melted butter.",
    price_small: null,
    small_portion_name: "",
    price_large: 55,
    large_portion_name: "Per Piece",
    image: "images/menu/breads.jpg",
    available: true,
  },
  {
    category: "BP",
    short_name: "BP3",
    name: "Garlic Naan",
    description:
      "Fluffy tandoori naan topped with freshly minced garlic, coriander leaves, and butter.",
    price_small: null,
    small_portion_name: "",
    price_large: 70,
    large_portion_name: "Per Piece",
    image: "images/menu/breads.jpg",
    available: true,
  },
  {
    category: "BP",
    short_name: "BP4",
    name: "Lachha Paratha",
    description:
      "Multi-layered flaky whole-wheat paratha baked crisp in the tandoor.",
    price_small: null,
    small_portion_name: "",
    price_large: 50,
    large_portion_name: "Per Piece",
    image: "images/menu/breads.jpg",
    available: true,
  },
  {
    category: "BP",
    short_name: "BP5",
    name: "Tandoori Roti",
    description:
      "Traditional whole-wheat flatbread baked fresh inside the clay tandoor.",
    price_small: null,
    small_portion_name: "",
    price_large: 30,
    large_portion_name: "Per Piece",
    image: "images/menu/breads.jpg",
    available: true,
  },
  {
    category: "SP",
    short_name: "SP1",
    name: "Al Karim Shahi Biryani & Chaap Combo",
    description:
      "Our signature Lake Town combo: Half Plate Chicken Dum Biryani paired with 1 full Chicken Chaap and raita.",
    price_small: null,
    small_portion_name: "",
    price_large: 370,
    large_portion_name: "Per Plate",
    image: "images/menu-tile.jpg",
    available: true,
  },
  {
    category: "SP",
    short_name: "SP2",
    name: "Kolkata Chicken Kathi Roll",
    description:
      "Flaky egg-coated paratha wrapped around smoky chicken tikka, sliced onions, green chillies, and lime juice.",
    price_small: null,
    small_portion_name: "",
    price_large: 110,
    large_portion_name: "Per Piece",
    image: "images/menu/breads.jpg",
    available: true,
  },
  {
    category: "SP",
    short_name: "SP3",
    name: "Kolkata Mutton Kathi Roll",
    description:
      "Juicy tandoor-roasted mutton seekh & boti wrapped in a crisp egg paratha with tangy chaat masala.",
    price_small: null,
    small_portion_name: "",
    price_large: 150,
    large_portion_name: "Per Piece",
    image: "images/menu/breads.jpg",
    available: true,
  },
  {
    category: "SP",
    short_name: "SP4",
    name: "Royal Kolkata Mughlai Thali",
    description:
      "Complete feast with Chicken Dum Biryani, Mutton Kosha, 1 Butter Naan, 2 Pcs Chicken Tikka, Raita & Matka Firni.",
    price_small: null,
    small_portion_name: "",
    price_large: 450,
    large_portion_name: "Per Plate",
    image: "images/specials-tile.jpg",
    available: true,
  },
  {
    category: "DD",
    short_name: "DD1",
    name: "Kolkata Matka Firni",
    description:
      "Slow-simmered ground basmati rice pudding set in an earthen clay pot with saffron, cardamom, and pistachios.",
    price_small: null,
    small_portion_name: "",
    price_large: 80,
    large_portion_name: "Per Bowl",
    image: "images/menu/desserts.jpg",
    available: true,
  },
  {
    category: "DD",
    short_name: "DD2",
    name: "Shahi Tukda",
    description:
      "Golden ghee-toasted bread soaked in saffron sugar syrup and topped with thick creamy rabri and dry fruits.",
    price_small: null,
    small_portion_name: "",
    price_large: 110,
    large_portion_name: "Per Plate",
    image: "images/menu/desserts.jpg",
    available: true,
  },
  {
    category: "DD",
    short_name: "DD3",
    name: "Sweet Mango Lassi",
    description:
      "Thick, chilled churned yogurt blended with ripe Alphonso mango pulp and a pinch of cardamom.",
    price_small: null,
    small_portion_name: "",
    price_large: 90,
    large_portion_name: "Per Glass",
    image: "images/menu/desserts.jpg",
    available: true,
  },
  {
    category: "DD",
    short_name: "DD4",
    name: "Masala Chaas (Buttermilk)",
    description:
      "Refreshing spiced yogurt cooler tempered with roasted cumin, fresh mint, and black salt.",
    price_small: null,
    small_portion_name: "",
    price_large: 60,
    large_portion_name: "Per Glass",
    image: "images/menu/desserts.jpg",
    available: true,
  },
];

/**
 * Seeds default categories, menu items, demo user, and admin account if missing.
 */
async function seedDatabase() {
  const categoryCount = await Category.countDocuments();
  if (categoryCount === 0) {
    await Category.insertMany(DEFAULT_CATEGORIES);
    console.log("Seeded default categories.");
  }

  const itemCount = await MenuItem.countDocuments();
  if (itemCount === 0) {
    await MenuItem.insertMany(DEFAULT_MENU_ITEMS);
    console.log("Seeded default menu items.");
  }

  const demoUserExists = await User.findOne({ email: "user@alkarim.in" });
  if (!demoUserExists) {
    const userHash = await bcrypt.hash("user123", 10);
    await User.create({
      id: "USR-1001",
      name: "Rahul Chatterjee",
      email: "user@alkarim.in",
      username: "user",
      phone: "+91 98300 12345",
      phoneDigits: "9830012345",
      passwordHash: userHash,
      role: "user",
      preferences: {
        firstName: "Rahul",
        lastName: "Chatterjee",
        email: "user@alkarim.in",
        phone: "+91 98300 12345",
        favDish: "BR1",
      },
    });
    console.log("Seeded demo user (user@alkarim.in).");
  }

  const adminExists = await User.findOne({ email: "admin@alkarim.in" });
  if (!adminExists) {
    const adminHash = await bcrypt.hash("admin123", 10);
    await User.create({
      id: "ADM-0001",
      name: "Al Karim Admin",
      email: "admin@alkarim.in",
      username: "admin",
      phone: "+91 82103 59000",
      phoneDigits: "8210359000",
      passwordHash: adminHash,
      role: "admin",
      preferences: null,
    });
    console.log("Seeded admin account (admin@alkarim.in).");
  }
}

/**
 * Restores the menu collection to the default Indian dishes.
 */
async function resetMenuToDefaults() {
  await MenuItem.deleteMany({});
  await MenuItem.insertMany(DEFAULT_MENU_ITEMS);
  return MenuItem.find({}).sort({ category: 1, short_name: 1 }).lean();
}

module.exports = {
  DEFAULT_CATEGORIES,
  DEFAULT_MENU_ITEMS,
  seedDatabase,
  resetMenuToDefaults,
};
