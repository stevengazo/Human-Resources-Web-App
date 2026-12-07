# 8. Desarrollo local

## 8.1 Requisitos

- **Node 20+** y npm
- La API corriendo (ver `Human-Resources-API/docs/10-desarrollo-local.md`) o el
  stack completo con Docker Compose

## 8.2 Puesta en marcha

```bash
npm install            # node_modules no está versionado
cp .env.example .env   # ajustar VITE_API_URL
npm run dev            # http://localhost:5173
```

`VITE_API_URL` debe apuntar a la API **con `/api` al final**:

| Cómo corre la API | `VITE_API_URL` |
|-------------------|----------------|
| `dotnet run` (perfil http) | `http://localhost:5181/api` |
| Docker Compose (`rhapi` publicado en 5000) | `http://localhost:5000/api` |

El origen `http://localhost:5173` ya está autorizado en el CORS de la API. Si usas
otro puerto, agrégalo en `Cors:AllowedOrigins`.

## 8.3 Scripts

| Script | Qué hace |
|--------|----------|
| `npm run dev` | Servidor de desarrollo de Vite |
| `npm run build` | Build de producción en `dist/`. Úsalo para validar que compila |
| `npm run preview` | Sirve `dist/` localmente |
| `npm run lint` | ESLint. ⚠️ Arrastra errores previos (falta `eslint-plugin-react`, variables sin usar, `set-state-in-effect`) |
| `npm run format` | Prettier |

## 8.4 Convenciones

| Tema | Convención |
|------|------------|
| Idioma | Interfaz, comentarios y nombres de utilidades en español; nombres de componentes en inglés |
| Estilos | Solo tokens del sistema de diseño (ver [Sistema de diseño](06-sistema-de-diseno.md)) |
| Componentes | Atomic Design. Reutiliza primitivos antes de crear uno nuevo |
| Datos | Un archivo por recurso en `src/api/`, con método nombrado por acción |
| Errores | `mensajeDeError` + `toast.error` |
| Confirmaciones | `useConfirm`, nunca `window.confirm` / `window.prompt` |
| Contenido | Textos largos, catálogos y ayuda en `src/data/` |
| Dinero | `formatMoney` |

## 8.5 Checklist para una pantalla nueva

1. Cliente en `src/api/<recurso>Api.js`.
2. Página en `src/pages/` con `PageTitle` + `HelpButton`.
3. Organismos en `src/Components/organisms/` usando primitivos y tokens.
4. Ruta en `AppRouter.jsx` bajo el layout correcto (`ManagerLayout` si es de
   gestión).
5. Entrada en `ManagerSideBar.jsx` o `NavBar.jsx`.
6. Ayuda en `src/data/help.js`.
7. `npm run build` sin errores.
8. Actualizar [Módulos y rutas](04-modulos-y-rutas.md).

## 8.6 Pruebas

No hay pruebas automatizadas (`src/test/` solo tiene un experimento de animación).
La hoja de ruta propone Vitest + React Testing Library y Playwright para los flujos
de login, alta de empleado y generación de planilla.
