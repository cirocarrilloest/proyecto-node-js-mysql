//src/controllers/appointmentController.js
import Appointment from "../models/Appointment.js";
import User from "../models/User.js";
import { validationResult } from "express-validator";

export const createAppointment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { barbero_id, service, date, time } = req.body;
    const client_id = req.user.id;

    if (req.user.role !== "cliente") {
      return res
        .status(403)
        .json({ message: "Solo los clientes pueden crear citas" });
    }

    const isAvailable = await Appointment.isTimeSlotAvailable(
      barbero_id,
      date,
      time,
    );
    if (!isAvailable) {
      return res.status(400).json({ message: "Horario no disponible" });
    }

    const appointmentId = await Appointment.create({
      client_id,
      barbero_id,
      service,
      date,
      time,
    });

    res.status(201).json({
      message: "Cita creada exitosamente",
      appointmentId,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al crear cita" });
  }
};

export const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.getAppointmentsByUser(
      req.user.id,
      req.user.role,
    );
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener citas" });
  }
};

export const getAllAppointments = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Acceso denegado" });
    }

    const appointments = await Appointment.getAppointmentsByUser(null, "admin");
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener citas" });
  }
};

export const cancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;

    const updated = await Appointment.updateStatus(
      id,
      "cancelled",
      req.user.id,
      req.user.role,
    );

    if (!updated) {
      return res
        .status(404)
        .json({ message: "Cita no encontrada o no tienes permisos" });
    }

    res.json({ message: "Cita cancelada exitosamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al cancelar cita" });
  }
};

export const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (req.user.role === "admin" || req.user.role === "barbero") {
      const updated = await Appointment.updateStatus(
        id,
        status,
        req.user.id,
        req.user.role,
      );

      if (!updated) {
        return res.status(404).json({ message: "Cita no encontrada" });
      }

      res.json({ message: "Estado de cita actualizado" });
    } else {
      res.status(403).json({ message: "Acceso denegado" });
    }
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar estado" });
  }
};

export const getAvailableHours = async (req, res) => {
  try {
    const { barbero_id, date } = req.query;

    if (!barbero_id || !date) {
      return res.status(400).json({ message: "Faltan parámetros" });
    }

    const availableHours = await Appointment.getAvailableHours(
      barbero_id,
      date,
    );
    res.json({ availableHours });
  } catch (error) {
    res.status(500).json({ message: "Error al obtener horas disponibles" });
  }
};

export const getBarbers = async (req, res) => {
  try {
    const barbers = await User.getBarbers();
    res.json(barbers);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener barberos" });
  }
};
