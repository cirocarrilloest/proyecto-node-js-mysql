// src/routes/appointmentRoutes.js
import express from "express";
import {
  createAppointment,
  getMyAppointments,
  getAllAppointments,
  cancelAppointment,
  updateAppointmentStatus,
  getAvailableHours,
  getBarbers,
} from "../controllers/appointmentController.js";
import {
  authenticateToken,
  authorizeRoles,
} from "../middleware/authMiddleware.js";
import { validateAppointment } from "../middleware/validationMiddleware.js";

const router = express.Router();

router.use(authenticateToken);

router.get("/barbers", getBarbers);
router.get("/available-hours", getAvailableHours);
router.post("/", validateAppointment, createAppointment);
router.get("/my-appointments", getMyAppointments);
router.put("/:id/cancel", cancelAppointment);
router.put("/:id/status", updateAppointmentStatus);
router.get("/all", authorizeRoles("admin"), getAllAppointments);

export default router;
