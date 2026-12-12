import { isObjectIdOrHexString } from "mongoose";
import Cart from "../Models/Cart.js";
import Order from "../Models/Order.js";
import Product from "../Models/product.js";

// Put cart items back if the order cannot be saved.
const restoreCart = async (cart) => {
  for (let attempt = 0; attempt < 3; attempt++) {
    const currentCart = await Cart.findById(cart._id);
    for (const original of cart.items) {
      const item = currentCart.items.find((entry) => entry.product?.equals(original.product._id));
      if (item) item.quantity += original.quantity;
      else currentCart.items.push({ product: original.product._id, quantity: original.quantity, price: original.price });
    }

    const result = await Cart.updateOne({ _id: cart._id, __v: currentCart.__v }, {
      $set: { items: currentCart.items },
      $inc: { __v: 1 }
    });
    if (result.modifiedCount) return;
  }

  throw new Error("Could not restore the cart after checkout failed");
};

// Reserve stock, create a cash-on-delivery order, and empty the buyer's cart.
export const placeOrder = async (req, res) => {
  const reserved = [];
  let clearedCart;
  try {
    const { paymentMethod = "COD" } = req.body;
    if (paymentMethod !== "COD") {
      return res.status(400).json({ success: false, message: "Only cash on delivery is available" });
    }

    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: "Cart is empty" });
    }

    const items = [];
    let totalAmount = 0;
    for (const item of cart.items) {
      const product = item.product;
      if (!product || !product.isActive) {
        return res.status(400).json({ success: false, message: "Remove unavailable products from your cart" });
      }

      const existing = items.find((entry) => entry.product.equals(product._id));
      const quantity = (existing?.quantity || 0) + item.quantity;
      if (!Number.isFinite(item.quantity) || item.quantity < 1 || quantity > product.quantityAvailable) {
        return res.status(400).json({ success: false, message: "Not enough stock for " + product.name });
      }

      if (existing) existing.quantity = quantity;
      else items.push({ product: product._id, quantity, price: product.price });
      totalAmount += item.quantity * product.price;
    }

    for (const item of items) {
      const product = cart.items.find((entry) => entry.product._id.equals(item.product)).product;
      product.$where = { isActive: true, quantityAvailable: { $gte: item.quantity } };
      product.$inc("quantityAvailable", -item.quantity);
      await product.save();
      reserved.push(item);
    }

    const result = await Cart.updateOne({ _id: cart._id, __v: cart.__v }, {
      $set: { items: [] },
      $inc: { __v: 1 }
    });
    if (!result.modifiedCount) {
      const error = new Error("Your cart changed. Refresh it and try again.");
      error.status = 409;
      throw error;
    }
    clearedCart = cart;

    const order = await Order.create({
      user: req.user._id,
      items,
      totalAmount,
      paymentMethod,
      paymentStatus: "pending"
    });
    res.status(201).json({ success: true, message: "Order placed successfully", order });
  } catch (error) {
    try {
      for (const item of reserved) {
        await Product.updateOne({ _id: item.product }, { $inc: { quantityAvailable: item.quantity } });
      }
      if (clearedCart) await restoreCart(clearedCart);
    } catch (restoreError) {
      console.error("Could not roll back checkout:", restoreError.message);
      return res.status(500).json({ success: false, message: "Could not complete or roll back checkout" });
    }

    if (error.name === "DocumentNotFoundError") {
      return res.status(409).json({ success: false, message: "Stock changed. Review your cart and try again." });
    }
    if (error.status === 409) {
      return res.status(409).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: "Could not place the order" });
  }
};

// List the buyer's orders with each product's name.
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("items.product", "name")
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch {
    res.status(500).json({ success: false, message: "Could not load your orders" });
  }
};

// Cancel a placed order and return its quantities to stock.
export const cancelOrder = async (req, res) => {
  const restored = [];
  let order;
  try {
    const { orderId } = req.params;
    if (!isObjectIdOrHexString(orderId)) {
      return res.status(400).json({ success: false, message: "Invalid order ID" });
    }

    const ownerFilter = { _id: orderId, user: req.user._id };
    order = await Order.findOneAndUpdate(
      { ...ownerFilter, orderStatus: "placed" },
      { orderStatus: "cancelled" },
      { new: true }
    );
    if (!order) {
      if (!(await Order.exists(ownerFilter))) {
        return res.status(404).json({ success: false, message: "Order not found" });
      }
      return res.status(400).json({ success: false, message: "Only placed orders can be cancelled" });
    }

    for (const item of order.items) {
      const result = await Product.updateOne({ _id: item.product }, { $inc: { quantityAvailable: item.quantity } });
      if (result.modifiedCount) restored.push(item);
    }

    res.json({ success: true, message: "Order cancelled successfully", order });
  } catch {
    if (order) {
      try {
        for (const item of restored) {
          await Product.updateOne({ _id: item.product }, { $inc: { quantityAvailable: -item.quantity } });
        }
        await Order.updateOne({ _id: order._id, orderStatus: "cancelled" }, { orderStatus: "placed" });
      } catch (error) {
        console.error("Could not roll back cancellation:", error.message);
      }
    }
    res.status(500).json({ success: false, message: "Could not cancel the order" });
  }
};

// Show farmers only their customers and the items from their own listings.
export const getFarmerOrders = async (req, res) => {
  try {
    const productIds = await Product.find({ farmer: req.user._id }).distinct("_id");
    const orders = await Order.find({ "items.product": { $in: productIds } })
      .populate("items.product", "name")
      .populate("user", "name phone")
      .sort({ createdAt: -1 });

    const ownedIds = productIds.map((id) => id.toString());
    for (const order of orders) {
      order.items = order.items.filter((item) => item.product && ownedIds.includes(item.product._id.toString()));
      order.totalAmount = 0;
      for (const item of order.items) {
        order.totalAmount += item.price * item.quantity;
      }
    }

    res.json({ success: true, orders });
  } catch {
    res.status(500).json({ success: false, message: "Could not load farmer orders" });
  }
};
