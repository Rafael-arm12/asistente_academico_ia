// Rutas de Resúmenes con IA - SQLite (con soporte para modo invitado)
const express = require('express');
const Summary = require('../models/Summary');
const Task = require('../models/Task');
const Class = require('../models/Class');
const { optionalAuth } = require('../middleware/auth');
const { generateSummary } = require('../services/aiService');

const router = express.Router();

// Todas las rutas permiten modo invitado
router.use(optionalAuth);

// Generar resumen con IA
router.post('/generate', async (req, res) => {
  try {
    const { query, type } = req.body;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'La consulta es requerida',
      });
    }

    const userId = parseInt(req.user._id);

    // Obtener datos del usuario
    const tasks = await Task.findByUserId(userId);
    const classes = await Class.findByUserId(userId);

    // Generar contexto para la IA
    const context = {
      tasks: tasks.map((t) => ({
        title: t.title,
        description: t.description,
        dueDate: t.dueDate,
        completed: t.completed,
      })),
      classes: classes.map((c) => ({
        title: c.title,
        subject: c.subject,
        date: c.date,
        notes: c.notes,
        materials: c.materials,
      })),
    };

    // Generar resumen con IA
    const summaryContent = await generateSummary(query, context, type);

    // Guardar resumen
    const summary = await Summary.create({
      userId,
      type: type || 'custom',
      content: summaryContent,
      query: query,
    });

    res.json({
      success: true,
      data: summary.toJSON(),
    });
  } catch (error) {
    console.error('Error generando resumen:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error al generar resumen',
    });
  }
});

// Obtener todos los resúmenes del usuario
router.get('/', async (req, res) => {
  try {
    const userId = parseInt(req.user._id);
    const summaries = await Summary.findByUserId(userId);
    res.json({
      success: true,
      data: summaries.map(summary => summary.toJSON()),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error al obtener resúmenes',
    });
  }
});

module.exports = router;
