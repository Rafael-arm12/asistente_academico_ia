// Rutas de Clases - SQLite (con soporte para modo invitado)
const express = require('express');
const Class = require('../models/Class');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Todas las rutas permiten modo invitado
router.use(optionalAuth);

// Obtener todas las clases del usuario
router.get('/', async (req, res) => {
  try {
    const userId = parseInt(req.user._id);
    const classes = await Class.findByUserId(userId);
    res.json({
      success: true,
      data: classes.map(classItem => classItem.toJSON()),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error al obtener clases',
    });
  }
});

// Crear nueva clase
router.post('/', async (req, res) => {
  try {
    const { title, subject, date, notes, materials } = req.body;

    if (!title || !subject || !date) {
      return res.status(400).json({
        success: false,
        message: 'Por favor completa todos los campos requeridos',
      });
    }

    const userId = parseInt(req.user._id);
    const classItem = await Class.create({
      userId,
      title,
      subject,
      date,
      notes: notes || '',
      materials: materials || [],
    });

    res.status(201).json({
      success: true,
      data: classItem.toJSON(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error al crear clase',
    });
  }
});

// Actualizar clase
router.put('/:id', async (req, res) => {
  try {
    const classId = parseInt(req.params.id);
    const userId = parseInt(req.user._id);

    const classItem = await Class.findByIdAndUserId(classId, userId);

    if (!classItem) {
      return res.status(404).json({
        success: false,
        message: 'Clase no encontrada',
      });
    }

    await classItem.update(req.body);

    res.json({
      success: true,
      data: classItem.toJSON(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error al actualizar clase',
    });
  }
});

// Eliminar clase
router.delete('/:id', async (req, res) => {
  try {
    const classId = parseInt(req.params.id);
    const userId = parseInt(req.user._id);

    const classItem = await Class.findByIdAndUserId(classId, userId);

    if (!classItem) {
      return res.status(404).json({
        success: false,
        message: 'Clase no encontrada',
      });
    }

    await classItem.delete();

    res.json({
      success: true,
      message: 'Clase eliminada',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error al eliminar clase',
    });
  }
});

module.exports = router;
