// src/middleware/validationMiddleware.js
import { body } from "express-validator";

export const validateRegister = [
  body("name")
    .notEmpty()
    .withMessage("El nombre es requerido")
    .isLength({ min: 3 }),
  body("email").isEmail().withMessage("Email inválido"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("La contraseña debe tener al menos 6 caracteres"),
  body("role")
    .optional()
    .isIn(["cliente", "barbero"])
    .withMessage("Rol inválido"),
];

export const validateLogin = [
  body("email").isEmail().withMessage("Email inválido"),
  body("password").notEmpty().withMessage("Contraseña requerida"),
];

// Nuevas validaciones para servicios
export const validateService = [
  body("name")
    .notEmpty()
    .withMessage("El nombre es requerido")
    .isLength({ min: 3, max: 100 }),
  body("description").optional().isString(),
  body("price")
    .isFloat({ min: 0 })
    .withMessage("El precio debe ser un número positivo"),
  body("duration_minutes")
    .isInt({ min: 15, max: 240 })
    .withMessage("La duración debe estar entre 15 y 240 minutos"),
];

// Actualizar validateAppointment
export const validateAppointment = [
  body("barbero_id").isInt().withMessage("ID de barbero inválido"),
  body("service_id").isInt().withMessage("ID de servicio inválido"),
  body("date")
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("Fecha inválida (YYYY-MM-DD)"),
  body("time")
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage("Hora inválida (HH:MM)"),
];
