# FitCoach — Esquema de Google Sheets

Un único Spreadsheet con las siguientes hojas (pestañas):

| Hoja | Columnas | Descripción |
|------|----------|-------------|
| `usuarios` | id, name, email, password_hash, role, phone, trainer_id, is_active, created_at | Todos los usuarios (entrenadores y clientes) |
| `sesiones` | token, user_id, expires_at, created_at | Tokens de sesión activos |
| `semanas` | id, client_id, week_number, start_date, end_date, status, notes | Semanas de entrenamiento |
| `dias` | id, week_id, day_number, day_name, muscle_group, is_rest_day | Días dentro de cada semana |
| `ejercicios` | id, day_id, name, sets, reps, weight, rest_seconds, notes, order | Ejercicios de cada día |
| `logs` | id, exercise_id, client_id, date, weight_used, reps_completed, sets_completed, completed, client_note, perceived_effort | Registros del cliente al completar ejercicios |
| `reservas` | id, client_id, trainer_id, date, time, duration, type, status, notes | Reservas y citas |
| `resultados` | id, client_id, date, metric, metric_label, value, unit, notes, measured_by | Medidas y progreso físico |

## Notas

- La primera fila de cada hoja son los **headers** (nombres de columna exactos como aparecen aquí).
- `is_active` y `is_rest_day` se almacenan como `TRUE`/`FALSE`.
- `status` en semanas: `draft` | `active` | `completed`
- `status` en reservas: `pending` | `confirmed` | `cancelled` | `completed`
- `type` en reservas: `presencial` | `online` | `seguimiento`
- `metric` en resultados: `weight` | `bodyfat` | `muscle_mass` | `chest` | `waist` | `hip` | `thigh` | `arm` | `custom`
- `measured_by` en resultados: `client` | `trainer`
- `role` en usuarios: `trainer` | `client`

## Cómo crear el Spreadsheet

1. Ir a [sheets.new](https://sheets.new) en Google Drive.
2. Crear cada pestaña con el nombre exacto indicado.
3. Añadir los headers en la fila 1 de cada pestaña.
4. Copiar el ID del spreadsheet desde la URL: `https://docs.google.com/spreadsheets/d/**ID**/edit`
5. Pegar el ID en `SPREADSHEET_ID` de `google-apps-script/Code.gs`.
