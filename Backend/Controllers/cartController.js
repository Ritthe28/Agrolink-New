import { isObjectIdOrHexString } from "mongoose";
import Cart from "../Models/Cart.js";
import Product from "../Models/product.js";

// Return the populated cart after removing missing products.
const sendCart = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
  if (!cart) return res.json({ success: true, cart: { items: [] } });

  const missingIds = [];
  for (const item of cart.items) {
    if (!item.product) missingIds.push(item._id);
  }
  if (missingIds.length) {
    await Cart.updateOne({ _id: cart._id }, {
      $pull: { items: { _id: { $in: missingIds } } },
      $inc: { __v: 1 }
    });
    
    cart.items = cart.items.filter((item) => item.product);
  }
  res.json({ success: true, cart: cart.items.length ? cart : { items: [] } });
};

// Save changes only if the cart version is still current.
const saveCart = async (cart) => {
  if (!cart.isNew) {
    cart.$where = { __v: cart.__v };
    cart.increment();
  }
  await cart.save();
};

// Return a cart conflict or an unexpected error.
const sendCartError = (res, error, message) => {
  if (error.code === 11000 || error.name === "VersionError" || error.name === "DocumentNotFoundError") {
    return res.status(409).json({ success: false, message: "Your cart changed. Refresh it and try again." });
  }
  res.status(500).json({ success: false, message });
};

// Add a product to the cart if the requested quantity is in stock.
export const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    if (!isObjectIdOrHexString(productId) || !Number.isFinite(quantity) || quantity < 1) {
      return res.status(400).json({ success: false, message: "Choose a product and a quantity of at least 1" });
    }

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: "Product is unavailable" });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = new Cart({ _id: req.user._id, user: req.user._id, items: [] });

    const item = cart.items.find((entry) => entry.product?.equals(product._id));
    const newQuantity = (item?.quantity || 0) + quantity;
    if (newQuantity > product.quantityAvailable) {
      return res.status(400).json({ success: false, message: "Not enough stock for " + product.name });
    }

    if (item) item.quantity = newQuantity;
    else cart.items.push({ product: product._id, quantity });

    await saveCart(cart);
    await sendCart(req, res);
  } catch (error) {
    sendCartError(res, error, "Could not add the product to your cart");
  }
};

// Get the current buyer's populated cart.
export const getCart = async (req, res) => {
  try {
    await sendCart(req, res);
  } catch {
    res.status(500).json({ success: false, message: "Could not load your cart" });
  }
};

// Remove a product from the current buyer's cart.
export const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!isObjectIdOrHexString(productId)) {
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = cart.items.filter((item) => !item.product?.equals(productId));
      await saveCart(cart);
    }
    await sendCart(req, res);
  } catch (error) {
    sendCartError(res, error, "Could not remove the product from your cart");
  }
};

// Change the quantity of a cart item after checking available stock.
export const updateQuantity = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    if (!isObjectIdOrHexString(productId) || !Number.isFinite(quantity) || quantity < 1) {
      return res.status(400).json({ success: false, message: "Choose a product and a quantity of at least 1" });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    const item = cart?.items.find((entry) => entry.product?.equals(productId));
    if (!item) return res.status(404).json({ success: false, message: "Item is not in your cart" });

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: "Product is unavailable" });
    }
    if (quantity > product.quantityAvailable) {
      return res.status(400).json({ success: false, message: "Not enough stock for " + product.name });
    }

    item.quantity = quantity;
    await saveCart(cart);
    await sendCart(req, res);
  } catch (error) {
    sendCartError(res, error, "Could not update the quantity");
  }
};
