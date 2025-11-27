// Modelo de Resumen - SQLite
const db = require('../database');

class Summary {
  constructor(data) {
    this.id = data.id;
    this.userId = data.user_id;
    this.type = data.type;
    this.content = data.content;
    this.query = data.query || '';
    this.createdAt = data.created_at;
    this.updatedAt = data.updated_at;
  }

  // Convertir a formato JSON para la API
  toJSON() {
    return {
      _id: this.id.toString(),
      userId: this.userId.toString(),
      type: this.type,
      content: this.content,
      query: this.query,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  // Buscar todos los resúmenes de un usuario
  static async findByUserId(userId) {
    const [rows] = await db.query(
      'SELECT * FROM summaries WHERE user_id = ? ORDER BY datetime(created_at) DESC',
      [userId]
    );
    return rows.map(row => new Summary(row));
  }

  // Buscar resumen por ID y user_id
  static async findByIdAndUserId(id, userId) {
    const [rows] = await db.query(
      'SELECT * FROM summaries WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return rows.length > 0 ? new Summary(rows[0]) : null;
  }

  // Crear resumen
  static async create({ userId, type, content, query = '' }) {
    // Validar tipo
    const validTypes = ['general', 'task', 'class', 'custom'];
    if (!validTypes.includes(type)) {
      throw new Error('Tipo de resumen inválido');
    }

    const [result] = await db.query(
      `INSERT INTO summaries (user_id, type, content, query, created_at, updated_at)
       VALUES (?, ?, ?, ?, datetime('now'), datetime('now'))`,
      [userId, type, content, query || '']
    );

    return await Summary.findByIdAndUserId(result.insertId, userId);
  }

  // Actualizar resumen
  async update(data) {
    const updates = [];
    const values = [];

    if (data.type !== undefined) {
      const validTypes = ['general', 'task', 'class', 'custom'];
      if (!validTypes.includes(data.type)) {
        throw new Error('Tipo de resumen inválido');
      }
      updates.push('type = ?');
      values.push(data.type);
    }
    if (data.content !== undefined) {
      updates.push('content = ?');
      values.push(data.content);
    }
    if (data.query !== undefined) {
      updates.push('query = ?');
      values.push(data.query);
    }

    if (updates.length > 0) {
      updates.push("updated_at = datetime('now')");
      values.push(this.id);

      await db.query(
        `UPDATE summaries SET ${updates.join(', ')} WHERE id = ?`,
        values
      );

      // Actualizar instancia
      const updated = await Summary.findByIdAndUserId(this.id, this.userId);
      if (updated) {
        Object.assign(this, updated);
      }
    }

    return this;
  }

  // Eliminar resumen
  async delete() {
    await db.query('DELETE FROM summaries WHERE id = ?', [this.id]);
  }
}

module.exports = Summary;
