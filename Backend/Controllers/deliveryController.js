import { isObjectIdOrHexString } from "mongoose";
import Order from "../Models/Order.js";

// List placed orders that are available for delivery.
export const getAvailableOrders = async (req, res) => {
  try {
    const orders = await Order.find({ orderStatus: "placed", deliveryBoy: null })
      .populate("user", "name")
      .populate("items.product", "name")
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch {
    res.status(500).json({ success: false, message: "Could not load available orders" });
  }
};

// Assign a placed order to one delivery person.
export const acceptDelivery = async (req, res) => {
  try {
    const { orderId } = req.params;
    if (!isObjectIdOrHexString(orderId)) {
      return res.status(400).json({ success: false, message: "Invalid order ID" });
    }

    const order = await Order.findOneAndUpdate(
      { _id: orderId, orderStatus: "placed", deliveryBoy: null },
      { deliveryBoy: req.user._id, orderStatus: "assigned" },
      { new: true }
    ).populate("user", "name").populate("items.product", "name");

    if (!order) {
      if (!(await Order.exists({ _id: orderId }))) {
        return res.status(404).json({ success: false, message: "Order not found" });
      }
      return res.status(409).json({ success: false, message: "Order is no longer available for delivery" });
    }
    res.json({ success: true, order });
  } catch {
    res.status(500).json({ success: false, message: "Could not accept the delivery" });
  }
};

// Advance an assigned delivery by one step and record payment at delivery.
export const updateDeliveryStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;
    if (!isObjectIdOrHexString(orderId)) {
      return res.status(400).json({ success: false, message: "Invalid order ID" });
    }

    const currentOrder = await Order.findById(orderId);
    if (!currentOrder) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    if (!currentOrder.deliveryBoy?.equals(req.user._id)) {
      return res.status(403).json({ success: false, message: "This delivery is assigned to someone else" });
    }

    const previous = currentOrder.orderStatus;
    if (!(previous === "assigned" && status === "picked") &&
        !(previous === "picked" && status === "delivered")) {
      return res.status(400).json({ success: false, message: "Deliveries must be picked up before they are delivered" });
    }

    const update = { orderStatus: status };
    if (status === "delivered" && currentOrder.paymentMethod === "COD") update.paymentStatus = "paid";
    const order = await Order.findOneAndUpdate(
      { _id: orderId, deliveryBoy: req.user._id, orderStatus: previous },
      update,
      { new: true }
    ).populate("user", "name").populate("items.product", "name");
    if (!order) {
      return res.status(400).json({ success: false, message: "The delivery status has already changed" });
    }
    res.json({ success: true, order });
  } catch {
    res.status(500).json({ success: false, message: "Could not update the delivery status" });
  }
};

// List deliveries assigned to the current delivery person.
export const getMyDeliveries = async (req, res) => {
  try {
    const orders = await Order.find({ deliveryBoy: req.user._id })
      .populate("user", "name")
      .populate("items.product", "name")
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch {
    res.status(500).json({ success: false, message: "Could not load your deliveries" });
  }
};
