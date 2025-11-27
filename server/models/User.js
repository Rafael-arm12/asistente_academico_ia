// Modelo de Usuario - SQLite
const db = require('../database');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

class User {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.email = data.email;
    this.password = data.password;
    this.isGuest = Boolean(data.is_guest);
    this.createdAt = data.created_at;
    this.updatedAt = data.updated_at;
  }

  // Convertir a formato JSON para la API
  toJSON() {
    return {
      _id: this.id.toString(),
      name: this.name,
      email: this.email,
      isGuest: this.isGuest,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  // Comparar contraseña
  async comparePassword(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
  }

  // Buscar usuario por email
  static async findByEmail(email) {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows.length > 0 ? new User(rows[0]) : null;
  }

  // Buscar usuario por ID
  static async findById(id) {
    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
    return rows.length > 0 ? new User(rows[0]) : null;
  }

  // Buscar usuario por ID sin contraseña
  static async findByIdWithoutPassword(id) {
    const [rows] = await db.query(
      'SELECT id, name, email, created_at, updated_at, is_guest FROM users WHERE id = ?',
      [id]
    );
    return rows.length > 0 ? new User({ ...rows[0], password: null }) : null;
  }

  // Buscar usuario invitado existente (para reutilizar en modo invitado)
  static async findGuestUser() {
    const [rows] = await db.query(
      'SELECT id, name, email, created_at, updated_at, is_guest FROM users WHERE is_guest = 1 ORDER BY created_at DESC LIMIT 1'
    );
    return rows.length > 0 ? new User({ ...rows[0], password: null }) : null;
  }

  // Crear usuario
  static async create({ name, email, password }) {
    // Verificar si el usuario ya existe
    const existing = await User.findByEmail(email);
    if (existing) {
      throw new Error('El usuario ya existe');
    }

    // Hashear contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insertar usuario
    const [result] = await db.query(
      `INSERT INTO users (name, email, password, is_guest, created_at, updated_at)
       VALUES (?, ?, ?, 0, datetime('now'), datetime('now'))`,
      [name.trim(), email.toLowerCase().trim(), hashedPassword]
    );

    // Obtener el usuario creado
    return await User.findById(result.insertId);
  }

  // Crear usuario invitado (sin credenciales)
  static async createGuest(name = 'Invitado') {
    const guestLabel = name.trim() || 'Invitado';
    const randomSlug = crypto.randomBytes(6).toString('hex');
    const email = `guest_${Date.now()}_${randomSlug}@guest.local`;
    const hashedPassword = await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10);

    const [result] = await db.query(
      `INSERT INTO users (name, email, password, is_guest, created_at, updated_at)
       VALUES (?, ?, ?, 1, datetime('now'), datetime('now'))`,
      [guestLabel, email, hashedPassword]
    );

    return await User.findById(result.insertId);
  }

  // Actualizar usuario
  async update(data) {
    const updates = [];
    const values = [];

    if (data.name !== undefined) {
      updates.push('name = ?');
      values.push(data.name.trim());
    }
    if (data.email !== undefined) {
      updates.push('email = ?');
      values.push(data.email.toLowerCase().trim());
    }
    if (data.password !== undefined) {
      updates.push('password = ?');
      values.push(data.password); // Debe venir hasheada
    }

    if (updates.length > 0) {
      updates.push("updated_at = datetime('now')");
      values.push(this.id);

      await db.query(
        `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
        values
      );

      // Actualizar instancia
      const updated = await User.findById(this.id);
      if (updated) {
        Object.assign(this, updated);
      }
    }

    return this;
  }
}

module.exports = User;
