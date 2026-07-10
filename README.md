# AI Do It

Plataforma de servicios freelance (estilo Fiverr) desarrollada como Trabajo Práctico Individual de Desarrollo con IA — UTN, 1C 2026.

Los freelancers publican **Gigs** con distintos paquetes de precio/alcance/entrega, los clientes los descubren por búsqueda o categoría, contratan un paquete, hacen seguimiento del pedido con chat incluido, y lo califican al finalizar.

## Stack

- **Backend**: Node.js + Express, persistencia 100% en memoria (sin base de datos — los datos se reinician al reiniciar el servidor).
- **Frontend**: React Native con Expo, pensado para correr en un emulador de Android Studio o en un dispositivo físico con Expo Go.
- Sin librerías ni servicios pagos.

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

Cualquier usuario puede tanto publicar Gigs como contratar servicios (no hay roles separados que restrinjan funcionalidad).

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
npm run android          # o directamente contra un emulador/dispositivo Android
```

Requiere el backend corriendo en paralelo (`npm start` en `backend/`). La URL del backend se autodetecta según dónde esté corriendo Expo (emulador, dispositivo físico en la misma red, etc.) — ver `frontend/src/api/client.js` si hace falta ajustarla manualmente.

Para correr un emulador de Android hace falta tener instalado Android Studio con un AVD configurado (Device Manager → crear dispositivo) y Hyper-V / Windows Hypervisor Platform habilitados en Windows.

### Pantallas principales

- Login / registro.
- Explorar Gigs (búsqueda, categorías, orden).
- Detalle de Gig (paquetes, reseñas, contratar).
- Mis pedidos / detalle de pedido (estado, chat, entregar, cancelar, calificar).
- Mis Gigs (crear, editar, eliminar, ver pedidos por Gig).
- Perfil (editar nombre, cambiar entre cuentas ya logueadas en el dispositivo, cerrar sesión).

## Notas de desarrollo

Este proyecto se construyó con asistencia intensiva de IA (Claude Code), siguiendo una arquitectura en capas simple y priorizando cobertura completa de los casos de uso pedidos por la consigna sobre la complejidad técnica. El detalle de la consigna original está en el docx incluido en la raíz del repo.
