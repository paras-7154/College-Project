import Booking from "../models/bookingModel.js";
import User from "../models/userModel.js";
import { sendBookingStatusSMS } from "../utils/smsService.js";
import { generateBookingPDF } from "../utils/bookingPdfGenerator.js";

export const createBooking = async (req, res) => {
  try {
    const { id } = req.user;
    const { name, phone, numberOfPeople, date, time, note } = req.body;
    if (!name || !phone || !numberOfPeople || !date || !time) {
      return res
        .status(400)
        .json({ message: "All fields are required", success: false });
    }
    // Check for overlapping bookings
    const existingBooking = await Booking.findOne({
      date,
      time,
      status: { $ne: "Cancelled" },
    });
    if (existingBooking)
      return res
        .status(400)
        .json({ message: "This time slot is already booked", success: false });
    const booking = await Booking.create({
      user: id,
      name,
      phone,
      numberOfPeople,
      date,
      time,
      note,
    });
    res
      .status(201)
      .json({ success: true, message: "Table booked successfully", booking });
  } catch (error) {
    console.log(error);
    return res.json({ message: "Internal server error", success: false });
  }
};

export const getUserBookings = async (req, res) => {
  try {
    const { id } = req.user;
    const bookings = await Booking.find({ user: id }).sort({
      createdAt: -1,
    });
    res.status(200).json({ bookings, success: true });
  } catch (error) {
    console.log(error);
    return res.json({ message: "Internal server error", success: false });
  }
};

export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().populate("user", "name email");
    res.status(200).json({ bookings, success: true });
  } catch (error) {
    console.log(error);
    return res.json({ message: "Internal server error", success: false });
  }
};

export const updateBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const { status } = req.body;
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    
    const previousStatus = booking.status;
    booking.status = status;
    await booking.save();

    // Send SMS notification to user if status has changed
    if (previousStatus !== status) {
      await sendBookingStatusSMS(
        booking.phone,
        booking.name,
        booking.date,
        booking.time,
        status
      );
    }

    res
      .status(200)
      .json({ success: true, message: "Booking status updated", booking });
  } catch (error) {
    console.log(error);
    return res.json({ message: "Internal server error", success: false });
  }
};

export const downloadBookingBill = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { id: userId } = req.user;

    // Find the booking and verify ownership
    const booking = await Booking.findById(bookingId);
    
    if (!booking) {
      return res.status(404).json({ message: "Booking not found", success: false });
    }

    // Check if user owns this booking (or is admin)
    const user = await User.findById(userId);
    if (booking.user.toString() !== userId && !user?.isAdmin) {
      return res.status(403).json({ message: "Unauthorized access", success: false });
    }

    // Generate PDF
    const pdfBuffer = await generateBookingPDF({
      booking: booking.toObject()
    });

    // Send PDF response
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=Booking-Bill-${bookingId}.pdf`
    );
    res.send(pdfBuffer);
  } catch (error) {
    console.log(error);
    return res.json({ message: "Internal server error", success: false });
  }
};
