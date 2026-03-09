import { sendDeliveryBoyLoginSMS } from "../utils/smsService.js";

export const deliveryBoyLogin = async (req, res) => {
  try {
    const { email, password, phone } = req.body;

    // Fixed credentials
    const DELIVERY_BOY_EMAIL = "deliveryboy@restaurant.com";
    const DELIVERY_BOY_PASSWORD = "delivery123";

    if (email === DELIVERY_BOY_EMAIL && password === DELIVERY_BOY_PASSWORD) {
      // Send SMS notification
      if (phone) {
        await sendDeliveryBoyLoginSMS(phone, "Delivery Boy");
      }

      res.json({
        success: true,
        message: "Login successful",
        deliveryBoy: {
          name: "Delivery Boy",
          email: email,
        },
      });
    } else {
      res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error", success: false });
  }
};

