# Functional Requirements Document
## Biblioteca Clásica — Sistema de Gestión de Préstamos

---

## 1. Resumen Ejecutivo

**¿Qué resuelve el proyecto?**
La Biblioteca resuelve la gestión manual e ineficiente de préstamos de libros recreativos.  A diferencia de una biblioteca, no es académica, y a diferencia de las librerías es que los libros no se venden. El sistema digitaliza el proceso completo: desde la solicitud de un lector hasta la aprobación del bibliotecario, el seguimiento del préstamo activo y el registro de la devolución, todo en tiempo real desde cualquier dispositivo.

**¿A quién va dirigido?**
A dos tipos de usuario: lectores recreativos que desean explorar y pedir prestados libros de literatura clásica y contemporánea, y a bibliotecarios o administradores que gestionan el inventario, aprueban solicitudes y mantienen el control del acervo.

**Razón de ser del proyecto:**
El proyecto nace del objetivo de aprender y demostrar el dominio de un stack Full Stack moderno y profesional, integrando React + TypeScript en el frontend, FastAPI + Python en el backend, y PostgreSQL como base de datos relacional. Siguiendo las mejores prácticas de arquitectura de software (patrón Repository, separación de responsabilidades, SOLID), se construye una herramienta funcional y visualmente atractiva que podría desplegarse en un entorno real.

---

## 2. Tiempo de Desarrollo Estimado

| Fase                              | Horas estimadas |
|-----------------------------------|-----------------|
| Diseño y modelado de base de datos | 4 h             |
| Backend — configuración y auth     | 6 h             |
| Backend — CRUD libros y géneros    | 5 h             |
| Backend — sistema de préstamos     | 6 h             |
| Frontend — setup, routing, context | 4 h             |
| Frontend — catálogo y búsqueda     | 5 h             |
| Frontend — páginas de usuario      | 4 h             |
| Frontend — panel administrativo    | 6 h             |
| Integración frontend ↔ backend     | 4 h             |
| Pruebas y correcciones             | 4 h             |
| Dockerización y README             | 2 h             |
| **Total**                          | **~50 h**       |

---

## 3. Tecnologías Utilizadas

### Lenguajes de Programación
- **Python 3.11** — backend (lógica de negocio, API REST)
- **TypeScript 5** — frontend (componentes, tipado estático)
- **SQL** — definición del modelo relacional (PostgreSQL dialect)

### Frameworks y Librerías — Backend
| Librería         | Versión  | Uso                                     |
|------------------|----------|-----------------------------------------|
| FastAPI          | 0.111+   | Framework web asíncrono, API REST       |
| uvicorn          | 0.29+    | Servidor ASGI de producción             |
| asyncpg          | 0.29+    | Driver PostgreSQL asíncrono             |
| passlib[bcrypt]  | 1.7.4    | Hash seguro de contraseñas              |
| python-jose      | 3.3.0    | Generación y validación de JWT          |
| pydantic         | 2.7+     | Validación de datos y schemas           |
| pydantic-settings| 2.2+     | Configuración desde variables de entorno|
| python-dotenv    | 1.0+     | Carga de archivos .env                  |

### Frameworks y Librerías — Frontend
| Librería         | Versión  | Uso                                     |
|------------------|----------|-----------------------------------------|
| React            | 18.3     | Librería UI de componentes              |
| React Router DOM | 6.23     | Enrutamiento SPA                        |
| Axios            | 1.7      | Cliente HTTP + interceptores            |
| TailwindCSS      | 3.4      | Utilidades CSS, diseño visual           |
| react-hot-toast  | 2.4      | Notificaciones toast                    |
| lucide-react     | 0.383    | Iconos SVG                              |
| Vite             | 5.3      | Bundler ultrarrápido                    |

### Base de Datos
- **PostgreSQL 16** — base de datos relacional principal
- UUID como claves primarias (`gen_random_uuid()`)
- Índices GIN para búsqueda full-text

### Herramientas Extra
- **Docker** y **Docker Compose** — contenedorización y orquestación
- **nginx** — servidor estático para el frontend en producción
- **Git / GitHub** — control de versiones

```


```

### 4.5 Modelo Relacional de la Base de Datos

```sql
users (id, email, password_hash, first_name, last_name, role, is_active, created_at)
        PK           UNIQUE                                    CHECK(user/admin)

genres (id, name, description, created_at)
         PK  UNIQUE

books (id, title, author, isbn, genre_id → genres.id, description, cover_url,
         published_year, total_copies, available_copies, language, pages,
         is_active, created_at, updated_at)
  CONSTRAINT: available_copies <= total_copies

loans (id, user_id → users.id, book_id → books.id, status, requested_at,
         approved_at, due_date, returned_at, notes, approved_by → users.id,
         created_at, updated_at)
  CHECK status IN ('pending','active','returned','overdue','rejected')

favorites (user_id → users.id, book_id → books.id, created_at)
  PRIMARY KEY (user_id, book_id)
```

---

## 5. Filosofía de Diseño

**Paleta "Clásico Moderno"** — inspirada en la calidez del papel antiguo con acentos contemporáneos:
- 60% Blanco Hueso `#FDFBF7` — fondos limpios, respira el contenido
- 30% Café Oscuro `#3E2723` — tipografía y estructura, elegante y legible
- 10% Amarillo Mostaza `#FFB300` — acentos, botones primarios, llamadas a acción

**Principios UI/UX:**
- **Minimalismo elegante** — sin ruido visual, cada elemento tiene propósito
- **Tipografía literaria** — Playfair Display para títulos (serif clásica), Inter para cuerpo (sans-serif moderna)
- **Cards con sombras suaves** — profundidad sutil, sin exageración
- **Microanimaciones** — fade-in y slide-up para feedback visual natural
- **Responsive-first** — grid adaptativo de 2 a 6 columnas según pantalla
- **Feedback inmediato** — toast notifications para cada acción del usuario

---
