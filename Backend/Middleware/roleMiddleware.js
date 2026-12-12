// Allow only farmers to manage listings and view farmer orders.
export const isFarmer = (req, res, next) => {
  if (req.user.role !== "farmer") {
    return res.status(403).json({ success: false, message: "Only farmers can perform this action" });
  }
  next();
};

// Allow only delivery users to manage deliveries.
export const isDelivery = (req, res, next) => {
  if (req.user.role !== "delivery") {
    return res.status(403).json({ success: false, message: "Only delivery users can perform this action" });
  }
  next();
};

// Allow consumers and sellers to use the cart and place orders.
export const isBuyer = (req, res, next) => {
  if (req.user.role !== "consumer" && req.user.role !== "seller") {
    return res.status(403).json({ success: false, message: "Only buyers can perform this action" });
  }
  next();
};
