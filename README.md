#  Biblioteca Clásica

> *"Un enfoque en las poesías que nos llevan a otros mundos, no a un grado académico."*

Sistema web de gestión de préstamos de libros recreativos. Plataforma full stack donde los usted usuario podra explorarn un catálogo de literatura clásica y contemporánea, solicitar préstamos y los bibliotecarios administran todo el inventario desde un dashboard. Bueno si funciona ._.

---

##  Stack Tecnológico

| Capa       | Tecnología                                        |
|------------|---------------------------------------------------|
| Frontend   | React 18 · TypeScript · Vite · TailwindCSS        |
| Backend    | Python 3.11 · FastAPI · asyncpg                   |
| Base de datos | PostgreSQL 16                                  |
| Auth       | JWT (python-jose) · bcrypt (passlib)              |
| Deploy     | Docker · Docker Compose                           |

---

## Estructura del Proyecto

```
biblioteca-clasica/
├── backend/
│   ├── src/biblioteca/
│   │   ├── app.py              ← Punto de entrada FastAPI
│   │   ├── config/
│   │   │   ├── settings.py     ← Variables de entorno (pydantic-settings)
│   │   │   └── database.py     ← Pool de conexiones asyncpg
│   │   ├── routers/
│   │   │   ├── user.py         ← Auth + Usuarios (BaseRouter pattern)
│   │   │   ├── book.py         ← Libros + Géneros
│   │   │   └── loan.py         ← Préstamos + Favoritos
│   │   ├── services/
│   │   │   ├── user.py         ← Lógica de negocio auth
│   │   │   ├── book.py         ← Lógica de negocio libros
│   │   │   └── loan.py         ← Lógica de negocio préstamos
│   │   ├── repositories/
│   │   │   ├── user.py         ← SQL queries usuarios
│   │   │   ├── book.py         ← SQL queries libros
│   │   │   ├── loan.py         ← SQL queries préstamos
│   │   │   └── genre.py        ← SQL queries géneros
│   │   ├── schemas/
│   │   │   ├── user.py         ← Pydantic schemas usuario
│   │   │   ├── book.py         ← Pydantic schemas libro
│   │   │   └── loan.py         ← Pydantic schemas préstamo
│   │   └── middleware/
│   │       └── auth.py         ← JWT + dependencias FastAPI
│   ├── requirements.txt
│   ├── pyproject.toml
│   ├── .env.example
│   └── Dockerfile
│
├── frontend/
│   └── src/
│       ├── App.tsx             ← Router principal
│       ├── main.tsx            ← Entry point
│       ├── context/
│       │   └── AuthContext.tsx ← Estado global de auth
│       ├── services/
│       │   ├── api.ts          ← Axios instance + interceptores
│       │   └── index.ts        ← Funciones de cada endpoint
│       ├── hooks/
│       │   └── index.ts        ← Custom hooks (useBooks, useLoans...)
│       ├── types/
│       │   └── index.ts        ← TypeScript interfaces
│       ├── components/
│       │   ├── ui/             ← Spinner, Badge, Modal, Pagination...
│       │   ├── layout/         ← Navbar
│       │   └── book/           ← BookCard, BookForm
│       └── pages/
│           ├── HomePage.tsx
│           ├── LoginPage.tsx
│           ├── RegisterPage.tsx
│           ├── CatalogPage.tsx
│           ├── BookDetailPage.tsx
│           ├── MyLoansPage.tsx
│           ├── FavoritesPage.tsx
│           └── admin/
│               └── AdminDashboard.tsx
│
├── database/
│   ├── schema.sql              ← Tablas, índices, triggers
│   └── seed.sql                ← Géneros + 22 libros clásicos y usuarios demo (2)
│
├── docs/
│   └── FRD.md                  ← Functional Requirements Document
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## 🚀 Instalación Local (sin Docker)

### 1. Clonar el repositorio

```bash
git clone https://github.com/hannahgon25/biblioteca-clasica.git
cd biblioteca-clasica
```

### 2. Configurar PostgreSQL

```bash
# Opción A — Docker solo para la DB
docker run -d \
  --name bc_postgres \
  -e POSTGRES_USER=biblioteca_user \
  -e POSTGRES_PASSWORD=biblioteca_pass \
  -e POSTGRES_DB=biblioteca_db \
  -p 5432:5432 \
  postgres:16-alpine

