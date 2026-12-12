import { isObjectIdOrHexString } from "mongoose";
import fs from "node:fs/promises";
import cloudinary from "../Config/connectcloudnary.js";
import Product from "../Models/product.js";

// Validate product fields from JSON or an uploaded form.
const setProductFields = (product, body) => {
  const fields = ["name", "description", "category", "price", "unit", "quantityAvailable"];
  for (const field of fields) {
    if (body[field] !== undefined) product[field] = body[field];
  }

  if (body.location === null) product.location = null;
  else if (body.location !== undefined) {
    if (typeof body.location !== "object" || Array.isArray(body.location)) return "Choose a valid farm location";
    for (const field of ["village", "district", "state"]) {
      const value = body.location[field];
      if (value === undefined) continue;
      if (value !== null && typeof value !== "string") return "Enter farm location as text";
      product.set("location." + field, value?.trim() || undefined);
    }
  }

  const price = body.price === undefined ? product.price : body.price;
  const stock = body.quantityAvailable === undefined ? product.quantityAvailable : body.quantityAvailable;
  if (!product.name) return "Product name is required";
  if ((typeof price !== "number" && typeof price !== "string") ||
      !Number.isFinite(Number(price)) || Number(price) <= 0) {
    return "Price must be greater than 0";
  }
  if ((typeof stock !== "number" && typeof stock !== "string") ||
      String(stock).trim() === "" || !Number.isFinite(Number(stock)) || Number(stock) < 0) {
    return "Quantity available must be 0 or more";
  }
  return "";
};

// Validate and save the listing, uploading an image if the farmer selected one.
const saveProduct = async (product, file) => {
  await product.validate();
  if (file) {
    const result = await cloudinary.uploader.upload(file.path, { folder: "agrolink_products" });
    product.images = [result.secure_url];
  }
  await product.save();
};

// Remove a temporary upload after processing finishes.
const removeTempFile = async (file) => {
  if (file) {
    try {
      await fs.rm(file.path, { force: true });
    } catch (error) {
      console.error("Could not remove a temporary product image:", error.code);
    }
  }
};

// Add a new product to the current farmer's listings.
export const createProduct = async (req, res) => {
  try {
    const product = new Product({ farmer: req.user._id });
    const message = setProductFields(product, req.body);
    if (message) return res.status(400).json({ success: false, message });

    await saveProduct(product, req.file);
    res.status(201).json({ success: true, message: "Product created successfully", product });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: "Could not create the product" });
  } finally {
    await removeTempFile(req.file);
  }
};

// List active products in the public marketplace.
export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true })
      .populate("farmer", "name")
      .sort({ createdAt: -1 });
    res.json({ success: true, products });
  } catch {
    res.status(500).json({ success: false, message: "Could not load products" });
  }
};

// List the current farmer's active products.
export const getMyProducts = async (req, res) => {
  try {
    const products = await Product.find({ farmer: req.user._id, isActive: true }).sort({ createdAt: -1 });
    res.json({ success: true, products });
  } catch {
    res.status(500).json({ success: false, message: "Could not load your products" });
  }
};

// Update an active product owned by the current farmer.
export const updateProduct = async (req, res) => {
  try {
    if (!isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const product = await Product.findById(req.params.id);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    if (!product.farmer.equals(req.user._id)) {
      return res.status(403).json({ success: false, message: "You can only edit your own products" });
    }

    const previousStock = product.quantityAvailable;
    const message = setProductFields(product, req.body);
    if (message) return res.status(400).json({ success: false, message });

    product.$where = { isActive: true };
    if (product.isModified("quantityAvailable")) product.$where.quantityAvailable = previousStock;
    await saveProduct(product, req.file);
    res.json({ success: true, message: "Product updated successfully", product });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    if (error.name === "DocumentNotFoundError") {
      return res.status(409).json({ success: false, message: "Product changed. Reload it and try again." });
    }
    res.status(500).json({ success: false, message: "Could not update the product" });
  } finally {
    await removeTempFile(req.file);
  }
};

// Hide the farmer's listing while preserving its reference in previous orders.
export const deleteProduct = async (req, res) => {
  try {
    if (!isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const product = await Product.findById(req.params.id);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    if (!product.farmer.equals(req.user._id)) {
      return res.status(403).json({ success: false, message: "You can only delete your own products" });
    }

    product.isActive = false;
    await product.save();
    res.json({ success: true, message: "Product deleted successfully", product });
  } catch {
    res.status(500).json({ success: false, message: "Could not delete the product" });
  }
};
