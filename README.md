# Posts: desafío técnico TCIT

Aplicación para crear, listar, filtrar y eliminar posts (nombre y descripción).

El backend es una API JSON en Node.js con NestJS, TypeORM y PostgreSQL. El frontend es una app React + Redux Toolkit con Vite. Todo vive en un monorepo:

```
.
├── backend/            API NestJS + scripts SQL de la base de datos
├── bruno/              Colección de Bruno para probar la API
├── frontend/           App React + Redux
├── scripts/            Code review con IA usado por el hook de pre-commit
├── docker-compose.yml  PostgreSQL y la API
└── package.json        Scripts para todo el proyecto
```

## Demo en línea

El proyecto va a estar publicado por un par de semanas en https://tcit-challenge.strife.cl.

Lo alojo en una máquina virtual de GCP asociada a mi dominio personal, strife.cl. Ahí también tengo un CV virtual interactivo con una API funcional, y la uso para proyectos personales, pruebas de concepto y para probar cosas de cloud y de programación en general. Es mi sandbox, funcional y práctico.

## Requisitos

- Node.js 22.22.1 o superior (es la versión mínima de las herramientas del hook de commit)
- Docker con Docker Compose

## Entorno de desarrollo

Se desarrolló y probó en un MacBook Pro M4 Pro (macOS, Docker con Colima). Por tiempo y recursos no pude probarlo en otro equipo, otro sistema operativo ni otro entorno, así que confío en que Docker haga su trabajo y cruzo los dedos para que todo funcione igual. Sé que esto cae en el clásico "en mi computador funciona", pero se hizo lo que se pudo.

## Plan de desarrollo

Me apoyé en Claude Opus 5.5 para trazar el plan de desarrollo: dividir el desafío en fases pequeñas, cada una dejando algo funcionando y probado antes de pasar a la siguiente. Primero los datos y la API, después la interfaz y el despliegue, y los extras al final para no poner en riesgo lo que pide el enunciado.

En la práctica fui ajustando el orden según lo que iba haciendo falta. Por ejemplo, el logger llegó antes que el módulo de posts, Docker quedó después de los tests, y agregué una fase de reorganización por feature que no estaba prevista. El orden real se puede ver en el historial de commits.

### Backend

- [x] Herramientas y repositorio: entorno (Node, Docker) y repo Git.
- [x] Monorepo y base de datos: estructura raíz, PostgreSQL en Docker con datos iniciales, y calidad automática en cada commit (lint, formato y code review).
- [x] Boilerplate de NestJS: API base conectada a la base de datos.
- [x] Módulo de posts: listar, crear y eliminar posts, con validación.
- [x] API en Docker: el backend corre en un contenedor junto a la base de datos.
- [x] Logger: registro de cada request.
- [x] Unit tests del backend: servicio, controlador y logger.
- [x] *(no prevista)* Organización por feature: estructura de carpetas idiomática de NestJS.
- [x] *(no prevista)* Colección de Bruno: los llamados a la API, con tests, versionados en el repo.

### Frontend

- [x] Boilerplate del frontend: React + Vite + TypeScript.
- [x] Estado con Redux: store de posts y cliente de la API (la lista se pide una sola vez).
- [x] Componentes: formulario, filtro local y lista, conectados a la API.
- [x] Frontend en Docker: todo el stack levanta con un comando.
- [x] Unit tests del frontend.

### Extra

- [ ] Ejemplo de JWT: autenticación de muestra, sin cambiar lo que pide el enunciado.

## Cómo se desarrolló

Escribí el código a mano en VS Code, con las sugerencias inline de GitHub Copilot, siguiendo el plan de fases. Para Docker revisé la documentación oficial y fui adaptando la configuración según lo que necesitaba.

Los errores los resolví en un ida y vuelta con Claude: me ayudaba a entender la causa y a decidir la solución. Todo lo revisé con calma antes de cada commit, y además pasó por el lint y el code review del hook.

Claude también creó la configuración del hook de pre-commit: Husky, lint-staged y el script de code review (`scripts/ai-review.mjs`). Opus 5.5 también me ayudó a darle formato a este README.

## Puesta en marcha

```bash
npm install          # herramientas de la raíz y hooks de Git
npm run setup        # instala el backend y crea backend/.env desde backend/.env.example
npm run db:up        # levanta PostgreSQL con la tabla y los datos de ejemplo
npm run dev:api      # API en modo watch en http://127.0.0.1:3001/api
```

O todo en Docker (base de datos + API + frontend):

```bash
npm run docker:up    # construye las imágenes y levanta los tres servicios; la app queda en http://localhost:8080
npm run docker:down  # los detiene
```

