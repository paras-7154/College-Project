import express from "express";

import {adminOnly,protect} from "../middlewares/authMiddleware.js"
import { getAllOrders, getUserOrders, placeOrder, updateOrderStatus, downloadBill } from "../controllers/orderController.js";
import { deliveryBoyOnly } from "../middlewares/deliveryBoyAuth.js";
const orderRoutes=express.Router();
orderRoutes.post("/place",protect,placeOrder);
orderRoutes.get("/my-orders",protect,getUserOrders);
orderRoutes.get("/orders",adminOnly,getAllOrders);
orderRoutes.put("/update-status/:orderId",adminOnly,updateOrderStatus);
orderRoutes.get("/bill/:orderId",protect,downloadBill);

// Delivery Boy Routes
orderRoutes.get("/delivery-orders", deliveryBoyOnly, getAllOrders);
orderRoutes.put("/delivery-update-status/:orderId", deliveryBoyOnly, updateOrderStatus);
// Delivery boy bill download - uses delivery boy auth
orderRoutes.get("/delivery-bill/:orderId", deliveryBoyOnly, downloadBill);


export default orderRoutes;
