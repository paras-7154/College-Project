import { useContext, useEffect, useState } from "react";
import { AppContext } from "../../context/AppContext";
import { toast } from "react-hot-toast";

const Orders = () => {
  const { admin, axios, loading, setLoading } = useContext(AppContext);
  const [orders, setOrders] = useState([]);
  console.log("orders", orders);

  const fecthOrders = async () => {
    try {
      const { data } = await axios.get("/api/order/orders");
      console.log("dataa", data);

      if (data.success) {
        setOrders(data.orders);
      } else {
        console.log(data.message);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setLoading(true);
      const { data } = await axios.put(`/api/order/update-status/${orderId}`, {
        status: newStatus,
      });

      if (data.success) {
        toast.success(data.message);
        fecthOrders();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Pending":
        return "bg-yellow-100 text-yellow-800";
      case "Preparing":
        return "bg-blue-100 text-blue-800";
      case "Out for Delivery":
        return "bg-purple-100 text-purple-800";
      case "Delivered":
        return "bg-green-100 text-green-800";
      case "Cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  useEffect(() => {
    if (admin) {
      fecthOrders();
    }
  }, []);
  return (
    <div className="py-24 px-3 sm:px-6">
      <h1 className="text-3xl font-bold text-center my-3">All Orders</h1>
      <div className="border border-gray-400 max-w-5xl mx-auto p-3 rounded-lg">
        {/* Header */}
        <div className="hidden md:grid grid-cols-7 font-semibold text-gray-700 mb-4">
          <div>Name</div>
          <div>Address</div>
          <div>Total Amount</div>
          <div>payment method</div>
          <div>Date & Time</div>
          <div>Status</div>
        </div>
        {/* Items */}
        <ul className="space-y-4">
          {orders.map((item) => (
            <li key={item._id} className="border rounded-lg p-3 md:p-2">
              <div className="flex flex-col md:grid md:grid-cols-7 md:items-center gap-2 md:gap-0">
                <p className="font-medium text-center md:text-left">
                  {item?.user.name}
                </p>
                <p className="font-medium text-center md:text-left">
                  {item?.address}
                </p>
                <p className="text-gray-600 hidden md:block">
                  ₹{item?.totalAmount}
                </p>
                <p className="text-gray-600 hidden md:block">
                  {item.paymentMethod}
                </p>
                <p className="text-gray-600 hidden md:block text-sm">
                  {new Date(item.createdAt).toLocaleDateString()} <br />
                  {new Date(item.createdAt).toLocaleTimeString()}
                </p>

                <div className="flex justify-center md:justify-start items-center gap-2 md:gap-5 mt-2 md:mt-0">
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(item.status)}`}>
                    {item.status}
                  </span>
                  <select
                    name="status"
                    value={item.status}
                    onChange={(e) =>
                      handleStatusChange(item._id, e.target.value)
                    }
                    disabled={loading}
                    className="border rounded-md px-3 py-2"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Preparing">Preparing</option>
                    <option value="Out for Delivery">Out for Delivery</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              {/* ✅ Render Menu Items */}
              <div className="mt-3">
                {item.items.map((menu, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 bg-gray-50 border rounded-lg p-2 my-2"
                  >
                    <img
                      src={menu?.menuItem?.image}
                      alt={menu?.menuItem?.name}
                      className="w-16 h-16 rounded object-cover"
                    />
                    <div>
                      <p className="font-semibold">{menu?.menuItem?.name}</p>
                      <p className="text-sm text-gray-600">
                        QTY:{menu?.quantity}
                      </p>
                      <p className="text-sm text-gray-600">
                        ₹:{menu?.menuItem?.price}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
export default Orders;

