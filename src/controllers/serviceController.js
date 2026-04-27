//src/controllers/serviceController.js
import Service from "../models/Service.js";
import { validationResult } from "express-validator";

// Obtener todos los servicios (público)
export const getServices = async (req, res) => {
  try {
    const onlyActive = req.query.active !== "false";
    const services = await Service.findAll(onlyActive);
    res.json(services);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al obtener servicios" });
  }
};

// Obtener un servicio específico
export const getServiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const service = await Service.findById(id);

    if (!service) {
      return res.status(404).json({ message: "Servicio no encontrado" });
    }

    res.json(service);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener servicio" });
  }
};

// Crear servicio (solo admin)
export const createService = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, description, price, duration_minutes } = req.body;

    const serviceId = await Service.create({
      name,
      description,
      price,
      duration_minutes,
    });

    const newService = await Service.findById(serviceId);

    res.status(201).json({
      message: "Servicio creado exitosamente",
      service: newService,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al crear servicio" });
  }
};

// Actualizar servicio (solo admin)
export const updateService = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { name, description, price, duration_minutes, is_active } = req.body;

    const service = await Service.findById(id);
    if (!service) {
      return res.status(404).json({ message: "Servicio no encontrado" });
    }

    const updated = await Service.update(id, {
      name,
      description,
      price,
      duration_minutes,
      is_active,
    });

    if (!updated) {
      return res.status(400).json({ message: "Error al actualizar servicio" });
    }

    const updatedService = await Service.findById(id);

    res.json({
      message: "Servicio actualizado exitosamente",
      service: updatedService,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al actualizar servicio" });
  }
};

// Eliminar servicio (solo admin)
export const deleteService = async (req, res) => {
  try {
    const { id } = req.params;

    const service = await Service.findById(id);
    if (!service) {
      return res.status(404).json({ message: "Servicio no encontrado" });
    }

    const deleted = await Service.delete(id);

    if (!deleted) {
      return res
        .status(400)
        .json({ message: "No se pudo eliminar el servicio" });
    }

    res.json({ message: "Servicio eliminado/desactivado exitosamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al eliminar servicio" });
  }
};

// Obtener estadísticas de servicios (solo admin)
export const getServicesStats = async (req, res) => {
  try {
    const stats = await Service.getServicesWithStats();
    res.json(stats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al obtener estadísticas" });
  }
};
