He usado Copilot con el modelo Sonnet 4.0


## 🔹 Prompt 1: Crear la ruta y página base
Estoy ampliando mi aplicación React. Ya tengo una página `/positions` que lista posiciones.  
Necesito una nueva página `/positions/:id` que muestre el detalle de una posición.

Crea la estructura inicial de la página `PositionDetail.jsx` dentro de `frontend/pages`, añade la ruta en el router, y muestra de momento solo un título estático como `Detalle de posición`.  
No añadas lógica aún, solo la estructura y navegación.

---

## 🔹 Prompt 2: Cargar información de la posición y fases
En la página `PositionDetail.jsx`, necesito consumir el endpoint `GET /positions/:id/interviewFlow`.
- Extrae el `id` de la URL con React Router.
- Haz la llamada a la API.
- Muestra en la parte superior el `positionName` y un botón/flecha a la izquierda que permita volver a `/positions`.
- Renderiza las fases (`interviewSteps`) como columnas con su nombre, aunque aún no pongas candidatos dentro.

---

## 🔹 Prompt 3: Mostrar los candidatos en sus fases
Ahora en la misma página `PositionDetail.jsx`, usa también el endpoint `GET /positions/:id/candidates`.
- Para cada candidato, muestra una tarjeta dentro de la columna de la fase correspondiente.
- Cada tarjeta debe mostrar: `fullName` y `averageScore`.
- Respeta el orden de las fases (según `orderIndex`).

---

## 🔹 Prompt 4: Implementar drag & drop
En `PositionDetail.jsx`, implementa funcionalidad drag-and-drop para que pueda mover candidatos entre fases.
- Usa una librería como `react-beautiful-dnd` o `dnd-kit`.
- Al soltar una tarjeta en otra columna, actualiza la API con `PUT /candidates/:id/stage`, enviando el nuevo `interview_step_id`.
- Después de actualizar, refresca el estado local de candidatos para reflejar el cambio.

---

## 🔹 Prompt 5: Mejorar diseño y responsive
Mejora el diseño de `PositionDetail.jsx`:
- Título en la parte superior con la flecha de volver.
- Columnas con estilo tipo kanban (scroll horizontal en desktop, en móvil que se muestren en vertical ocupando todo el ancho).
- Tarjetas con sombra, bordes redondeados y que muestren claramente el nombre y puntuación.
- Asegúrate de que la UI se adapta bien en móvil.  
