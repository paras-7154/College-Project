import Order from "../models/orderModel.js";
import Cart from "../models/cartModel.js";
import User from "../models/userModel.js";
import { generatePDF } from "../utils/pdfGenerator.js";

export const placeOrder = async (req, res) => {
  try {
    const { id } = req.user;
    const { address, paymentMethod } = req.body;
    if (!address)
      return res
        .status(400)
        .json({ message: "Delivery address is required", success: false });

    const cart = await Cart.findOne({ user: id }).populate("items.menuItem");

    if (!cart || cart.items.length === 0)
      return res.status(400).json({ message: "Your cart is empty" });

    // Filter out items with null menuItem (deleted items)
    const validItems = cart.items.filter((item) => item.menuItem);

    if (validItems.length === 0)
      return res.status(400).json({ message: "No valid items in cart" });

    const totalAmount = validItems.reduce(
      (sum, item) => sum + item.menuItem.price * item.quantity,
      0
    );

    const newOrder = await Order.create({
      user: id,
      items: validItems.map((i) => ({
        menuItem: i.menuItem._id,
        quantity: i.quantity,
      })),
      totalAmount,
      address,
      paymentMethod,
    });

    // Clear cart
    cart.items = [];
    await cart.save();

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order: newOrder,
    });
  } catch (error) {
    console.log(error);
    return res.json({ message: "Internal server error", success: false });
  }
};

export const getUserOrders = async (req, res) => {
  try {
    const { id } = req.user;
    const orders = await Order.find({ user: id })
      .populate("items.menuItem", "name price image")
      .sort({ createdAt: -1 });
    res.status(200).json({ orders, success: true });
  } catch (error) {
    console.log(error);
    return res.json({ message: "Internal server error", success: false });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user")
      .populate("items.menuItem")
      .sort({ createdAt: -1 });
    res.status(200).json({ orders, success: true });
  } catch (error) {
    console.log(error);
    return res.json({ message: "Internal server error", success: false });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.status = status;
    await order.save();

    res.json({ message: "order status updated", success: true });
  } catch (error) {
    console.log(error);
    return res.json({ message: "Internal server error", success: false });
  }
};

export const downloadBill = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    // Check if this is a delivery boy request (authenticated via deliveryBoyOnly middleware)
    const isDeliveryBoy = !!req.deliveryBoy;
    const userId = req.user?.id;

    // Find the order
    const order = await Order.findById(orderId).populate("items.menuItem");
    
    if (!order) {
      return res.status(404).json({ message: "Order not found", success: false });
    }

    // Check ownership for regular users (not for delivery boys)
    // Delivery boy authentication is handled at route level
    if (!isDeliveryBoy && userId) {
      const user = await User.findById(userId);
      if (order.user.toString() !== userId && !user?.isAdmin) {
        return res.status(403).json({ message: "Unauthorized access", success: false });
      }
    }

    // Get user details
    const userData = await User.findById(order.user);

    // Generate PDF
    const pdfBuffer = await generatePDF({
      order: order.toObject(),
      user: userData.toObject()
    });

    // Send PDF response
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=Bill-${orderId}.pdf`
    );
    res.send(pdfBuffer);
  } catch (error) {
    console.log(error);
    return res.json({ message: "Internal server error", success: false });
  }
};
