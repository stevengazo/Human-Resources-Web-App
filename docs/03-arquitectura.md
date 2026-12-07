# 3. Arquitectura

## 3.1 Vista general

SPA de React servida como archivos estáticos. No hay renderizado en servidor:
Nginx entrega `index.html` y hace de proxy hacia la API.

```
Navegador
 └─ main.jsx
     └─ <HelmetProvider> <AppProvider> <App>
          ├─ <PreferencesLoader/>        aplica tema, modo y acento del usuario
          ├─ <Toaster/>                  react-hot-toast
          └─ <AppRouter/>
               ├─ PublicLayout   →  /, /caracteristicas, /como-funciona, /precios, /contacto
               ├─ (sin layout)   →  /login, /register, /select-company, /invite/:token, /ui
               ├─ MainLayout     →  /my-*, /messages              (portal del empleado)
               └─ ManagerLayout  →  /manager/*, /settings, /payroll/new/:id   (exige rol Admin)
```

## 3.2 Capas

```
src/
├── pages/            Una página por ruta. Orquesta datos y compone organismos.
├── layouts/          PublicLayout, MainLayout (NavBar), ManagerLayout (ManagerSideBar)
├── Components/       Atomic Design
│   ├── *.jsx         Primitivos: botones, inputs, Card, Badge, OffCanvas, PageTitle…
│   ├── atoms/        fieldClasses.js, piezas mínimas
│   ├── molecules/    Badges de estado, Tabs, HelpButton, CompanySwitcher, LikertScale…
│   ├── organisms/    ~105 componentes: tablas, formularios Add/Edit/View, paneles
│   │   ├── messaging/, psychometrics/, automations/, marketing/ …
│   └── templates/    Layouts de sección (objetivos, preguntas)
├── hooks/            Lógica reutilizable con estado (planilla, notificaciones, preferencias…)
├── api/              Un cliente por módulo sobre el singleton apiClient.js
├── context/          AppContext: sesión, roles, empresa
├── data/             Contenido declarativo: ayuda, marketing, reportes, roles, temas, IA, webhooks
├── utils/            Funciones puras: dinero, estados, CSV, URLs de archivos, errores
└── router/           AppRouter.jsx
```

**Regla de dependencias:** `pages → organisms → molecules → primitivos`. Los
componentes no importan páginas. La lógica con estado que se repite va a `hooks/`
y el contenido editable a `data/`.

## 3.3 Sesión y autenticación

`AppContext` es la única fuente de verdad de la sesión:

| Estado | Contenido |
|--------|-----------|
| `user` | `{ id, userName, email, roles }` |
| `roles` | Roles en la empresa activa (`Employee` siempre incluido) |
| `company` / `companies` | Empresa activa y todas a las que pertenece |
| `pendingCompanies` | Lista recibida tras el login, antes de elegir |
| `isAuthenticated`, `authLoading` | Banderas para las guardas |

- **Al cargar la app** se llama `POST /Authentication/refresh`: si la cookie
  `refresh_token` sigue vigente, se reconstruye la sesión sin pedir login.
- **Nada sensible en `localStorage`.** El JWT vive en una cookie httpOnly que
  JavaScript no puede leer.
- `apiClient.onSessionExpired` limpia la sesión cuando un refresh falla.
- Guardas: `ManagerLayout` redirige a `/login` sin sesión y a `/unauthorized` sin
  rol `Admin`. `MainLayout` **no** tiene guarda (deuda conocida).

## 3.4 Datos del servidor

- No hay librería de caché (React Query). Cada página carga con `useEffect` y
  guarda en estado local; los hooks como `useEmployeeView` o `usePayrollData`
  agrupan cargas relacionadas.
- **Stores compartidos mínimos** con `useSyncExternalStore` cuando varias partes
  necesitan el mismo dato sin repetir peticiones: `useUnreadMessages` (un solo
  sondeo de no leídos) y `useUserPreferences` (con caché anti-parpadeo en
  `localStorage`).
- **Sondeo** en vez de tiempo real: bandeja de mensajes cada 12 s, hilo cada 5 s
  (con la pestaña visible), contador global cada 20 s.

## 3.5 Patrones de UI transversales

| Patrón | Pieza | Uso |
|--------|-------|-----|
| Drawer lateral | `OffCanvas`, `OffCanvasLarge`, `useOffCanvas` | Formularios de alta y edición sin salir de la página |
| Confirmación | `useConfirm` + `ConfirmDialog` | Sustituye `window.confirm/prompt`; admite motivo obligatorio y tono destructivo |
| Ayuda contextual | `HelpButton area="…"` + `HelpDrawer` + `data/help.js` | Una entrada por área |
| Estados | `PayrollStatusBadge`, `ActionStatusBadge`, `ReviewStatusBadge`, `PsychometricStatusBadge` + `utils/*Status.js` | Mismas etiquetas y colores en todo el sistema |
| Errores | `utils/apiError.js` (`mensajeDeError`) | Muestra el mensaje en español que devuelve la API (409) |
| Notificaciones | `react-hot-toast`, `NotificationsPanel`, `useNotifications` | |
| SEO | `Seo.jsx` + `react-helmet-async` | Sitio público |

## 3.6 Asistencia con IA

`src/api/iaClient.js` llama al proveedor elegido en Ajustes (Anthropic, OpenAI o
Azure OpenAI) con los prompts de `src/data/promptsIa.js`. La configuración y la
clave se guardan en `localStorage` (`rh:ia-config`, `rh:ia-clave`).

⚠️ La llamada sale **desde el navegador**, así que la clave viaja en el cliente.
Es aceptable para pruebas o un despliegue interno. Para producción, apunta el
endpoint a un proxy propio: si el endpoint no es el del proveedor, el cliente no
manda ninguna clave.

## 3.7 Decisiones

| Decisión | Motivo |
|----------|--------|
| Cookie httpOnly + `withCredentials` | Mitiga robo de sesión por XSS |
| Un solo bundle para sitio público, portal y panel | Simplicidad de despliegue; el costo es un bundle grande (ver code-splitting en la hoja de ruta) |
| Contenido en `src/data/` | Editar textos, planes, reportes o ayuda sin tocar componentes |
| Tokens de diseño en CSS | La marca y el modo oscuro se propagan sin tocar cada componente |
| Sondeo en vez de WebSockets | La API no expone tiempo real; suficiente para el volumen esperado |
| React Flow para el organigrama | Zoom, arrastre y layout propio tipo árbol (`OrgChart.jsx`, tolera ciclos) |

## 3.8 Dependencias principales

| Área | Paquete |
|------|---------|
| UI | `react` 19, `react-dom` |
| Routing | `react-router-dom` 7 |
| HTTP | `axios` |
| Estilos | `tailwindcss` 4 + `@tailwindcss/vite` |
| Animación | `framer-motion` |
| Gráficos | `recharts` |
| Organigrama | `@xyflow/react` |
| Dashboard | `gridstack` |
| Iconos | `lucide-react` |
| Fechas | `date-fns`, `dayjs`, `react-datepicker` |
| PDF | `html2pdf.js` |
| SEO | `react-helmet-async` |
| Toasts | `react-hot-toast` |

`@react-native-community/datetimepicker` aparece en `dependencies` pero es un
paquete de React Native sin uso en la web; se puede quitar.
