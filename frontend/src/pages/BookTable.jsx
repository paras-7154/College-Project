import { useContext, useState } from "react";
import { AppContext } from "../context/AppContext";
import { ShoppingCart, Plus, Minus, Calendar, Clock, Users, Phone, User } from "lucide-react";
import toast from "react-hot-toast";

const BookTable = () => {
  const { axios, navigate, menus } = useContext(AppContext);
  const [bookingType, setBookingType] = useState("dine-in"); // dine-in, delivery
  const [showMenuSelection, setShowMenuSelection] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    numberOfPeople: "",
    date: "",
    time: "",
    note: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Validation for phone number - must be exactly 10 digits
    if (name === "phone") {
      const digitsOnly = value.replace(/\D/g, "");
      if (digitsOnly.length > 10) {
        return; // Don't allow more than 10 digits
      }
      setFormData({ ...formData, [name]: digitsOnly });
      return;
    }
    
    // Validation for date - cannot select past dates
    if (name === "date") {
      const today = new Date().toISOString().split("T")[0];
      if (value < today) {
        toast.error("Cannot select a past date");
        return;
      }
      // Reset time when date changes
      setFormData({ ...formData, [name]: value, time: "" });
      return;
    }
    
    // Validation for time - cannot select past time on today
    if (name === "time" && formData.date) {
      const today = new Date().toISOString().split("T")[0];
      if (formData.date === today) {
        const now = new Date();
        const currentHours = String(now.getHours()).padStart(2, "0");
        const currentMinutes = String(now.getMinutes()).padStart(2, "0");
        const currentTime = `${currentHours}:${currentMinutes}`;
        if (value < currentTime) {
          toast.error("Cannot select a past time for today");
          return;
        }
      }
    }
    
    setFormData({ ...formData, [name]: value });
  };

  // Calculate total price of selected items
  const totalFoodPrice = selectedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // Add item to booking cart
  const addItemToBooking = (menuItem) => {
    const existingItem = selectedItems.find((item) => item._id === menuItem._id);
    if (existingItem) {
      setSelectedItems(
        selectedItems.map((item) =>
          item._id === menuItem._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setSelectedItems([...selectedItems, { ...menuItem, quantity: 1 }]);
    }
  };

  // Remove item from booking cart
  const removeItemFromBooking = (itemId) => {
    const existingItem = selectedItems.find((item) => item._id === itemId);
    if (existingItem && existingItem.quantity > 1) {
      setSelectedItems(
        selectedItems.map((item) =>
          item._id === itemId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
      );
    } else {
      setSelectedItems(selectedItems.filter((item) => item._id !== itemId));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate phone number is exactly 10 digits
    if (!formData.phone || formData.phone.length !== 10) {
      toast.error("Please enter a valid 10-digit phone number");
      return;
    }

    if (!formData.name || !formData.numberOfPeople || !formData.date || !formData.time) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (bookingType === "dine-in" && selectedItems.length === 0) {
      toast.error("Please select food items for dine-in");
      return;
    }

    setLoading(true);
    try {
      // Create booking with ordered items
      const bookingData = {
        ...formData,
        bookingType,
        orderedItems: selectedItems.map((item) => ({
          menuItem: item._id,
          quantity: item.quantity,
          price: item.price,
        })),
        totalFoodPrice: totalFoodPrice,
      };

      const { data } = await axios.post("/api/booking/create", bookingData);

      if (data.success) {
        toast.success(data.message);
        // Clear local selection
        setSelectedItems([]);
        navigate("/my-bookings");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  // Group menus by category for better display
  const menusByCategory = menus.reduce((acc, menu) => {
    const category = menu.category?.name || "Other";
    if (!acc[category]) acc[category] = [];
    acc[category].push(menu);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            Book a Table & <span className="text-yellow-500">Order Food</span>
          </h1>
          <p className="text-gray-600 mt-2">
            Reserve your table and pre-order your favorite dishes
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Booking Form */}
          <div className="lg:col-span-2">
            <div className="bg-white shadow-lg rounded-2xl p-6">
              {/* Booking Type Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Booking Type
                </label>
                <div className="flex gap-4">
                  <label
                    className={`flex-1 flex items-center justify-center gap-2 p-4 border-2 rounded-lg cursor-pointer transition ${
                      bookingType === "dine-in"
                        ? "border-yellow-500 bg-yellow-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="bookingType"
                      value="dine-in"
                      checked={bookingType === "dine-in"}
                      onChange={(e) => setBookingType(e.target.value)}
                      className="hidden"
                    />
                    <Calendar className="w-5 h-5" />
                    <span className="font-medium">Dine-in & Pre-order</span>
                  </label>
                  <label
                    className={`flex-1 flex items-center justify-center gap-2 p-4 border-2 rounded-lg cursor-pointer transition ${
                      bookingType === "delivery"
                        ? "border-yellow-500 bg-yellow-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="bookingType"
                      value="delivery"
                      checked={bookingType === "delivery"}
                      onChange={(e) => setBookingType(e.target.value)}
                      className="hidden"
                    />
                    <Users className="w-5 h-5" />
                    <span className="font-medium"> Booking Only</span>
                  </label>
                </div>
              </div>

              {/* Booking Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your Name *"
                      className="border border-gray-300 rounded-lg p-3 pl-10 w-full focus:ring-2 focus:ring-yellow-500 focus:outline-none"
                      required
                    />
                  </div>
                  <div className="relative">
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Your Email"
                      className="border border-gray-300 rounded-lg p-3 w-full focus:ring-2 focus:ring-yellow-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Phone Number *"
                      minLength="10"
                      maxLength="10"
                      pattern="[0-9]{10}"
                      title="Please enter exactly 10 digits"
                      className="border border-gray-300 rounded-lg p-3 pl-10 w-full focus:ring-2 focus:ring-yellow-500 focus:outline-none"
                      required
                    />
                  </div>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="number"
                      name="numberOfPeople"
                      value={formData.numberOfPeople}
                      onChange={handleChange}
                      placeholder="Number of Guests *"
                      min="1"
                      className="border border-gray-300 rounded-lg p-3 pl-10 w-full focus:ring-2 focus:ring-yellow-500 focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                      min={new Date().toISOString().split("T")[0]}
                      className="border border-gray-300 rounded-lg p-3 pl-10 w-full focus:ring-2 focus:ring-yellow-500 focus:outline-none"
                      required
                    />
                  </div>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="time"
                      name="time"
                      value={formData.time}
                      onChange={handleChange}
                      className="border border-gray-300 rounded-lg p-3 pl-10 w-full focus:ring-2 focus:ring-yellow-500 focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <textarea
                  name="note"
                  value={formData.note}
                  onChange={handleChange}
                  placeholder="Special Requests (optional)"
                  rows="3"
                  className="border border-gray-300 rounded-lg p-3 w-full focus:ring-2 focus:ring-yellow-500 focus:outline-none resize-none"
                ></textarea>

                {/* Menu Selection Button for Dine-in */}
                {bookingType === "dine-in" && (
                  <button
                    type="button"
                    onClick={() => setShowMenuSelection(!showMenuSelection)}
                    className="w-full bg-yellow-500 text-white py-3 rounded-lg hover:bg-yellow-600 transition font-medium flex items-center justify-center gap-2"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    {selectedItems.length > 0
                      ? `Selected Items (${selectedItems.reduce((a, b) => a + b.quantity, 0)})`
                      : "Select Food Items"}
                  </button>
                )}

                {/* Menu Selection Section */}
                {showMenuSelection && bookingType === "dine-in" && (
                  <div className="border-2 border-yellow-200 rounded-lg p-4 bg-yellow-50 max-h-96 overflow-y-auto">
                    <h3 className="text-lg font-semibold mb-4">Select Food Items</h3>
                    {Object.entries(menusByCategory).map(([category, items]) => (
                      <div key={category} className="mb-4">
                        <h4 className="font-medium text-gray-700 mb-2">{category}</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {items.filter(item => item.isAvailable).map((menu) => {
                            const selectedQty = selectedItems.find(si => si._id === menu._id)?.quantity || 0;
                            return (
                              <div
                                key={menu._id}
                                className="flex items-center justify-between bg-white p-2 rounded-lg border"
                              >
                                <div className="flex items-center gap-2">
                                  <img
                                    src={menu.image}
                                    alt={menu.name}
                                    className="w-10 h-10 rounded object-cover"
                                  />
                                  <div>
                                    <p className="text-sm font-medium">{menu.name}</p>
                                    <p className="text-xs text-gray-500">₹{menu.price}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  {selectedQty > 0 && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => removeItemFromBooking(menu._id)}
                                        className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-full hover:bg-gray-300"
                                      >
                                        <Minus className="w-4 h-4" />
                                      </button>
                                      <span className="w-6 text-center font-medium">{selectedQty}</span>
                                    </>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => addItemToBooking(menu)}
                                    className="w-8 h-8 flex items-center justify-center bg-yellow-500 text-white rounded-full hover:bg-yellow-600"
                                  >
                                    <Plus className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition font-medium disabled:opacity-50"
                >
                  {loading
                    ? "Processing..."
                    : bookingType === "dine-in" && selectedItems.length > 0
                    ? `Confirm Booking & Order (₹${totalFoodPrice})`
                    : "Confirm Booking"}
                </button>
              </form>
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:col-span-1">
            {selectedItems.length > 0 && (
              <div className="bg-white shadow-lg rounded-2xl p-6 sticky top-4">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5" />
                  Your Order
                </h3>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {selectedItems.map((item) => (
                    <div
                      key={item._id}
                      className="flex items-center justify-between border-b pb-2"
                    >
                      <div className="flex items-center gap-2">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 rounded object-cover"
                        />
                        <div>
                          <p className="text-sm font-medium">{item.name}</p>
                          <p className="text-xs text-gray-500">
                            ₹{item.price} x {item.quantity}
                          </p>
                        </div>
                      </div>
                      <p className="font-medium">₹{item.price * item.quantity}</p>
                    </div>
                  ))}
                </div>
                <div className="border-t mt-4 pt-4">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Total:</span>
                    <span className="text-xl font-bold text-green-600">
                      ₹{totalFoodPrice}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setShowMenuSelection(true)}
                  className="w-full mt-4 text-yellow-600 hover:text-yellow-700 text-sm font-medium"
                >
                  + Add More Items
                </button>
              </div>
            )}

            {/* Info Box */}
            <div className="bg-blue-50 rounded-2xl p-6 mt-4">
              <h4 className="font-semibold text-blue-800 mb-2">How it works:</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>1. Fill in your booking details</li>
                <li>2. Select food items (optional)</li>
                <li>3. Confirm your booking</li>
                <li>4. Your food will be ready when you arrive!</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookTable;

