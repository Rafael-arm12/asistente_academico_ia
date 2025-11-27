# 🎓 Asistente Académico IA

Plataforma educativa inteligente con integración de IA para gestión de tareas, clases y generación automática de resúmenes.

## 🚀 Características

- ✅ Gestión de tareas con fechas y archivos adjuntos
- 📚 Registro de clases con notas y materiales
- 🧠 Generación automática de resúmenes con IA
- 🔐 Autenticación segura con JWT
- 🎨 Interfaz moderna y responsiva
- 🗄️ Base de datos MySQL (robusta y escalable)

## 📋 Requisitos Previos

- Node.js 18+
- MySQL 8.0+ (o MariaDB 10.3+)
- API Key de OpenAI (opcional, solo para funciones de IA)

## 🗄️ Base de Datos MySQL

Este proyecto usa **MySQL**, una base de datos robusta y escalable que:
- ✅ Soporta múltiples usuarios concurrentes
- ✅ Ideal para producción
- ✅ Transacciones ACID
- ✅ Soporte nativo para JSON

**Configuración requerida:**
1. Instalar MySQL en tu sistema
2. Crear una base de datos (o se crea automáticamente)
3. Configurar las variables de entorno

## 🛠️ Instalación

1. **Instalar dependencias:**
```bash
npm install
```

2. **Configurar MySQL:**

Asegúrate de tener MySQL instalado y corriendo. Luego crea un archivo `.env` en la raíz del proyecto:

```env
# Servidor
PORT=5001
NODE_ENV=development

# JWT (genera una clave aleatoria)
JWT_SECRET=tu_clave_secreta_aleatoria_aqui
JWT_EXPIRE=7d

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:5001

# MySQL
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_contraseña_mysql
DB_NAME=asistente_academico

# OpenAI (opcional)
OPENAI_API_KEY=
OPENAI_MODEL=gpt-3.5-turbo
```

**Para generar JWT_SECRET:**
```bash
openssl rand -base64 32
```

3. **Iniciar MySQL:**

**macOS (Homebrew):**
```bash
brew services start mysql
```

**Linux:**
```bash
sudo systemctl start mysql
```

**Windows:**
Inicia MySQL desde los servicios de Windows.

4. **Ejecutar el proyecto:**

**Opción 1: Ejecutar todo junto (recomendado)**
```bash
npm run dev:all
```

**Opción 2: Ejecutar por separado**

Terminal 1 (Backend):
```bash
npm run server
```

Terminal 2 (Frontend):
```bash
npm run dev
```

5. **Abrir en el navegador:**
```
http://localhost:3000
```

**Nota:** La base de datos y las tablas se crean automáticamente al iniciar el servidor por primera vez.

## 📁 Estructura del Proyecto

```
asistente-academico-ia/
├── app/                    # Next.js App Router
│   ├── dashboard/         # Panel principal
│   ├── login/             # Autenticación
│   └── layout.tsx         # Layout principal
├── components/            # Componentes React
│   └── Sidebar.tsx        # Barra lateral
├── server/               # Backend Express
│   ├── database.js       # Configuración MySQL
│   ├── models/          # Modelos de datos
│   ├── routes/          # Rutas API
│   ├── middleware/      # Middleware (auth)
│   └── index.js         # Servidor principal
├── lib/                 # Utilidades
│   ├── apiReal.ts      # Cliente API (backend real)
│   └── api.ts          # Exporta desde apiReal
├── store/              # Estado global (Zustand)
│   └── authStore.ts    # Store de autenticación
└── types/              # Tipos TypeScript
```

## 🔧 Tecnologías

- **Frontend:** Next.js 14, React, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express, MySQL (mysql2)
- **IA:** OpenAI API (configurable)
- **Estado:** Zustand
- **Autenticación:** JWT

## 📝 Uso

1. **Registro/Login:** Crea una cuenta o inicia sesión
2. **Tareas:** Crea y gestiona tus tareas académicas
3. **Clases:** Registra clases con notas y materiales
4. **Resúmenes:** Solicita resúmenes automáticos con IA

## 🚢 Despliegue a Producción

### Opciones Gratuitas

1. **Render** (Recomendado)
   - Backend y Frontend gratis
   - MySQL gratis (plan básico)
   - Despliegue automático desde Git
   - HTTPS incluido

2. **Railway**
   - $5 crédito gratis/mes
   - MySQL incluido
   - Muy fácil de usar

### Pasos para Desplegar

1. **Preparar el proyecto:**
   - Asegúrate de que `NEXT_PUBLIC_API_URL` apunte a tu backend en producción
   - Genera un `JWT_SECRET` seguro para producción

2. **Backend (Render/Railway):**
   - Conecta tu repositorio
   - Build Command: `npm install`
   - Start Command: `node server/index.js`
   - Variables de entorno:
     ```
     PORT=$PORT (o el puerto que asigne el servicio)
     JWT_SECRET=tu_clave_secreta_produccion
     JWT_EXPIRE=7d
     NODE_ENV=production
     DB_HOST=tu_host_mysql
     DB_USER=tu_usuario_mysql
     DB_PASSWORD=tu_contraseña_mysql
     DB_NAME=asistente_academico
     ```

3. **Frontend (Render/Vercel):**
   - Conecta tu repositorio
   - Build Command: `npm install && npm run build`
   - Variables de entorno:
     ```
     NEXT_PUBLIC_API_URL=https://tu-backend.onrender.com
     ```

4. **Base de datos MySQL:**
   - Usa el MySQL proporcionado por el servicio (Render/Railway)
   - O conecta a una base de datos externa (PlanetScale, AWS RDS, etc.)

## 📖 Documentación

- **[GUIA_INSTALACION.md](./GUIA_INSTALACION.md)** - Guía de instalación detallada
- **[DESPLIEGUE.md](./DESPLIEGUE.md)** - Guía de despliegue a producción

## ⚠️ Notas Importantes

- MySQL debe estar instalado y corriendo antes de iniciar el servidor
- La base de datos se crea automáticamente si no existe
- Las tablas se crean automáticamente al iniciar el servidor
- Asegúrate de tener permisos para crear bases de datos en MySQL

## 📄 Licencia

MIT
