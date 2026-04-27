// src/models/Service.js
import db from "../config/database.js";

class Service {
  static async create(serviceData) {
    const { name, description, price, duration_minutes } = serviceData;

    const [result] = await db.execute(
      `INSERT INTO services (name, description, price, duration_minutes) 
             VALUES (?, ?, ?, ?)`,
      [name, description || null, price, duration_minutes || 60],
    );

    return result.insertId;
  }

  static async findAll(onlyActive = true) {
    let query = "SELECT * FROM services";
    if (onlyActive) {
      query += " WHERE is_active = TRUE";
    }
    query += " ORDER BY name";

    const [rows] = await db.execute(query);
    return rows;
  }

  static async findById(id) {
    const [rows] = await db.execute("SELECT * FROM services WHERE id = ?", [
      id,
    ]);
    return rows[0];
  }

  static async update(id, serviceData) {
    const { name, description, price, duration_minutes, is_active } =
      serviceData;

    const [result] = await db.execute(
      `UPDATE services 
             SET name = ?, description = ?, price = ?, duration_minutes = ?, is_active = ?
             WHERE id = ?`,
      [
        name,
        description || null,
        price,
        duration_minutes,
        is_active !== undefined ? is_active : true,
        id,
      ],
    );

    return result.affectedRows > 0;
  }

  static async delete(id) {
    // Verificar si tiene citas asociadas
    const [appointments] = await db.execute(
      "SELECT COUNT(*) as count FROM appointments WHERE service_id = ?",
      [id],
    );

    if (appointments[0].count > 0) {
      // En lugar de eliminar, desactivar
      return await this.update(id, { is_active: false });
    }

    const [result] = await db.execute("DELETE FROM services WHERE id = ?", [
      id,
    ]);
    return result.affectedRows > 0;
  }

  static async getServicesWithStats() {
    const [rows] = await db.execute(`
            SELECT s.*, 
                   COUNT(a.id) as total_appointments,
                   AVG(CASE WHEN a.status = 'completed' THEN 1 ELSE 0 END) as completion_rate
            FROM services s
            LEFT JOIN appointments a ON s.id = a.service_id
            GROUP BY s.id
            ORDER BY s.name
        `);
    return rows;
  }
}

export default Service;
