// Middleware de autenticación JWT - SQLite (opcional para modo invitado)
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware opcional: permite acceso sin autenticación (modo invitado)
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      // Modo invitado: crear usuario invitado si no existe
      req.user = await getOrCreateGuestUser();
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default-secret-key');
    const user = await User.findByIdWithoutPassword(decoded.id);

    if (!user) {
      // Si el token es inválido, usar modo invitado
      req.user = await getOrCreateGuestUser();
      return next();
    }

    req.user = user.toJSON();
    next();
  } catch (error) {
    // Si hay error con el token, usar modo invitado
    req.user = await getOrCreateGuestUser();
    next();
  }
};

// Middleware requerido: exige autenticación
const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No hay token, acceso denegado',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default-secret-key');
    const user = await User.findByIdWithoutPassword(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no encontrado',
      });
    }

    req.user = user.toJSON();
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Token inválido',
    });
  }
};

// Función para obtener o crear usuario invitado
async function getOrCreateGuestUser() {
  try {
    // Buscar usuario invitado existente
    const guestUser = await User.findGuestUser();
    if (guestUser) {
      return guestUser.toJSON();
    }

    // Crear nuevo usuario invitado
    const newGuest = await User.createGuest();
    return newGuest.toJSON();
  } catch (error) {
    console.error('Error creando usuario invitado:', error);
    // Retornar usuario invitado por defecto en caso de error
    return {
      _id: '0',
      name: 'Invitado',
      email: 'guest@local',
      isGuest: true,
    };
  }
}

module.exports = auth;
module.exports.optionalAuth = optionalAuth;