> En macOS con Colima usa `127.0.0.1` en lugar de `localhost`: Colima no expone los puertos por IPv6.

### Variables de entorno

Viven en `backend/.env` (no se sube al repo). `backend/.env.example` es la plantilla:

| Variable | Uso |
|---|---|
| `PORT` | Puerto de la API (3001) |
| `DB_HOST`, `DB_PORT` | Dónde está PostgreSQL (`localhost:5432` en local) |
| `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Credenciales y nombre de la base |

`docker-compose.yml` no tiene credenciales escritas: las toma del mismo `backend/.env` (los scripts de npm le pasan `--env-file backend/.env`). Dentro de Docker la API usa `DB_HOST=db`, el nombre del servicio de PostgreSQL.

## API

Todas las rutas tienen el prefijo `/api` y trabajan con JSON en camelCase.

| Método | Ruta | Respuesta |
|---|---|---|
| `GET` | `/api/posts` | `200` con todos los posts, ordenados por `id` |
| `POST` | `/api/posts` | `201` con el post creado |
| `DELETE` | `/api/posts/:id` | `200` con el post eliminado, o `404` si no existe |

Un post:

```json
{ "id": 1, "name": "Post 1", "description": "First post.", "createdAt": "2026-12-11T20:56:01.850Z" }
```

Para probar los endpoints usé [Bruno](https://www.usebruno.com/). Era la primera vez que lo usaba, yo venía de Postman, y este desafío fue una buena instancia para probarlo, porque Postman empezó a dejar funciones detrás de planes pagados. La colección está en `bruno/`: en Bruno, abre esa carpeta y elige el entorno `local`. Trae cinco requests en orden (listar, crear, crear sin nombre, eliminar el post recién creado y volver a eliminarlo, que ya no existe), cada uno con su test. Con la API corriendo, se pueden ejecutar todos con "Run" sobre la colección, o desde la terminal:

```bash
cd bruno && npx @usebruno/cli run --env local
```

Los mismos llamados con curl:

```bash
curl 127.0.0.1:3001/api/posts

curl -X POST 127.0.0.1:3001/api/posts \
  -H 'Content-Type: application/json' \
  -d '{"name":"Nuevo post","description":"Hola"}'

curl -X DELETE 127.0.0.1:3001/api/posts/1
```

### Validación

El body de `POST` se valida con un DTO (`class-validator`) y un `ValidationPipe` global:

- `name`: obligatorio, texto, máximo 255 caracteres.
- `description`: opcional; si no viene se guarda como `''`.
- Los campos que no están en el DTO se descartan (`whitelist: true`).

Si algo no cumple, la API responde `400` con el detalle, por ejemplo `"name should not be empty"`. El `id` de `DELETE` se valida con `ParseIntPipe` (`400` si no es un número).

### Logs

El enunciado no lo pide, pero lo agregué para tener más trazabilidad. En otro contexto lo habría incorporado desde el inicio. Un middleware registra cada request con método, URL, status y duración, como `LOG` (2xx y 3xx), `WARN` (4xx) o `ERROR` (5xx):

```
[HTTP] GET /api/posts 200 - 4ms
[HTTP] DELETE /api/posts/99 404 - 2ms
```

## Estructura del backend

Organizado por feature, siguiendo la convención de NestJS:

```
backend/
├── db/init/                       Esquema y datos de ejemplo (corren al crear el volumen)
├── Dockerfile
└── src/
    ├── main.ts                    Prefijo /api, CORS y ValidationPipe
    ├── app.module.ts              Configuración, TypeORM y registro del logger
    ├── common/middleware/         Logger HTTP
    └── posts/
        ├── dto/                   CreatePostDto (reglas de validación)
        ├── entities/              Entidad Post (tabla posts)
        ├── posts.controller.ts    Rutas HTTP: solo delega al servicio
        ├── posts.service.ts       Lógica y acceso a datos
        └── posts.module.ts
```

La tabla la crea `backend/db/init/01_schema.sql` (TypeORM corre con `synchronize: false`). Para recrear la base desde cero: `npm run db:reset`.

## Estructura del frontend

También organizado por feature, con la convención de Redux Toolkit:

```
frontend/src/
├── main.tsx                       Monta la app con el Provider de Redux
├── App.tsx                        Pide la lista al cargar y arma la página: filtro, lista y formulario
├── index.css                      Estilos mínimos de layout
├── app/store.ts                   Store de Redux y hooks tipados
├── api/client.ts                  fetch a /api y manejo de errores
└── features/posts/
    ├── types.ts                   Post y NewPost
    ├── postsApi.ts                Llamadas a los endpoints de posts
    ├── postsSlice.ts              Estado, thunks y reducers de posts
    └── components/                PostFilter, PostList y PostForm
