import mongoose from "mongoose";
const orderSchema=new mongoose.Schema({
 user:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User",
    required:true
  },
   items: [
      {
        menuItem: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Menu",
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
        },
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    // Customer phone for delivery contact
    customerPhone: {
      type: String,
    },
    // Customer name for delivery
    customerName: {
      type: String,
    },
    // Delivery Instructions
    deliveryInstructions: {
      type: String,
      default: "",
    },
    // Delivery Time Tracking
    estimatedDeliveryTime: {
      type: Date,
    },
    // Actual delivery timestamps
    acceptedAt: {
      type: Date,
    },
    pickedUpAt: {
      type: Date,
    },
    deliveredAt: {
      type: Date,
    },
    // Delivery location coordinates
    deliveryLocation: {
      latitude: Number,
      longitude: Number,
    },
    // Status with enhanced tracking
    status: {
      type: String,
      enum: ["Pending", "Preparing", "Out for Delivery", "Delivered", "Cancelled"],
      default: "Pending",
    },
    // Delivery Boy Assignment
    deliveryBoy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DeliveryBoy",
    },
    deliveryBoyName: {
      type: String,
    },
    deliveryBoyPhone: {
      type: String,
    },
    // Delivery Proof
    deliveryProof: {
      deliveredAt: {
        type: Date,
      },
      deliveryNotes: {
        type: String,
      },
      deliveryPhoto: {
        type: String,
      },
      recipientName: {
        type: String,
      },
    },
    // Payment Details
    paymentMethod: {
      type: String,
      default: "Cash on Delivery",
    },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Failed", "Refunded"],
      default: "Pending",
    },
    // Order Priority
    isPriority: {
      type: Boolean,
      default: false,
    },
    // Delivery Distance (in km)
    deliveryDistance: {
      type: Number,
      default: 0,
    },
    // Delivery Fee
    deliveryFee: {
      type: Number,
      default: 0,
    },
},{timestamps:true});

const Order=mongoose.model("Order",orderSchema);

// Database Indexes for optimized queries
orderSchema.index({ deliveryBoy: 1, status: 1 }); // For delivery boy to find their orders
orderSchema.index({ status: 1, createdAt: -1 }); // For finding available orders
orderSchema.index({ createdAt: -1 }); // For admin filtering by date
orderSchema.index({ user: 1, createdAt: -1 }); // For user's order history

export default Order;
