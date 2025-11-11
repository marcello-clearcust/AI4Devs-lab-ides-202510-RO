# EN
# LTI - Talent Tracking System

This project is a full-stack application with a React frontend and an Express backend using Prisma as an ORM. The frontend is initiated with Create React App, and the backend is written in TypeScript.

## Directory and File Explanation

- `backend/`: Contains the server-side code written in Node.js.
  - `src/`: Contains the source code for the backend.
    - `index.ts`:  The entry point for the backend server.
  - `prisma/`: Contains the Prisma schema file for ORM.
  - `tsconfig.json`: TypeScript configuration file.
  - `.env`: Contains the environment variables.
- `frontend/`: Contains the client-side code written in React.
  - `src/`: Contains the source code for the frontend.
  - `public/`: Contains static files such as the HTML file and images.
  - `build/`: Contains the production-ready build of the frontend.
- `docker-compose.yml`: Contains the Docker Compose configuration to manage your application's services.
- `memory-bank/`: Contains structured documentation files that provide context to AI assistants working on this project. See `memory-bank/README.md` for details.
- `prompts-iniciales.md`: A log file used to document all prompts when required during project development and setup.
- `.cursorrules`: Cursor IDE configuration file that references memory bank files for better AI context.
- `README.md`: This file contains information about the project and instructions on how to run it.

## Project Structure

The project is divided into two main directories: `frontend` and `backend`.

### Frontend

The frontend is a React application, and its main files are located in the `src` directory. The `public` directory contains static assets, and the build directory contains the production `build` of the application.

### Backend

El backend es una aplicación Express escrita en TypeScript.
- The `src` directory contains the source code
- The `prisma` directory contains the Prisma schema.

## First steps

To get started with this project, follow these steps:

1. Clone the repo
2. install the dependencias for frontend and backend
```sh
cd frontend
npm install

cd ../backend
npm install
```
3. Build the backend server
```
cd backend
npm run build
````
4. Run the backend server
```
cd backend
npm run dev 
```

5. In a new terminal window, build the frontend server:
```
cd frontend
npm run build
```
6. Start the frontend server
```
cd frontend
npm start
```

The backend server will be running at http://localhost:3010, and the frontend will be available at http://localhost:3000.

## Docker y PostgreSQL

This project uses Docker to run a PostgreSQL database. Here's how to get it up and running:

Install Docker on your machine if you haven't done so already. You can download it here.
Navigate to the root directory of the project in your terminal.
Run the following command to start the Docker container:
```
docker-compose up -d
```
This will start a PostgreSQL database in a Docker container. The -d flag runs the container in detached mode, meaning it runs in the background.

To access the PostgreSQL database, you can use any PostgreSQL client with the following connection details:
 - Host: localhost
 - Port: 5435 (Note: This port has been changed from the standard 5432 to avoid collision with an existing PostgreSQL instance)
 - User: postgres
 - Password: password
 - Database: mydatabase

Please replace User, Password, and Database with the actual user, password, and database name specified in your .env file.

To stop the Docker container, run the following command:
```
docker-compose down
```

## Prompt Logging

This project includes a `prompts-iniciales.md` file in the root directory to log all prompts when required during development and setup. This helps maintain a record of important prompts, their context, and outcomes.

### How to Use

When logging a prompt, add an entry to `prompts-iniciales.md` following this format:

```
### [Date] - [Title/Description]

**Prompt:**
[The actual prompt text]

**Context:**
[Any relevant context about the prompt]

**Result:**
[What was accomplished or the outcome]