```

## Tests

El enunciado no los pide, pero me di el lujo de agregarlos como apoyo. No seguí TDD: los escribí después del código. En otro contexto los habría hecho desde las primeras fases.

Era la primera vez que usaba Vitest. En trabajos anteriores usaba Jest, pero me encontré con un problema de compatibilidad: NestJS 12 solo se publica en el formato moderno de módulos (ESM), y Jest no puede cargarlo sin configuración experimental. Vitest sí lo soporta de fábrica, así que me cambié y funcionó sin problemas.

**Backend:** unit tests con Vitest para el servicio, el controlador y el logger. Las dependencias se reemplazan con fakes, así que no necesitan base de datos.

**Frontend:** Vitest con Testing Library para el slice de posts, las llamadas a la API y la app completa. Cubren, entre otras cosas, que la lista se pida una sola vez (incluso con `StrictMode`) y que el filtro con "Buscar" no llame a la API. `fetch` y `postsApi` se simulan, así que no necesitan el backend corriendo.

```bash
npm --prefix backend test    # solo backend
npm --prefix frontend test   # solo frontend
npm test                     # todo junto
```

## Calidad de código en cada commit

Husky ejecuta un hook de `pre-commit` con dos pasos, en orden:

1. lint-staged: Prettier formatea y ESLint revisa los archivos en stage. Si queda un error de ESLint, el commit se cancela.
2. Code review con IA: `scripts/ai-review.mjs` envía el diff en stage a Claude (CLI de Claude Code, `claude -p`) y recibe problemas clasificados como *blocker* o *suggestion*. Con algún blocker el commit se cancela y se muestra el motivo; si no, pasa y se muestran las sugerencias. La revisión no se guarda en ningún archivo.

Gracias a este hook, varios errores se detectaron antes de hacer commit, así que casi no hicieron falta rollbacks (ver [Problemas encontrados](#problemas-encontrados)).

Para revisar todo el proyecto a mano: `npm run lint` y `npm run format`. Para saltarse el hook en un caso puntual: `git commit --no-verify`.

## Decisiones técnicas

- NestJS: separa rutas (controller), lógica (service) y validación (DTO + pipe) sin armar esa estructura a mano.
- SQL de inicialización con `synchronize: false`: el esquema es explícito y versionado, y TypeORM no modifica tablas por su cuenta.
- `DELETE` devuelve el post eliminado: se busca primero (para responder `404` si no existe) y se borra con `delete(id)`, así la respuesta conserva el `id`.
- Prefijo `/api`: permite servir la API y el frontend detrás del mismo proxy.
- Credenciales en un solo lugar: `backend/.env` alimenta tanto la API en local como Docker Compose.
- Healthcheck de PostgreSQL: en Docker la API espera a que la base acepte conexiones antes de arrancar.

## Problemas encontrados

Varios de estos los detectó el hook de pre-commit antes de llegar al repositorio.

| Síntoma | Causa | Solución |
|---|---|---|
| Nest no arrancaba: *can't resolve dependencies of the PostsService* | `Post` se importó desde `@nestjs/common` (el decorador de rutas) en vez de la entidad | Importar `Post` desde `./entities/post.entity` |
| `DELETE` devolvía el post sin `id` | `repository.remove(entidad)` deja el `id` del objeto en `undefined` | Borrar con `repository.delete(id)` y devolver el post leído antes |
| Test del logger que fallaba a veces | Esperaba exactamente `0ms`, pero la duración es tiempo real | Comparar con una expresión regular (`\d+ms`) y restaurar los spies en `afterEach` |
| `process` dependía de tipos cargados de rebote | En TypeScript 6 la opción `types` es `[]` por defecto | Declarar `"types": ["node"]` en `tsconfig.json` |
| Los scripts no encontraban el compose | `docker-compose.yml` estaba dentro de `backend/` | Moverlo a la raíz, donde corren los scripts |
| Tests del controlador con errores *is not a function* | El spec instanciaba el servicio en vez del controlador y usaba `mockRejectedValue` | Probar `PostsController` con un servicio falso que usa `mockResolvedValue` |

## Versiones

Cada avance sube la versión en `package.json` siguiendo [Semantic Versioning](https://semver.org/) y queda registrado en [CHANGELOG.md](CHANGELOG.md), con el formato estándar de [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Hay tres versiones: la del backend, en `backend/package.json`, llegó a `1.0.0` al quedar completo y en Docker; la del frontend, en `frontend/package.json`, y la del proyecto, en el `package.json` de la raíz, llegaron a `1.0.0` cuando todo el stack quedó en Docker.
