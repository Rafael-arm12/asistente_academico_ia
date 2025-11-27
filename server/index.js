// Servidor Express principal
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { initializeDatabase } = require('./database');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Rutas
app.use('/api/auth', require('./routes/auth'));
app.use('/api/tasks', require('./routes/tasks'));
app.use('/api/classes', require('./routes/classes'));
app.use('/api/summaries', require('./routes/summaries'));

// Ruta de prueba
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Servidor funcionando correctamente' });
});

const PORT = process.env.PORT || 5001;

async function bootstrap() {
  try {
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ No se pudo inicializar la base de datos SQLite:', error);
    process.exit(1);
  }
}

bootstrap();

