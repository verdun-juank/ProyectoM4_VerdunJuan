# Task Manager

Aplicación web para organizar y administrar tareas personales. Permite crear una cuenta, iniciar sesión y gestionar tareas de forma privada, con sincronización en tiempo real.

## Tecnologías utilizadas

- React
- TypeScript
- Vite
- React Router DOM
- Firebase Authentication
- Cloud Firestore
- Firebase Admin SDK
- AWS Simple Email Service (SES)
- Vercel Functions
- Vitest
- React Testing Library

## Funcionalidades

### Autenticación
- Registro de usuarios con correo electrónico y contraseña.
- Inicio y cierre de sesión.
- Persistencia de sesión mediante Firebase Authentication.
- Protección de rutas privadas.
- Validación de formularios y mensajes de error.

### Gestión de tareas
- Crear tareas con título y descripción.
- Consultar las tareas del usuario.
- Editar tareas existentes.
- Marcar tareas como completadas o pendientes.
- Eliminar tareas.
- Sincronización en tiempo real mediante Firestore.

### Seguridad
- Cada usuario accede únicamente a sus propias tareas.
- Reglas de seguridad de Firestore para proteger los datos.
- Verificación de tokens de Firebase en el backend.
- Credenciales privadas almacenadas mediante variables de entorno.
- Límite de cinco solicitudes por usuario cada minuto en el endpoint de correo.

### Envío de correos
Se implementó un endpoint serverless mediante Vercel Functions que utiliza AWS SES para enviar correos de prueba.

El endpoint valida la autenticación del usuario, los datos recibidos y el límite de solicitudes antes de intentar enviar un correo.

**Estado:** la integración está desarrollada, pero mi cuenta de AWS se encuentra suspendida por un proceso de verificación pendiente. Por ese motivo, el envío real de correos todavía no está disponible para su validación en producción. 

El equipo de amazon dijo que tardaria 24 horas en resolverse y queda al pendiente la comprobacion

## Estructura del proyecto

```text
task-manager/
├── api/
│   ├── lib/
│   │   ├── firebaseAdmin.ts
│   │   ├── rateLimit.ts
│   │   └── rateLimit.test.ts
│   ├── send-email.ts
│   └── send-email.test.ts
├── public/
├── src/
│   ├── components/
│   │   ├── auth/
│   │   └── tasks/
│   ├── features/
│   │   ├── auth/
│   │   └── tasks/
│   ├── hooks/
│   ├── pages/
│   ├── routes/
│   ├── services/
│   ├── test/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   └── main.tsx
├── .env.example
├── .gitignore
├── index.html
├── package.json
└── vite.config.ts
```

## Requisitos previos

- Node.js
- npm
- Una cuenta de Firebase.
- Una cuenta de Vercel para el despliegue.
- Una cuenta de AWS para habilitar el envío de correos mediante SES.

## Instalación

Clonar el repositorio:

```bash
git clone https://github.com/verdun-juank/ProyectoM4_VerdunJuan
```

Ingresar a la carpeta:

```bash
cd task-manager
```

Instalar las dependencias:

```bash
npm install
```

## Variables de entorno

Crear un archivo `.env` en la raíz del proyecto tomando como referencia `.env.example`.

Las variables necesarias son:

### Firebase Web

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

### Firebase Admin

```env
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
```

### AWS SES

```env
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=us-east-2
SES_FROM_EMAIL=
```

**Importante:** nunca subir el archivo `.env` ni compartir credenciales privadas. El archivo `.env.example` debe contener únicamente nombres de variables y valores de ejemplo no sensibles.

## Ejecución local

Para iniciar la aplicación:

```bash
npm run dev
```

Para ejecutar la aplicación junto con las Vercel Functions:

```bash
npx vercel dev
```

## Tests

Ejecutar los tests en modo interactivo:

```bash
npm test
```

Ejecutar todos los tests una sola vez:

```bash
npm run test:run
```

El proyecto cuenta actualmente con **27 tests aprobados**, que cubren componentes, hooks, autenticación del endpoint y control de solicitudes.

## Compilación

Comprobar los tipos de TypeScript:

```bash
npx tsc -b
```

Generar la versión de producción:

```bash
npm run build
```

Previsualizar la compilación:

```bash
npm run preview
```

## Despliegue

El proyecto está preparado para desplegarse en Vercel.

Antes del despliegue será necesario configurar las variables de entorno correspondientes en el panel de Vercel.

**URL de producción:** https://proyectom4verdunjuan.vercel.app

## Uso de inteligencia artificial durante el desarrollo

Se utilizó ChatGPT como herramienta de asistencia durante el desarrollo para:

- Comprender e implementar funcionalidades de React y TypeScript.
- Resolver errores de configuración y compilación.
- Diseñar la integración con Firebase y Firestore.
- Desarrollar y mejorar pruebas automatizadas.
- Revisar aspectos de seguridad y organización del código.

Las sugerencias se revisaron, adaptaron e integraron durante el desarrollo y se comprobaron mediante pruebas y compilaciones locales.