// src/routes/serviceRoutes.js
import express from "express";
import {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
  getServicesStats,
} from "../controllers/serviceController.js";
import {
  authenticateToken,
  authorizeRoles,
} from "../middleware/authMiddleware.js";
import { validateService } from "../middleware/validationMiddleware.js";

const router = express.Router();

// Rutas públicas (cualquier usuario autenticado puede ver servicios)
router.get("/", authenticateToken, getServices);
router.get("/:id", authenticateToken, getServiceById);

// Rutas solo para admin
router.post(
  "/",
  authenticateToken,
  authorizeRoles("admin"),
  validateService,
  createService,
);
router.put(
  "/:id",
  authenticateToken,
  authorizeRoles("admin"),
  validateService,
  updateService,
);
router.delete(
  "/:id",
  authenticateToken,
  authorizeRoles("admin"),
  deleteService,
);
router.get(
  "/stats/all",
  authenticateToken,
  authorizeRoles("admin"),
  getServicesStats,
);

export default router;