# Crear tablas y datos de ejemplo
psql -h localhost -U biblioteca_user -d biblioteca_db -f database/schema.sql
psql -h localhost -U biblioteca_user -d biblioteca_db -f database/seed.sql
```

### 3. Configurar y arrancar el Backend

```bash
cd backend

# Copiar variables de entorno
cp .env.example .env
# Editar .env si cambiaste la DB

# Crear entorno virtual
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Arrancar servidor
PYTHONPATH=src python -m biblioteca.app
# Disponible en http://localhost:8000
# Swagger UI en http://localhost:8000/docs
```

### 4. Configurar y arrancar el Frontend

```bash
cd frontend

# Copiar variables de entorno
cp .env.example .env

# Instalar dependencias
npm install

# Arrancar servidor de desarrollo
npm run dev
# Disponible en http://localhost:5173
```

---

## 🐳 Instalación con Docker (recomendado)

```bash
# Construir y arrancar todo con un solo comando
docker compose up --build

# Frontend:  http://localhost:3000
# Backend:   http://localhost:8000
# Swagger:   http://localhost:8000/docs
```


---

##  Endpoints de la API

La documentación completa está en **http://localhost:8000/docs** (Swagger UI automático de FastAPI).

| Método | Endpoint                         | Descripción                  | Auth      |
|--------|----------------------------------|------------------------------|-----------|
| POST   | /api/v1/auth/register            | Registrar usuario            | Público   |
| POST   | /api/v1/auth/login               | Iniciar sesión               | Público   |
| GET    | /api/v1/auth/me                  | Perfil propio                | JWT       |
| GET    | /api/v1/books/                   | Catálogo paginado            | Público   |
| GET    | /api/v1/books/{id}               | Detalle de libro             | Público   |
| POST   | /api/v1/books/                   | Crear libro                  | Admin     |
| PATCH  | /api/v1/books/{id}               | Actualizar libro             | Admin     |
| DELETE | /api/v1/books/{id}               | Eliminar libro               | Admin     |
| GET    | /api/v1/genres/                  | Listar géneros               | Público   |
| POST   | /api/v1/loans/                   | Solicitar préstamo           | JWT       |
| GET    | /api/v1/loans/my                 | Mis préstamos                | JWT       |
| POST   | /api/v1/loans/{id}/return        | Devolver libro               | JWT       |
| GET    | /api/v1/loans/                   | Todos los préstamos          | Admin     |
| POST   | /api/v1/loans/{id}/approve       | Aprobar préstamo             | Admin     |
| POST   | /api/v1/loans/{id}/reject        | Rechazar préstamo            | Admin     |
| GET    | /api/v1/loans/stats/summary      | Estadísticas                 | Admin     |
| GET    | /api/v1/favorites/               | Mis favoritos                | JWT       |
| POST   | /api/v1/favorites/{id}/toggle    | Toggle favorito              | JWT       |

---

##  Personalización

### Cambiar colores
Editar `frontend/tailwind.config.js` → sección `colors`:
- `cream` → fondo principal
- `brown` → texto y estructura
- `mustard` → acento
- `serenity` → secundario

### Agregar libros
Editar `database/seed.sql` y agregar filas en el INSERT de libros.

### Modificar géneros
Editar `database/seed.sql` → tabla `genres`.

### Cambiar la duración del token JWT
Editar `backend/.env` → `JWT_EXPIRE_MINUTES`.

### Cambiar reglas de préstamo
La lógica está en `backend/src/biblioteca/services/loan.py` → método `request_loan()`.

---

##  Build para Producción

```bash
# Frontend
cd frontend && npm run build
# Archivos estáticos en frontend/dist/

# Con Docker (recomendado)
docker compose -f docker-compose.yml up --build -d
```
