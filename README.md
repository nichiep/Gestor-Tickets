# Gestor de tickets de soporte

API REST para registrar y seguir incidencias de soporte técnico, como lo haría una mesa de ayuda.
Hecha con **Node.js, Express y SQLite**.

## Qué hace
- Crea, lista, consulta, actualiza y borra tickets.
- Filtra por estado (`abierto`, `en_curso`, `resuelto`, `cerrado`) y prioridad (`baja`, `media`, `alta`).
- Muestra estadísticas: cantidad de tickets por estado.
- Valida los datos y devuelve códigos HTTP correctos (201, 400, 404).

## Requisitos
- Node.js 18 o superior

## Instalación y uso
```bash
npm install
npm start          # http://localhost:3000
npm test           # corre los tests automáticos
```
Variables opcionales: `PORT` (puerto) y `DB_FILE` (archivo SQLite, por defecto `tickets.db`).

## Endpoints
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/tickets?estado=abierto&prioridad=alta` | Lista tickets (filtros opcionales) |
| GET | `/tickets/estadisticas` | Cantidad de tickets por estado |
| GET | `/tickets/:id` | Ver un ticket |
| POST | `/tickets` | Crear (`titulo` y `solicitante` obligatorios) |
| PATCH | `/tickets/:id` | Cambiar `estado`, `prioridad` o `descripcion` |
| DELETE | `/tickets/:id` | Borrar |

## Ejemplos
```bash
# Crear un ticket
curl -X POST http://localhost:3000/tickets \
  -H "Content-Type: application/json" \
  -d '{"titulo":"La PC no enciende","solicitante":"Ana","prioridad":"alta"}'

# Marcarlo como resuelto
curl -X PATCH http://localhost:3000/tickets/1 \
  -H "Content-Type: application/json" \
  -d '{"estado":"resuelto"}'
```

## Estructura
```
src/db.js       conexión y tabla de SQLite
src/app.js      rutas de la API
src/server.js   arranque del servidor
test/           tests con el runner nativo de Node (node:test)
```

## Ideas para mejorar
- Autenticación (técnicos vs. solicitantes) y asignación de tickets a un técnico.
- Historial de cambios por ticket y comentarios.
- Una interfaz web para cargar y ver tickets.(Listo)

## Licencia
MIT
