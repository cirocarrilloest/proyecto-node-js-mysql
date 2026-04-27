// src/models/Appointment.js
import db from "../config/database.js";

class Appointment {
  static async create(appointmentData) {
    const { client_id, barbero_id, service_id, date, time } = appointmentData;

    // Obtener la duración del servicio para validar disponibilidad
    const [service] = await db.execute(
      "SELECT duration_minutes FROM services WHERE id = ?",
      [service_id],
    );

    const duration = service[0]?.duration_minutes || 60;

    const [result] = await db.execute(
      `INSERT INTO appointments (client_id, barbero_id, service_id, date, time, status) 
             VALUES (?, ?, ?, ?, ?, 'pending')`,
      [client_id, barbero_id, service_id, date, time],
    );

    return result.insertId;
  }

  static async isTimeSlotAvailable(barbero_id, date, time, service_id = null) {
    // Obtener duración del servicio si se proporciona
    let duration = 60;
    if (service_id) {
      const [service] = await db.execute(
        "SELECT duration_minutes FROM services WHERE id = ?",
        [service_id],
      );
      duration = service[0]?.duration_minutes || 60;
    }

    // Verificar conflictos con otras citas
    const [rows] = await db.execute(
      `SELECT a.*, s.duration_minutes 
             FROM appointments a
             JOIN services s ON a.service_id = s.id
             WHERE a.barbero_id = ? AND a.date = ? AND a.status NOT IN ('cancelled')
             AND (
                 a.time <= ? AND ADDTIME(a.time, SEC_TO_TIME(s.duration_minutes * 60)) > ?
             )`,
      [barbero_id, date, time, time],
    );

    return rows.length === 0;
  }

  static async getAppointmentsByUser(userId, role) {
    let query;
    let params;

    if (role === "cliente") {
      query = `SELECT a.*, 
                            u.name as barbero_name,
                            s.name as service_name,
                            s.price as service_price,
                            s.duration_minutes
                     FROM appointments a 
                     JOIN users u ON a.barbero_id = u.id 
                     JOIN services s ON a.service_id = s.id
                     WHERE a.client_id = ? 
                     ORDER BY a.date DESC, a.time DESC`;
      params = [userId];
    } else if (role === "barbero") {
      query = `SELECT a.*, 
                            u.name as client_name,
                            s.name as service_name,
                            s.price as service_price,
                            s.duration_minutes
                     FROM appointments a 
                     JOIN users u ON a.client_id = u.id 
                     JOIN services s ON a.service_id = s.id
                     WHERE a.barbero_id = ? 
                     ORDER BY a.date DESC, a.time DESC`;
      params = [userId];
    } else {
      query = `SELECT a.*, 
                            c.name as client_name, 
                            b.name as barbero_name,
                            s.name as service_name,
                            s.price as service_price,
                            s.duration_minutes
                     FROM appointments a 
                     JOIN users c ON a.client_id = c.id 
                     JOIN users b ON a.barbero_id = b.id 
                     JOIN services s ON a.service_id = s.id
                     ORDER BY a.date DESC, a.time DESC`;
      params = [];
    }

    const [rows] = await db.execute(query, params);
    return rows;
  }

  static async getAppointmentsByDate(date, barbero_id = null) {
    let query = `SELECT a.*, 
                            u.name as client_name,
                            s.name as service_name
                     FROM appointments a 
                     JOIN users u ON a.client_id = u.id 
                     JOIN services s ON a.service_id = s.id
                     WHERE a.date = ? AND a.status NOT IN ('cancelled')`;
    let params = [date];

    if (barbero_id) {
      query += " AND a.barbero_id = ?";
      params.push(barbero_id);
    }

    query += " ORDER BY a.time";

    const [rows] = await db.execute(query, params);
    return rows;
  }

  static async updateStatus(appointmentId, status, userId, role) {
    let query = "UPDATE appointments SET status = ? WHERE id = ?";
    let params = [status, appointmentId];

    if (role === "cliente") {
      query += " AND client_id = ?";
      params.push(userId);
    } else if (role === "barbero") {
      query += " AND barbero_id = ?";
      params.push(userId);
    }

    const [result] = await db.execute(query, params);
    return result.affectedRows > 0;
  }

  static async getAvailableHours(barbero_id, date, service_id = null) {
    let duration = 60;
    if (service_id) {
      const [service] = await db.execute(
        "SELECT duration_minutes FROM services WHERE id = ?",
        [service_id],
      );
      duration = service[0]?.duration_minutes || 60;
    }

    const businessHours = [
      "09:00",
      "10:00",
      "11:00",
      "12:00",
      "13:00",
      "14:00",
      "15:00",
      "16:00",
      "17:00",
      "18:00",
    ];

    const [booked] = await db.execute(
      `SELECT a.time, s.duration_minutes 
             FROM appointments a
             JOIN services s ON a.service_id = s.id
             WHERE a.barbero_id = ? AND a.date = ? AND a.status NOT IN ('cancelled')`,
      [barbero_id, date],
    );

    // Verificar cada hora disponible considerando la duración
    const availableHours = [];
    for (const hour of businessHours) {
      let isAvailable = true;

      for (const bookedApp of booked) {
        const bookedStart = bookedApp.time;
        const bookedEndMinutes =
          this._timeToMinutes(bookedApp.time) + bookedApp.duration_minutes;
        const slotStartMinutes = this._timeToMinutes(hour);
        const slotEndMinutes = slotStartMinutes + duration;

        if (
          slotStartMinutes < bookedEndMinutes &&
          slotEndMinutes > this._timeToMinutes(bookedStart)
        ) {
          isAvailable = false;
          break;
        }
      }

      if (isAvailable) {
        availableHours.push(hour);
      }
    }

    return availableHours;
  }

  static _timeToMinutes(time) {
    const [hours, minutes] = time.split(":");
    return parseInt(hours) * 60 + parseInt(minutes);
  }
}

export default Appointment;
