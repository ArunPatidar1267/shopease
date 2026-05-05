const router = require("express").Router();
const Order = require("../models/Order");
const Product = require("../models/Product");
const auth = require("../middleware/auth");
const { sendEmail } = require("../utils/email");

// POST /api/orders — place order (auth required)
router.post("/", auth, async (req, res) => {
  try {
    const { items, address, paymentMethod } = req.body;
    if (!items || !items.length) return res.status(400).json({ error: "No items in order" });

    // Validate stock & build order items
    const orderItems = [];
    let totalPrice = 0;

    for (const { productId, quantity } of items) {
      const product = await Product.findById(productId);
      if (!product) return res.status(404).json({ error: `Product ${productId} not found` });
      if (product.stock < quantity) return res.status(400).json({ error: `Insufficient stock for ${product.name}` });

      product.stock -= quantity;
      await product.save();

      orderItems.push({ product: product._id, name: product.name, price: product.price, quantity, image: product.image });
      totalPrice += product.price * quantity;
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalPrice,
      address,
      paymentMethod: paymentMethod || "card",
      paidAt: new Date(),
      status: "processing",
    });

    // 📧 Send Emails
    const emailData = {
      orderId: order._id,
      total: totalPrice,
      items: orderItems.map(i => `${i.name} (x${i.quantity})`).join(", "),
    };

    // To Buyer
    sendEmail({
      to: req.user.email,
      subject: "Order Confirmed — ShopEase",
      html: `<h1>Thank you for your order!</h1><p>Order ID: ${emailData.orderId}</p><p>Total: $${emailData.total}</p><p>Items: ${emailData.items}</p>`,
    });

    // To Seller (Admin)
    sendEmail({
      to: "admin@shopease.com",
      subject: "New Order Received — ShopEase",
      html: `<h1>New Order Alert</h1><p>Order ID: ${emailData.orderId}</p><p>Customer: ${req.user.email}</p><p>Total: $${emailData.total}</p><p>Items: ${emailData.items}</p>`,
    });

    global.logger.info("Order placed", { orderId: order._id, userId: req.user._id, totalPrice });
    res.status(201).json(order);
  } catch (err) {
    global.logger.error("Order error", { error: err.message });
    res.status(500).json({ error: err.message });
  }
});

// GET /api/orders/my — get user's orders
router.get("/my", auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).populate("items.product", "name image");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/orders/:id/cancel — cancel order
router.delete("/:id/cancel", auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found" });
    if (order.user.toString() !== req.user._id.toString()) return res.status(403).json({ error: "Unauthorized" });
    if (order.status === "cancelled") return res.status(400).json({ error: "Order already cancelled" });

    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }

    order.status = "cancelled";
    await order.save();

    global.logger.info("Order cancelled", { orderId: order._id, userId: req.user._id });
    res.json({ message: "Order cancelled successfully", order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/orders/:id
router.get("/:id", auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order || order.user.toString() !== req.user._id.toString())
      return res.status(404).json({ error: "Order not found" });
    res.json(order);
  } catch {
    res.status(404).json({ error: "Order not found" });
  }
});

module.exports = router;
