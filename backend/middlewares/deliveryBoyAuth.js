export const deliveryBoyOnly = (req, res, next) => {
  const token = req.cookies.deliveryToken;
  if (!token) {
    return res.status(401).json({ message: "Not Authorized", success: false });
  }
  try {
    // Simple token verification for delivery boy
    // In production, use JWT with a proper secret
    if (token === "delivery-boy-auth-token") {
      req.deliveryBoy = {
        name: "Delivery Boy",
        email: "deliveryboy@restaurant.com"
      };
      next();
    } else {
      return res.status(401).json({ message: "Invalid token", success: false });
    }
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
};

