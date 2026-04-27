// src/models/User.js
import db from "../config/database.js";
import bcrypt from "bcrypt";

class User {
  static async create(userData) {
    const { name, email, password, role = "cliente" } = userData;
    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.execute(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, hashedPassword, role],
    );

    return result.insertId;
  }

  static async findByEmail(email) {
    const [rows] = await db.execute("SELECT * FROM users WHERE email = ?", [
      email,
    ]);
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await db.execute(
      "SELECT id, name, email, role, created_at FROM users WHERE id = ?",
      [id],
    );
    return rows[0];
  }

  static async getBarbers() {
    const [rows] = await db.execute(
      'SELECT id, name, email FROM users WHERE role IN ("admin", "barbero")',
    );
    return rows;
  }
}

export default User;
