// Rutas de Tareas - SQLite (con soporte para modo invitado)
const express = require('express');
const Task = require('../models/Task');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Todas las rutas permiten modo invitado
router.use(optionalAuth);

// Obtener todas las tareas del usuario
router.get('/', async (req, res) => {
  try {
    const userId = parseInt(req.user._id);
    const tasks = await Task.findByUserId(userId);
    res.json({
      success: true,
      data: tasks.map(task => task.toJSON()),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error al obtener tareas',
    });
  }
});

// Crear nueva tarea
router.post('/', async (req, res) => {
  try {
    const { title, description, dueDate, completed, attachments } = req.body;

    if (!title || !description || !dueDate) {
      return res.status(400).json({
        success: false,
        message: 'Por favor completa todos los campos requeridos',
      });
    }

    const userId = parseInt(req.user._id);
    const task = await Task.create({
      userId,
      title,
      description,
      dueDate,
      completed: completed || false,
      attachments: attachments || [],
    });

    res.status(201).json({
      success: true,
      data: task.toJSON(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error al crear tarea',
    });
  }
});

// Actualizar tarea
router.put('/:id', async (req, res) => {
  try {
    const taskId = parseInt(req.params.id);
    const userId = parseInt(req.user._id);

    const task = await Task.findByIdAndUserId(taskId, userId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tarea no encontrada',
      });
    }

    await task.update(req.body);

    res.json({
      success: true,
      data: task.toJSON(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error al actualizar tarea',
    });
  }
});

// Eliminar tarea
router.delete('/:id', async (req, res) => {
  try {
    const taskId = parseInt(req.params.id);
    const userId = parseInt(req.user._id);

    const task = await Task.findByIdAndUserId(taskId, userId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tarea no encontrada',
      });
    }

    await task.delete();

    res.json({
      success: true,
      message: 'Tarea eliminada',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error al eliminar tarea',
    });
  }
});

module.exports = router;
