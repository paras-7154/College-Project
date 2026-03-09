import { useState, useContext } from "react";
import { AppContext } from "../context/AppContext";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const DeliveryBoyLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const { setDeliveryBoy } = useContext(AppContext);
  const navigate = useNavigate();

  // Fixed credentials
  const DELIVERY_BOY_EMAIL = "deliveryboy@restaurant.com";
  const DELIVERY_BOY_PASSWORD = "delivery123";

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      if (email === DELIVERY_BOY_EMAIL && password === DELIVERY_BOY_PASSWORD) {
        // Call backend API for login with SMS
        const response = await fetch(`${import.meta.env.VITE_BASE_URL || ""}/api/deliveryboy/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password, phone }),
          credentials: "include",
        });
        
        const data = await response.json();
        
        if (data.success) {
          // Set cookie for authentication
          document.cookie = "deliveryToken=delivery-boy-auth-token; path=/; max-age=86400";
          
          setDeliveryBoy({ name: "Delivery Boy", email: email });
          toast.success("Login successful! SMS notification sent.");
          navigate("/delivery-dashboard");
        } else {
          toast.error(data.message || "Login failed");
        }
      } else {
        toast.error("Invalid credentials");
      }
    } catch (error) {
      console.log(error);
      toast.error("Login failed!");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-96">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
          Delivery Boy Login
        </h2>
        <form onSubmit={handleLogin}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-green-500 focus:outline-none"
              placeholder="Enter your email"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-green-500 focus:outline-none"
              placeholder="Enter your password"
              required
            />
          </div>
          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Phone Number (for SMS notification)
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-green-500 focus:outline-none"
              placeholder="Enter phone number"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition font-bold"
          >
            Login
          </button>
        </form>
        <div className="mt-4 text-center text-sm text-gray-600">
          {/* <p>Demo Credentials:</p>
          <p>Email: deliveryboy@restaurant.com</p>
          <p>Password: delivery123</p> */}
        </div>
      </div>
    </div>
  );
};

export default DeliveryBoyLogin;