---
```

This log file serves as documentation for tracking development decisions, AI-assisted tasks, and project setup procedures.

## Memory Bank System

This project uses a memory bank system located in the `memory-bank/` directory to provide structured context to AI assistants. The memory bank contains:

- **project-overview.md**: General project information and structure
- **backend.md**: Backend architecture and patterns
- **frontend.md**: Frontend architecture and patterns
- **database.md**: Database configuration and Prisma setup
- **docker.md**: Docker configuration
- **development-workflow.md**: Common workflows and commands
- **architecture.md**: Architecture decisions
- **common-patterns.md**: Code conventions and patterns

The `.cursorrules` file configures Cursor to reference these memory bank files for better context. See `memory-bank/README.md` for more information.

# ES
# LTI - Sistema de Seguimiento de Talento

Este proyecto es una aplicación full-stack con un frontend en React y un backend en Express usando Prisma como ORM. El frontend se inicia con Create React App y el backend está escrito en TypeScript.

## Explicación de Directorios y Archivos

- `backend/`: Contiene el código del lado del servidor escrito en Node.js.
  - `src/`: Contiene el código fuente para el backend.
    - `index.ts`: El punto de entrada para el servidor backend.
  - `prisma/`: Contiene el archivo de esquema de Prisma para ORM.
  - `tsconfig.json`: Archivo de configuración de TypeScript.
  - `.env`: Contiene las variables de entorno.
- `frontend/`: Contiene el código del lado del cliente escrito en React.
  - `src/`: Contiene el código fuente para el frontend.
  - `public/`: Contiene archivos estáticos como el archivo HTML e imágenes.
  - `build/`: Contiene la construcción lista para producción del frontend.
- `docker-compose.yml`: Contiene la configuración de Docker Compose para gestionar los servicios de tu aplicación.
- `memory-bank/`: Contiene archivos de documentación estructurados que proporcionan contexto a los asistentes de IA que trabajan en este proyecto. Ver `memory-bank/README.md` para más detalles.
- `prompts-iniciales.md`: Un archivo de registro utilizado para documentar todos los prompts cuando sea necesario durante el desarrollo y configuración del proyecto.
- `.cursorrules`: Archivo de configuración de Cursor IDE que hace referencia a los archivos del memory bank para un mejor contexto de IA.
- `README.md`: Este archivo contiene información sobre el proyecto e instrucciones sobre cómo ejecutarlo.

## Estructura del Proyecto

El proyecto está dividido en dos directorios principales: `frontend` y `backend`.

### Frontend

El frontend es una aplicación React y sus archivos principales están ubicados en el directorio `src`. El directorio `public` contiene activos estáticos y el directorio `build` contiene la construcción de producción de la aplicación.

### Backend

El backend es una aplicación Express escrita en TypeScript.
- El directorio `src` contiene el código fuente
- El directorio `prisma` contiene el esquema de Prisma.

## Primeros Pasos

Para comenzar con este proyecto, sigue estos pasos:

1. Clona el repositorio.
2. Instala las dependencias para el frontend y el backend:
```sh
cd frontend
npm install

cd ../backend
npm install
```
3. Construye el servidor backend:
```
cd backend
npm run build
````
4. Inicia el servidor backend:
```
cd backend
npm run dev 
```

5. En una nueva ventana de terminal, construye el servidor frontend:
```
cd frontend
npm run build
```
6. Inicia el servidor frontend:
```
cd frontend
npm start
```

El servidor backend estará corriendo en http://localhost:3010 y el frontend estará disponible en http://localhost:3000.

## Docker y PostgreSQL

Este proyecto usa Docker para ejecutar una base de datos PostgreSQL. Así es cómo ponerlo en marcha:

Instala Docker en tu máquina si aún no lo has hecho. Puedes descargarlo desde aquí.
Navega al directorio raíz del proyecto en tu terminal.
Ejecuta el siguiente comando para iniciar el contenedor Docker:
```
docker-compose up -d
```
Esto iniciará una base de datos PostgreSQL en un contenedor Docker. La bandera -d corre el contenedor en modo separado, lo que significa que se ejecuta en segundo plano.

Para acceder a la base de datos PostgreSQL, puedes usar cualquier cliente PostgreSQL con los siguientes detalles de conexión:
 - Host: localhost
 - Port: 5435 (Nota: Este puerto ha sido cambiado del estándar 5432 para evitar colisión con una instancia PostgreSQL existente)
 - User: postgres
 - Password: password
 - Database: mydatabase

Por favor, reemplaza User, Password y Database con el usuario, la contraseña y el nombre de la base de datos reales especificados en tu archivo .env.

Para detener el contenedor Docker, ejecuta el siguiente comando:
```
docker-compose down
```

## Registro de Prompts

Este proyecto incluye un archivo `prompts-iniciales.md` en el directorio raíz para registrar todos los prompts cuando sea necesario durante el desarrollo y la configuración. Esto ayuda a mantener un registro de prompts importantes, su contexto y resultados.

### Cómo Usar

Al registrar un prompt, agrega una entrada a `prompts-iniciales.md` siguiendo este formato:

```
### [Fecha] - [Título/Descripción]

**Prompt:**
[El texto real del prompt]

**Contexto:**
[Cualquier contexto relevante sobre el prompt]

**Resultado:**
[Lo que se logró o el resultado]

---
```

Este archivo de registro sirve como documentación para rastrear decisiones de desarrollo, tareas asistidas por IA y procedimientos de configuración del proyecto.

## Sistema Memory Bank

Este proyecto utiliza un sistema de memory bank ubicado en el directorio `memory-bank/` para proporcionar contexto estructurado a los asistentes de IA. El memory bank contiene:

- **project-overview.md**: Información general del proyecto y estructura
- **backend.md**: Arquitectura y patrones del backend
- **frontend.md**: Arquitectura y patrones del frontend
- **database.md**: Configuración de base de datos y setup de Prisma
- **docker.md**: Configuración de Docker
- **development-workflow.md**: Flujos de trabajo y comandos comunes
- **architecture.md**: Decisiones de arquitectura
- **common-patterns.md**: Convenciones y patrones de código

El archivo `.cursorrules` configura Cursor para hacer referencia a estos archivos del memory bank para un mejor contexto. Ver `memory-bank/README.md` para más información.
