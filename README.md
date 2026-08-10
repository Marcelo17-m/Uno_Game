# UNO Game REST API — Capstone Project

**Autor:** Marcelo Medrano Fonseca  
**Tecnologías principales:** Node.js | Express | Sequelize ORM | MySQL (Docker) | JWT | Jest

---

## 📌 Descripción General

API RESTful diseñada para gestionar la lógica de negocio y persistencia del juego de cartas **UNO**. La aplicación permite la autenticación de usuarios, gestión de partidas, control de la baraja y seguimiento del puntaje histórico. 

Está construida sobre un entorno **Node.js** modularizado bajo arquitectura limpia de capas, desacoplando la persistencia en **MySQL** (ejecutada mediante contenedores **Docker**) de la lógica de negocio y las rutas HTTP.

---

## 🛠 Stack Tecnológico

- **Runtime:** Node.js (Express framework)
- **Persistencia de Datos:** MySQL desplegado mediante Docker Compose
- **ORM:** Sequelize
- **Autenticación & Seguridad:** JSON Web Tokens (JWT) & Bcrypt
- **Pruebas Unitarias e Integración:** Jest & Supertest
- **Validación de Lógica:** Patrón Monádico (`Result`) con validadores asíncronos compuestos

---

## 📐 Arquitectura de Capas y Estructura del Proyecto

La estructura del código sigue el principio de separación de responsabilidades (*Data Access / Logic / Presentation*):

```text
src/
├── Data Access/              # Capa de Acceso a Datos
│   ├── Models/               # Definición de esquemas de Sequelize (User, Game, Card, Score, etc.)
│   ├── Repositories/         # Consultas abstractas a la base de datos
│   └── database.js           # Configuración de conexión MySQL / Sequelize
├── Logic/                    # Lógica de Negocio
│   ├── Monads/               # Monada Result para manejo de estado (Ok / Err)
│   ├── Services/             # Servicios del dominio (Auth, Game, Card, Score)
│   └── Validators/           # Reglas de validación de negocio y esquemas
├── Presentation/             # Capa de Presentación / Entrada HTTP
│   ├── Controllers/          # Manejadores de solicitudes y respuestas
│   └── Routes/               # Definición y enrutamiento de endpoints Express
├── Middleware/               # Interceptores (Auth, error handler, token blacklist)
├── Helpers/                  # Utilidades globales (compositor de validadores, etc.)
└── Tests/                    # Suites de pruebas automáticas
    ├── Controllers/
    ├── Repositories/
    └── Services/
```

### Flujo Interno de Datos
1. **Presentation (Routes & Controllers):** Recibe las solicitudes HTTP del cliente.
2. **Logic (Services & Validators):** Procesa las reglas de negocio utilizando el contenedor `Result` (mónada) para encapsular respuestas exitosas o errores.
3. **Data Access (Repositories & Models):** Ejecuta la manipulación de datos en MySQL con Sequelize.

---

## ⚙️ Configuración del Entorno (`.env`)

Crea un archivo `.env` en la raíz del proyecto con la siguiente configuración:

```env
# Configuración de Base de Datos MySQL
DB_PORT=3307
DB_NAME=game_db
DB_USER=root
DB_PASSWORD=tu_password
DB_HOST=127.0.0.1
DB_DIALECT=mysql

# Autenticación JWT
JWT_SECRET=clavesupermegadupersecretatopmundial67
JWT_EXPIRES_IN=1h
```

## 🚀 Guía de Instalación y Despliegue
*Requisitos Previos*
- Node.js (v18+ recomendado)
- Docker Desktop activo
- 
**1. Clonar el repositorio e instalar dependencias:**

```bash
npm install
```

**2. Levantar la Base de Datos con Docker:
Asegúrate de que el puerto 3307 esté libre e inicia el contenedor MySQL en segundo plano:**

```bash
docker-compose up -d
```

**3. Iniciar el Servidor en Desarrollo:**

```bash
npm run dev
```

**4. Ejecutar las Pruebas Unitarias:**

```bash
npm test
```

###  Postman collection

To test all the endpoints, import the Postman collection:

1. Download the collection file: [
https://drive.google.com/file/d/1Ba-rxW2MxH8aF6_M7SKqpBJQ865gA0J/view?usp=sharing]
2. Open Postman → **Export** → paste the link or select the downloaded file.
###  Available endpoints

## 📡 Endpoints de la API (Estructura Postman)

### 🔑 Auth (`/api/auth`)
- `POST /api/auth/register` — Register
- `POST /api/auth/login` — Login
- `POST /api/auth/logout` — Logout
- `POST /api/auth/profile` — Profile

### 🎮 Game_CRUD (`/api/games`)
- `GET /api/games` — GetAll
- `GET /api/games/:id` — Get_By_Id
- `POST /api/games` — Create
- `PUT /api/games/:id` — Update
- `DELETE /api/games/:id` — Delete

### ⚡ Game_Advacended (`/api/games`)
- `POST /api/games/join` — Join
- `POST /api/games/start` — Start
- `POST /api/games/leave` — Leave
- `POST /api/games/end` — End
- `POST /api/games/state` — State
- `POST /api/games/players` — Players
- `POST /api/games/current-player` — CurrentPlayer
- `POST /api/games/top-card` — TopCard
- `POST /api/games/scores` — Scores

### 🃏 Card_CRUD (`/api/cards`)
- `GET /api/cards` — GetAll
- `GET /api/cards/:id` — Get_By_Id
- `POST /api/cards` — Create
- `PUT /api/cards/:id` — Update
- `DELETE /api/cards/:id` — Delete

### 🏆 Score_CRUD (`/api/scores`)
- `GET /api/scores` — GetAll
- `GET /api/scores/:id` — Get_By_Id
- `POST /api/scores` — Create
- `PUT /api/scores/:id` — Update
- `DELETE /api/scores/:id` — Delete

## Desarrollado por Marcelo Medrano Fonseca para el proyecto Capstone UNO.