// Servicio de integración con IA (OpenAI)
const axios = require('axios');

/**
 * Genera un resumen usando OpenAI API
 * @param {string} query - Consulta del usuario
 * @param {object} context - Contexto con tareas y clases
 * @param {string} type - Tipo de resumen
 * @returns {Promise<string>} - Contenido del resumen
 */
async function generateSummary(query, context, type = 'general') {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';

  if (!apiKey) {
    // Si no hay API key, devolver un resumen básico
    return generateBasicSummary(query, context, type);
  }

  try {
    // Preparar el contexto para la IA
    let systemPrompt = `Eres un asistente académico inteligente. Ayudas a estudiantes a organizar y resumir su información académica.
    
Contexto del estudiante:
- Tareas totales: ${context.tasks.length}
- Tareas completadas: ${context.tasks.filter((t) => t.completed).length}
- Tareas pendientes: ${context.tasks.filter((t) => !t.completed).length}
- Clases registradas: ${context.classes.length}

Genera un resumen claro, útil y estructurado basado en la consulta del usuario y el contexto proporcionado.`;

    let userPrompt = query;

    // Agregar contexto específico según el tipo
    if (type === 'task' || type === 'general') {
      const pendingTasks = context.tasks.filter((t) => !t.completed);
      if (pendingTasks.length > 0) {
        userPrompt += `\n\nTareas pendientes:\n${pendingTasks
          .map(
            (t, i) =>
              `${i + 1}. ${t.title} - Fecha: ${new Date(t.dueDate).toLocaleDateString('es-ES')} - ${t.description}`
          )
          .join('\n')}`;
      }
    }

    if (type === 'class' || type === 'general') {
      if (context.classes.length > 0) {
        userPrompt += `\n\nClases registradas:\n${context.classes
          .map(
            (c, i) =>
              `${i + 1}. ${c.title} (${c.subject}) - Fecha: ${new Date(c.date).toLocaleDateString('es-ES')}${c.notes ? ` - Notas: ${c.notes}` : ''}`
          )
          .join('\n')}`;
      }
    }

    // Llamar a OpenAI API
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('Error llamando a OpenAI:', error.response?.data || error.message);
    // Fallback a resumen básico si falla la API
    return generateBasicSummary(query, context, type);
  }
}

/**
 * Genera un resumen básico sin API de IA
 * @param {string} query - Consulta del usuario
 * @param {object} context - Contexto con tareas y clases
 * @param {string} type - Tipo de resumen
 * @returns {string} - Contenido del resumen básico
 */
function generateBasicSummary(query, context, type) {
  const pendingTasks = context.tasks.filter((t) => !t.completed);
  const completedTasks = context.tasks.filter((t) => t.completed);

  let summary = `📊 Resumen Académico\n\n`;

  if (type === 'task' || type === 'general') {
    summary += `📝 TAREAS:\n`;
    summary += `- Total: ${context.tasks.length}\n`;
    summary += `- Completadas: ${completedTasks.length}\n`;
    summary += `- Pendientes: ${pendingTasks.length}\n\n`;

    if (pendingTasks.length > 0) {
      summary += `Próximas tareas pendientes:\n`;
      pendingTasks
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 5)
        .forEach((task, i) => {
          summary += `${i + 1}. ${task.title} (${new Date(task.dueDate).toLocaleDateString('es-ES')})\n`;
        });
      summary += `\n`;
    }
  }

  if (type === 'class' || type === 'general') {
    summary += `🏫 CLASES:\n`;
    summary += `- Total registradas: ${context.classes.length}\n\n`;

    if (context.classes.length > 0) {
      summary += `Clases recientes:\n`;
      context.classes
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5)
        .forEach((classItem, i) => {
          summary += `${i + 1}. ${classItem.title} - ${classItem.subject} (${new Date(classItem.date).toLocaleDateString('es-ES')})\n`;
        });
    }
  }

  summary += `\n💡 Nota: Para obtener resúmenes más detallados y personalizados, configura tu API key de OpenAI en las variables de entorno.`;

  return summary;
}

module.exports = { generateSummary };


