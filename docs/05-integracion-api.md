# 5. Integración con la API

La referencia completa de endpoints está en
`Human-Resources-API/docs/07-contratos-api.md` y en Swagger (`/swagger`). Aquí se
explica cómo el front la consume.

## 5.1 Cliente HTTP (`src/api/apiClient.js`)

Singleton de Axios:

```js
axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,           // la sesión viaja en cookie httpOnly
  headers: { 'Content-Type': 'application/json' },
});
```

- **Sin header `Authorization`:** el navegador adjunta la cookie `access_token`.
- **Renovación automática:** ante un 401 (que no sea de `/Authentication/*` ni un
  reintento) llama una sola vez a `POST /Authentication/refresh`, aunque varias
  peticiones fallen a la vez, y repite la original. Si el refresh falla, ejecuta
  `onSessionExpired` (lo registra `AppContext`) y la app vuelve a `/login`.
- Métodos `get`, `post`, `put`, `delete` que devuelven **la respuesta completa de
  Axios**.

## 5.2 Clientes por módulo

Hay un archivo por recurso en `src/api/` (más de 40). Ejemplos:

| Archivo | Recurso |
|---------|---------|
| `authApi.js` | Login, selección de empresa, refresh, Google, contraseñas |
| `employeesApi.js` | `/Employee` |
| `payrollApi.js`, `Employee_PayrollApi.js` | Planilla y sus filas |
| `loansApi.js`, `paymentsApi.js` | Préstamos y abonos |
| `psychometricTestsApi.js`, `psychometricAssignmentsApi.js` | Psicometría |
| `messagingApi.js` | Mensajería |
| `automationsApi.js`, `webhooksApi.js`, `mcpApi.js`, `emailSettingsApi.js` | Integraciones |
| `auditApi.js`, `invitationsApi.js`, `userPreferencesApi.js`, `FileApi.js` | Soporte |
| `iaClient.js` | **No** es la API propia: llama al proveedor de IA |

### Convención de retorno

⚠️ No es uniforme. Algunos métodos devuelven la respuesta de Axios (hay que leer
`.data`) y otros devuelven ya `.data`, y unos pocos devuelven `[]` en error.
Antes de usar un método, revisa qué devuelve. La convención objetivo es **siempre
`.data`** y lanzar el error para que la página decida (ver hoja de ruta §4.1).

## 5.3 Sesión de punta a punta

```
LoginPage ── authApi.login ──▶ { requiresCompanySelection, companies }
   │                               AppContext.beginCompanySelection(companies)
   ▼
SelectCompanyPage ── authApi.selectCompany(id) ──▶ { user, company, companies }
   │                               AppContext.aplicarSesion(data)
   ▼
App montada de nuevo (recarga) ── authApi.refresh ──▶ misma forma ──▶ aplicarSesion
```

## 5.4 Manejo de errores

- La API devuelve **409** con un string en español para choques de índice único o
  FK, y para conflictos de estado (planilla aprobada, préstamo no pendiente).
- `src/utils/apiError.js` → `mensajeDeError(error, respaldo)` extrae ese texto. Úsalo
  en los `catch` y muéstralo con `toast.error`.

## 5.5 Archivos

- Subida: `FileApi.upload` (multipart) con `tableName`, `referenceId` y
  `category`.
- URL: `src/utils/fileUrl.js` resuelve la ruta. En producción `/files/...` pasa por
  el proxy de Nginx; en `npm run dev` se usa el origen de `VITE_API_URL`. Con Azure
  Blob la API devuelve una URL firmada lista para usar.
- Convenciones de `tableName`: foto de perfil, documentos del expediente
  (categorías en `data/documentos.js`) y `ProfileBackground` para la portada.

## 5.6 Nombres de campos

La API responde en **camelCase**. Los nombres heredados conservan su ortografía
(`departamentId`, `comissions`, `objetiveId`) porque cambiarlos rompería rutas
públicas. Desde la migración `NamingCleanup` las banderas son `deleted`,
`isActive`, `isApproved`, `isDraft`, y la jornada es `journey`.

## 5.7 Desajustes conocidos con la API

| Front | Situación |
|-------|-----------|
| `employeesApi.searchEmployees` apunta a `GET /Employee/search` | La API no expone ese endpoint. Hoy nadie llama a ese método; el buscador global trae la lista y filtra en cliente |
| Formulario de contacto | No hay endpoint de prospectos |
| Roles `HR` y `Manager` | La API no restringe por rol salvo invitaciones; el front solo separa `Admin` |
