const router = require("express").Router();
const Product = require("../models/Product");

// Cart is managed client-side; these endpoints validate & enrich items
// POST /api/cart/validate — validate cart items and return updated prices/stock
router.post("/validate", async (req, res) => {
  try {
    const { items } = req.body; // [{ productId, quantity }]
    if (!items || !items.length) return res.json({ valid: true, items: [] });

    const productIds = items.map(i => i.productId);
    const products = await Product.find({ _id: { $in: productIds } });
    
    const results = items.map(({ productId, quantity }) => {
      const product = products.find(p => p._id.toString() === productId);
      if (!product) return { productId, valid: false, reason: "Product not found" };
      if (product.stock < quantity) return { productId, valid: false, reason: "Insufficient stock", available: product.stock };
      return {
        productId,
        valid: true,
        name: product.name,
        price: product.price,
        image: product.image,
        stock: product.stock,
        quantity,
        subtotal: product.price * quantity,
      };
    });

    const allValid = results.every((r) => r.valid);
    const total = results.filter((r) => r.valid).reduce((sum, r) => sum + r.subtotal, 0);
    res.json({ valid: allValid, items: results, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
