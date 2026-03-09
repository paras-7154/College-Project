import { useState, useEffect, useContext } from "react";
import { AppContext } from "../context/AppContext";
import toast from "react-hot-toast";

const DeliveryBoyDashboard = () => {
  const { axios, deliveryBoy, setDeliveryBoy, navigate } = useContext(AppContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!deliveryBoy) {
      navigate("/delivery-login");
      return;
    }
    fetchOrders();
  }, [deliveryBoy]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("/api/order/delivery-orders");
      if (data.success) {
        setOrders(data.orders);
      }
    } catch (error) {
      console.log(error);
      toast.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId, status) => {
    try {
      const { data } = await axios.put(`/api/order/delivery-update-status/${orderId}`, { status });
      if (data.success) {
        toast.success("Order status updated!");
        fetchOrders();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error("Failed to update status");
    }
  };

  const downloadBill = async (orderId) => {
    try {
      const response = await axios.get(`/api/order/delivery-bill/${orderId}`, {
        responseType: "blob", // Important for handling binary data
      });
      
      // Create a download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Bill-${orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success("Bill downloaded successfully");
    } catch (error) {
      console.log(error);
      toast.error("Failed to download bill");
    }
  };

  const handleLogout = () => {
    document.cookie = "deliveryToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    setDeliveryBoy(null);
    navigate("/delivery-login");
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Pending":
        return "bg-yellow-200 text-yellow-800";
      case "Preparing":
        return "bg-blue-200 text-blue-800";
      case "Out for Delivery":
        return "bg-purple-200 text-purple-800";
      case "Delivered":
        return "bg-green-200 text-green-800";
      case "Cancelled":
        return "bg-red-200 text-red-800";
      default:
        return "bg-gray-200 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-green-600 text-white p-4 shadow-lg">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">Delivery Boy Dashboard</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm">Welcome, {deliveryBoy?.name}</span>
            <button
              onClick={handleLogout}
              className="bg-red-500 px-4 py-2 rounded-lg hover:bg-red-600 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="max-w-6xl mx-auto p-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-800">
          All Orders ({orders.length})
        </h2>

        {loading ? (
          <div className="text-center py-10">Loading...</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-10 text-gray-500">No orders found</div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-white rounded-lg shadow-md p-6"
              >
                <div className="flex flex-wrap justify-between items-start mb-4">
                  <div>
                    <p className="font-bold text-lg text-gray-800">
                      Order #{order._id.slice(-6)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <h3 className="font-semibold text-gray-700 mb-2">Items:</h3>
                  <div className="space-y-2">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span className="text-gray-600">
                          {item.menuItem?.name} x {item.quantity}
                        </span>
                        <span className="font-medium">
                          ₹{item.menuItem?.price * item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4 mt-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-bold text-lg">
                        Total: ₹{order.totalAmount}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        <span className="font-medium">Payment:</span>{" "}
                        {order.paymentMethod}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        <span className="font-medium">Delivery Address:</span>{" "}
                        {order.address}
                      </p>
                      {order.user && (
                        <p className="text-sm text-gray-600 mt-1">
                          <span className="font-medium">Customer:</span>{" "}
                          {order.user.name} ({order.user.email})
                        </p>
                      )}
                    </div>

                    {/* Status Update Buttons */}
                    <div className="flex flex-wrap gap-2 mt-4">
                      {order.status === "Pending" && (
                        <button
                          onClick={() => updateStatus(order._id, "Preparing")}
                          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition text-sm"
                        >
                          Accept Order
                        </button>
                      )}
                      {order.status === "Preparing" && (
                        <button
                          onClick={() =>
                            updateStatus(order._id, "Out for Delivery")
                          }
                          className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition text-sm"
                        >
                          Out for Delivery
                        </button>
                      )}
                      {order.status === "Out for Delivery" && (
                        <button
                          onClick={() => updateStatus(order._id, "Delivered")}
                          className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition text-sm"
                        >
                          Mark as Delivered
                        </button>
                      )}
                      {(order.status === "Pending" || order.status === "Preparing") && (
                        <button
                          onClick={() => updateStatus(order._id, "Cancelled")}
                          className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition text-sm"
                        >
                          Cancel Order
                        </button>
                      )}
                      {/* Download Bill Button - Available for all accepted orders */}
                      {(order.status === "Preparing" || order.status === "Out for Delivery" || order.status === "Delivered") && (
                        <button
                          onClick={() => downloadBill(order._id)}
                          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition text-sm flex items-center gap-2"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          Download Bill
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryBoyDashboard;

