# AI Do It

Plataforma de servicios freelance (estilo Fiverr) desarrollada como Trabajo Práctico Individual de Desarrollo con IA — UTN, 1C 2026.

Los freelancers publican **Gigs** con distintos paquetes de precio/alcance/entrega, los clientes los descubren por búsqueda o categoría, contratan un paquete, hacen seguimiento del pedido con chat incluido, y lo califican al finalizar.

IA utilizada: Claude Code

## Stack

- **Backend**: Node.js + Express con persistencia en memoria.
- **Frontend**: React Native con Expo, pensado para correr en un emulador de Android Studio o en un dispositivo físico con Expo Go.

## Estructura del repo

```
backend/     API REST en Express (models -> repositories -> services -> controllers -> routes)
frontend/    App de React Native (Expo)
```

## Backend

```bash
cd backend
npm install
npm start        # levanta el servidor en http://localhost:3000
npm test         # corre la suite de Jest
```

Al arrancar, el servidor carga datos de ejemplo (`src/seed/seedData.js`): ~23 Gigs repartidos en 7 categorías, con fotos, precios y calificaciones variadas para poder probar la búsqueda/filtros/orden desde el primer momento.

**Cuentas de prueba** (contraseña `password123` para todas):
- `ana@example.com` — dueña de varios Gigs, útil para probar "Mis Gigs".
- `carlos@example.com` — cuenta de cliente.

Cualquier usuario puede tanto publicar Gigs como contratar servicios.

### Funcionalidad cubierta

- Registro / login con sesión por token.
- Publicar, editar y eliminar Gigs (con foto de portada opcional) y sus paquetes.
- Buscar Gigs por texto, filtrar por categoría, ordenar por precio/puntaje/fecha.
- Contratar un paquete de un Gig con requerimientos propios.
- Ver pedidos propios (cliente) o por Gig (freelancer), con estado y días restantes de entrega.
- Marcar un pedido como entregado / cancelarlo (bloqueado una vez entregado).
- Chat dentro de cada pedido.
- Calificar y comentar un pedido entregado; los comentarios quedan visibles en el Gig.

## Frontend

```bash
cd frontend
npm install
npx expo start           # abre el menú de Expo
npm run android          # directamente en un emulador Android
```

### Pantallas principales

- Login / registro.
- Explorar Gigs (búsqueda, categorías, orden).
- Detalle de Gig (paquetes, reseñas, contratar).
- Mis pedidos / detalle de pedido (estado, chat, entregar, cancelar, calificar).
- Mis Gigs (crear, editar, eliminar, ver pedidos por Gig).
- Perfil (editar nombre, cambiar entre cuentas ya logueadas en el dispositivo, cerrar sesión).
