import express from "express";
import { deliveryBoyLogin } from "../controllers/deliveryBoyController.js";

const deliveryBoyRoutes = express.Router();

deliveryBoyRoutes.post("/login", deliveryBoyLogin);

export default deliveryBoyRoutes;

