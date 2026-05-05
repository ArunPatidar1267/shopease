require("dotenv").config({ path: "../.env" });
const mongoose = require("mongoose");
const Product = require("../models/Product");
const User = require("../models/User");

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/shopease";

const products = [
  // Electronics
  { name: "Sony WH-1000XM5 Headphones", description: "Industry-leading noise canceling with 30-hour battery life and crystal clear call quality.", price: 349.99, category: "Electronics", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800", stock: 45, rating: 4.8, reviews: 2341, featured: true },
  { name: "Apple AirPods Pro (3rd Gen)", description: "Active Noise Cancellation, Adaptive Audio, and MagSafe charging case.", price: 249.00, category: "Electronics", image: "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?auto=format&fit=crop&q=80&w=800", stock: 80, rating: 4.7, reviews: 5421, featured: true },
  { name: "Samsung 4K OLED Monitor 27\"", description: "Ultra-sharp 4K OLED display with 144Hz refresh rate, perfect for gaming and creative work.", price: 799.99, category: "Electronics", image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&q=80&w=800", stock: 20, rating: 4.6, reviews: 892 },
  { name: "Mechanical Keyboard RGB", description: "Tactile Cherry MX switches with per-key RGB lighting and aluminum frame.", price: 129.99, category: "Electronics", image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&q=80&w=800", stock: 60, rating: 4.5, reviews: 1203 },
  { name: "Logitech MX Master 3S", description: "Advanced wireless mouse with ultra-fast MagSpeed scrolling and 8K DPI sensor.", price: 99.99, category: "Electronics", image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&q=80&w=800", stock: 90, rating: 4.7, reviews: 3210 },
  { name: "GoPro HERO12 Black", description: "5.3K video, HyperSmooth 6.0 stabilization, and 27MP photos. Waterproof to 33ft.", price: 399.99, category: "Electronics", image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&q=80&w=800", stock: 35, rating: 4.6, reviews: 743, featured: true },

  // Clothing
  { name: "Premium Cotton Hoodie", description: "Ultra-soft 100% organic cotton hoodie with kangaroo pocket. Available in 8 colors.", price: 59.99, category: "Clothing", image: "https://images.unsplash.com/photo-1578932750294-f5075e85f44a?auto=format&fit=crop&q=80&w=800", stock: 200, rating: 4.4, reviews: 892, featured: true },
  { name: "Slim Fit Chino Pants", description: "Modern slim fit with stretch fabric. Perfect for work or casual wear.", price: 49.99, category: "Clothing", image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400&h=400&fit=crop", stock: 150, rating: 4.3, reviews: 567 },
  { name: "Running Shoes Pro", description: "Lightweight mesh upper with responsive cushioning. Perfect for daily runs.", price: 119.99, category: "Clothing", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop", stock: 75, rating: 4.5, reviews: 1890 },
  { name: "Wool Blend Winter Jacket", description: "Classic wool blend jacket with quilted lining. Stay warm in style.", price: 189.99, category: "Clothing", image: "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=400&h=400&fit=crop", stock: 40, rating: 4.6, reviews: 423 },

  // Books
  { name: "Clean Code by Robert Martin", description: "A handbook of agile software craftsmanship. Essential reading for every developer.", price: 34.99, category: "Books", image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=400&fit=crop", stock: 120, rating: 4.8, reviews: 8923, featured: true },
  { name: "The DevOps Handbook", description: "How to create world-class agility, reliability & security in tech organizations.", price: 39.99, category: "Books", image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&h=400&fit=crop", stock: 85, rating: 4.7, reviews: 3421 },
  { name: "Kubernetes in Action", description: "Comprehensive guide to deploying, managing and scaling applications with Kubernetes.", price: 49.99, category: "Books", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop", stock: 60, rating: 4.8, reviews: 2100 },

  // Home
  { name: "Ergonomic Office Chair", description: "Lumbar support, adjustable armrests, and breathable mesh back. Work comfortably all day.", price: 299.99, category: "Home", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=400&fit=crop", stock: 25, rating: 4.5, reviews: 678, featured: true },
  { name: "Standing Desk Converter", description: "Quickly convert your desk to standing position. Electric height adjustment.", price: 249.99, category: "Home", image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=400&fit=crop", stock: 30, rating: 4.4, reviews: 445 },
  { name: "Smart LED Desk Lamp", description: "Touch control, 5 color temperatures, USB-C charging port, and memory function.", price: 49.99, category: "Home", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop", stock: 100, rating: 4.3, reviews: 1230 },

  // Sports
  { name: "Yoga Mat Premium", description: "6mm thick non-slip eco-friendly mat with alignment lines. Carry strap included.", price: 44.99, category: "Sports", image: "https://images.unsplash.com/photo-1601925228994-19f5b8c4e2fd?w=400&h=400&fit=crop", stock: 150, rating: 4.6, reviews: 2100 },
  { name: "Adjustable Dumbbells Set", description: "5-52.5 lbs adjustable weights. Replaces 15 sets of weights. Space-efficient.", price: 349.99, category: "Sports", image: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&h=400&fit=crop", stock: 20, rating: 4.7, reviews: 1567, featured: true },

  // Beauty
  { name: "Vitamin C Serum", description: "20% Vitamin C with hyaluronic acid. Brighten skin and reduce dark spots.", price: 29.99, category: "Beauty", image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&h=400&fit=crop", stock: 200, rating: 4.5, reviews: 4521 },
  { name: "Electric Face Cleanser", description: "Sonic vibration technology for deep cleansing. Waterproof with 3 modes.", price: 79.99, category: "Beauty", image: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&h=400&fit=crop", stock: 60, rating: 4.4, reviews: 987 },
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB");

  await Product.deleteMany({});
  await User.deleteMany({});

  await Product.insertMany(products);
  console.log(`✅ Seeded ${products.length} products`);

  await User.create({ name: "Demo User", email: "demo@shopease.com", password: "demo1234" });
  await User.create({ name: "Admin", email: "admin@shopease.com", password: "admin1234", role: "admin" });
  console.log("✅ Seeded 2 users (demo@shopease.com / demo1234)");

  mongoose.disconnect();
  console.log("✅ Seed complete!");
}

seed().catch(console.error);
