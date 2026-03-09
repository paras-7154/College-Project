import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const deliveryBoySchema = new mongoose.Schema({
  // Personal Information
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  phone: {
    type: String,
    required: true,
    unique: true,
  },
  profileImage: {
    type: String,
    default: "",
  },
  
  // Authentication
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
  
  // Vehicle Information
  vehicleType: {
    type: String,
    enum: ["bike", "scooter", "car", "bicycle", "walking"],
    default: "bike",
  },
  vehicleNumber: {
    type: String,
    trim: true,
  },
  
  // Availability Status
  isAvailable: {
    type: Boolean,
    default: true,
  },
  isOnline: {
    type: Boolean,
    default: false,
  },
  
  // Current Location (for real-time tracking)
  currentLocation: {
    latitude: {
      type: Number,
    },
    longitude: {
      type: Number,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  
  // Service Area
  serviceArea: {
    type: String,
    default: "all", // Can be specific zones like "north", "south", "all"
  },
  
  // Status
  isActive: {
    type: Boolean,
    default: true,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  
  // Performance Metrics
  totalDeliveries: {
    type: Number,
    default: 0,
  },
  completedDeliveries: {
    type: Number,
    default: 0,
  },
  cancelledDeliveries: {
    type: Number,
    default: 0,
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  totalRatings: {
    type: Number,
    default: 0,
  },
  
  // Earnings
  totalEarnings: {
    type: Number,
    default: 0,
  },
  todayEarnings: {
    type: Number,
    default: 0,
  },
  
  // Timestamps
  lastActive: {
    type: Date,
    default: Date.now,
  },
  joiningDate: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

// Hash password before saving
deliveryBoySchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
deliveryBoySchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Get public profile (exclude sensitive fields)
deliveryBoySchema.methods.getPublicProfile = function () {
  return {
    _id: this._id,
    name: this.name,
    phone: this.phone,
    profileImage: this.profileImage,
    vehicleType: this.vehicleType,
    vehicleNumber: this.vehicleNumber,
    isAvailable: this.isAvailable,
    isOnline: this.isOnline,
    serviceArea: this.serviceArea,
    rating: this.rating,
    totalDeliveries: this.totalDeliveries,
    completedDeliveries: this.completedDeliveries,
  };
};

const DeliveryBoy = mongoose.model("DeliveryBoy", deliveryBoySchema);

// Database Indexes for optimized queries
deliveryBoySchema.index({ email: 1 }); // For login lookup
deliveryBoySchema.index({ phone: 1 }); // For phone lookup
deliveryBoySchema.index({ isAvailable: 1, isOnline: 1, serviceArea: 1 }); // For finding available delivery boys

export default DeliveryBoy;

