// Datos mock locales para la aplicación (sin base de datos)
import type { Task, Class, Summary } from '@/types';

// Almacenamiento local en memoria
let tasks: Task[] = [
  {
    _id: '1',
    userId: 'mock-user-123',
    title: 'Proyecto Final de Matemáticas',
    description: 'Completar el proyecto final sobre cálculo diferencial. Incluir ejemplos prácticos y ejercicios resueltos.',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 días
    completed: false,
    attachments: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: '2',
    userId: 'mock-user-123',
    title: 'Ensayo de Literatura',
    description: 'Escribir un ensayo de 5 páginas sobre el realismo mágico en la literatura latinoamericana.',
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 días
    completed: false,
    attachments: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: '3',
    userId: 'mock-user-123',
    title: 'Presentación de Historia',
    description: 'Preparar presentación sobre la Revolución Industrial. Incluir imágenes y gráficos.',
    dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 días
    completed: true,
    attachments: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

let classes: Class[] = [
  {
    _id: '1',
    userId: 'mock-user-123',
    title: 'Introducción al Cálculo',
    subject: 'Matemáticas',
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // Hace 2 días
    notes: 'Repasamos límites y continuidad. Importante: estudiar los teoremas fundamentales para el examen.',
    materials: [
      { type: 'link', content: 'https://www.khanacademy.org/math/calculus-1', title: 'Khan Academy - Cálculo' },
      { type: 'note', content: 'Apuntes de límites y continuidad', title: 'Apuntes de clase' },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: '2',
    userId: 'mock-user-123',
    title: 'Realismo Mágico',
    subject: 'Literatura',
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // Hace 5 días
    notes: 'Analizamos "Cien años de soledad" de García Márquez. Temas principales: soledad, tiempo cíclico, realismo mágico.',
    materials: [
      { type: 'link', content: 'https://es.wikipedia.org/wiki/Realismo_m%C3%A1gico', title: 'Wikipedia - Realismo Mágico' },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: '3',
    userId: 'mock-user-123',
    title: 'Revolución Industrial',
    subject: 'Historia',
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // Ayer
    notes: 'Causas y consecuencias de la Revolución Industrial. Impacto social y económico.',
    materials: [
      { type: 'note', content: 'Cronología de eventos importantes', title: 'Cronología' },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

let summaries: Summary[] = [];

// Funciones para gestionar tareas
export const mockTasksApi = {
  getAll: async (): Promise<Task[]> => {
    // Simular delay de red
    await new Promise(resolve => setTimeout(resolve, 300));
    return [...tasks];
  },

  create: async (task: Omit<Task, '_id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<Task> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const newTask: Task = {
      ...task,
      _id: Date.now().toString(),
      userId: 'mock-user-123',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    tasks.push(newTask);
    return newTask;
  },

  update: async (id: string, updates: Partial<Task>): Promise<Task> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const index = tasks.findIndex(t => t._id === id);
    if (index === -1) throw new Error('Tarea no encontrada');
    tasks[index] = { ...tasks[index], ...updates, updatedAt: new Date().toISOString() };
    return tasks[index];
  },

  delete: async (id: string): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    tasks = tasks.filter(t => t._id !== id);
  },
};

// Funciones para gestionar clases
export const mockClassesApi = {
  getAll: async (): Promise<Class[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return [...classes];
  },

  create: async (classData: Omit<Class, '_id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<Class> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const newClass: Class = {
      ...classData,
      _id: Date.now().toString(),
      userId: 'mock-user-123',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    classes.push(newClass);
    return newClass;
  },

  update: async (id: string, updates: Partial<Class>): Promise<Class> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const index = classes.findIndex(c => c._id === id);
    if (index === -1) throw new Error('Clase no encontrada');
    classes[index] = { ...classes[index], ...updates, updatedAt: new Date().toISOString() };
    return classes[index];
  },

  delete: async (id: string): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    classes = classes.filter(c => c._id !== id);
  },
};

// Funciones para resúmenes con IA (simulado)
export const mockSummariesApi = {
  generate: async (query: string, type: 'general' | 'task' | 'class' | 'custom' = 'general'): Promise<Summary> => {
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simular procesamiento de IA
    
    const pendingTasks = tasks.filter(t => !t.completed);
    const completedTasks = tasks.filter(t => t.completed);
    
    let content = '';
    
    if (type === 'general' || type === 'task') {
      content += `📊 RESUMEN DE TAREAS\n\n`;
      content += `Total de tareas: ${tasks.length}\n`;
      content += `✅ Completadas: ${completedTasks.length}\n`;
      content += `⏳ Pendientes: ${pendingTasks.length}\n\n`;
      
      if (pendingTasks.length > 0) {
        content += `📝 PRÓXIMAS TAREAS:\n`;
        pendingTasks.slice(0, 5).forEach((task, i) => {
          const daysLeft = Math.ceil((new Date(task.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
          content += `${i + 1}. ${task.title} - Faltan ${daysLeft} días\n`;
        });
        content += `\n`;
      }
    }
    
    if (type === 'general' || type === 'class') {
      content += `🏫 RESUMEN DE CLASES:\n\n`;
      content += `Total de clases registradas: ${classes.length}\n\n`;
      content += `📚 CLASES RECIENTES:\n`;
      classes.slice(0, 5).forEach((classItem, i) => {
        content += `${i + 1}. ${classItem.title} (${classItem.subject})\n`;
      });
    }
    
    if (type === 'custom') {
      content = `📋 RESPUESTA A TU CONSULTA:\n\n`;
      content += `Has consultado: "${query}"\n\n`;
      content += `Basándome en tus datos:\n`;
      content += `- Tienes ${tasks.length} tareas registradas\n`;
      content += `- ${completedTasks.length} completadas y ${pendingTasks.length} pendientes\n`;
      content += `- ${classes.length} clases registradas\n\n`;
      content += `💡 Recomendación: Organiza tus tareas pendientes por fecha de entrega para priorizar mejor tu tiempo.`;
    }
    
    const summary: Summary = {
      _id: Date.now().toString(),
      userId: 'mock-user-123',
      type,
      content,
      query: type === 'custom' ? query : undefined,
      createdAt: new Date().toISOString(),
    };
    
    summaries.unshift(summary);
    return summary;
  },

  getAll: async (): Promise<Summary[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return [...summaries];
  },
};


