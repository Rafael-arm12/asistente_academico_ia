// Modelo de Tarea - SQLite
const db = require('../database');

class Task {
  constructor(data) {
    this.id = data.id;
    this.userId = data.user_id;
    this.title = data.title;
    this.description = data.description;
    this.dueDate = data.due_date;
    this.completed = Boolean(data.completed);
    // SQLite almacena JSON como texto, necesita parseo
    if (typeof data.attachments === 'string') {
      try {
        this.attachments = JSON.parse(data.attachments);
      } catch {
        this.attachments = [];
      }
    } else {
      this.attachments = data.attachments || [];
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
      description: this.description,
      dueDate: this.dueDate,
      completed: this.completed,
      attachments: this.attachments,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  // Buscar todas las tareas de un usuario
  static async findByUserId(userId) {
    const [rows] = await db.query(
      'SELECT * FROM tasks WHERE user_id = ? ORDER BY datetime(created_at) DESC',
      [userId]
    );
    return rows.map(row => new Task(row));
  }

  // Buscar tarea por ID y user_id
  static async findByIdAndUserId(id, userId) {
    const [rows] = await db.query(
      'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return rows.length > 0 ? new Task(rows[0]) : null;
  }

  // Crear tarea
  static async create({ userId, title, description, dueDate, completed = false, attachments = [] }) {
    const [result] = await db.query(
      `INSERT INTO tasks (user_id, title, description, due_date, completed, attachments, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
      [
        userId,
        title.trim(),
        description.trim(),
        dueDate,
        completed ? 1 : 0,
        JSON.stringify(attachments),
      ]
    );

    return await Task.findByIdAndUserId(result.insertId, userId);
  }

  // Actualizar tarea
  async update(data) {
    const updates = [];
    const values = [];

    if (data.title !== undefined) {
      updates.push('title = ?');
      values.push(data.title.trim());
    }
    if (data.description !== undefined) {
      updates.push('description = ?');
      values.push(data.description.trim());
    }
    if (data.dueDate !== undefined) {
      updates.push('due_date = ?');
      values.push(data.dueDate);
    }
    if (data.completed !== undefined) {
      updates.push('completed = ?');
      values.push(data.completed ? 1 : 0);
    }
    if (data.attachments !== undefined) {
      updates.push('attachments = ?');
      values.push(JSON.stringify(data.attachments));
    }

    if (updates.length > 0) {
      updates.push("updated_at = datetime('now')");
      values.push(this.id);

      await db.query(
        `UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`,
        values
      );

      // Actualizar instancia
      const updated = await Task.findByIdAndUserId(this.id, this.userId);
      if (updated) {
        Object.assign(this, updated);
      }
    }

    return this;
  }

  // Eliminar tarea
  async delete() {
    await db.query('DELETE FROM tasks WHERE id = ?', [this.id]);
  }
}

module.exports = Task;
