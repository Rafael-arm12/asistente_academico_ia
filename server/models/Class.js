// Modelo de Clase - SQLite
const db = require('../database');

class Class {
  constructor(data) {
    this.id = data.id;
    this.userId = data.user_id;
    this.title = data.title;
    this.subject = data.subject;
    this.date = data.date;
    this.notes = data.notes || '';
    // SQLite almacena JSON como texto, necesita parseo
    if (typeof data.materials === 'string') {
      try {
        this.materials = JSON.parse(data.materials);
      } catch {
        this.materials = [];
      }
    } else {
      this.materials = data.materials || [];
    }
    this.createdAt = data.created_at;
    this.updatedAt = data.updated_at;
  }

  // Convertir a formato JSON para la API
  toJSON() {
    return {
      _id: this.id.toString(),
      userId: this.userId.toString(),
      title: this.title,
      subject: this.subject,
      date: this.date,
      notes: this.notes,
      materials: this.materials,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  // Buscar todas las clases de un usuario
  static async findByUserId(userId) {
    const [rows] = await db.query(
      'SELECT * FROM classes WHERE user_id = ? ORDER BY datetime(created_at) DESC',
      [userId]
    );
    return rows.map(row => new Class(row));
  }

  // Buscar clase por ID y user_id
  static async findByIdAndUserId(id, userId) {
    const [rows] = await db.query(
      'SELECT * FROM classes WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return rows.length > 0 ? new Class(rows[0]) : null;
  }

  // Crear clase
  static async create({ userId, title, subject, date, notes = '', materials = [] }) {
    const [result] = await db.query(
      `INSERT INTO classes (user_id, title, subject, date, notes, materials, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
      [
        userId,
        title.trim(),
        subject.trim(),
        date,
        notes || '',
        JSON.stringify(materials),
      ]
    );

    return await Class.findByIdAndUserId(result.insertId, userId);
  }

  // Actualizar clase
  async update(data) {
    const updates = [];
    const values = [];

    if (data.title !== undefined) {
      updates.push('title = ?');
      values.push(data.title.trim());
    }
    if (data.subject !== undefined) {
      updates.push('subject = ?');
      values.push(data.subject.trim());
    }
    if (data.date !== undefined) {
      updates.push('date = ?');
      values.push(data.date);
    }
    if (data.notes !== undefined) {
      updates.push('notes = ?');
      values.push(data.notes);
    }
    if (data.materials !== undefined) {
      updates.push('materials = ?');
      values.push(JSON.stringify(data.materials));
    }

    if (updates.length > 0) {
      updates.push("updated_at = datetime('now')");
      values.push(this.id);

      await db.query(
        `UPDATE classes SET ${updates.join(', ')} WHERE id = ?`,
        values
      );

      // Actualizar instancia
      const updated = await Class.findByIdAndUserId(this.id, this.userId);
      if (updated) {
        Object.assign(this, updated);
      }
    }

    return this;
  }

  // Eliminar clase
  async delete() {
    await db.query('DELETE FROM classes WHERE id = ?', [this.id]);
  }
}

module.exports = Class;
