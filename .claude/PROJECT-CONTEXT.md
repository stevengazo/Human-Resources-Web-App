# Contexto del proyecto (para retomar en otra máquina)

> Este archivo resume el estado del trabajo y las decisiones de diseño para que
> cualquier sesión futura de Claude Code continúe con contexto completo.
> Se carga automáticamente vía `CLAUDE.md` (raíz). Viaja con git.

## 1. Qué es

Frontend **React 19 + Vite 7 + Tailwind v4** de un sistema de RR.HH. que consume
una API **.NET** (`rhapi:8080`, proxy Nginx en `/api`). Ver `README.md` y
`docs/ESTRUCTURA-Y-MEJORAS.md` para detalle.

## 2. Puesta en marcha en una laptop nueva

```bash
npm install            # node_modules NO está versionado
cp .env.example .env   # ajustar VITE_API_URL si hace falta
npm run dev            # http://localhost:5173
npm run build          # validar compilación
```

- **Node 20+**. La API se levanta aparte con el `docker-compose` del README.
- `.env` está en `.gitignore`; usar `.env.example` como plantilla.

## 3. Sistema de diseño (Fluent 2) — REGLA CLAVE

Todo el sistema usa **tokens semánticos** definidos en `src/index.css` (`@theme`).
**Siempre usar tokens, nunca colores hardcodeados**, para que la marca y el modo
oscuro se propaguen solos.

- **Marca:** azul `#0F6CBD` → `bg-brand`, `text-brand`, `hover:bg-brand-hover`, rampa `brand-50..900`, tinte `brand-tint`.
- **Acento:** violeta `#7C3AED` → `accent` (+`accent-strong`, `accent-tint`). Se usa en degradados **azul→morado** (`bg-linear-to-r from-brand to-accent`) en sidebar, banners, navbar, footer y franja superior de modales.
- **Neutrales:** `canvas` (fondo página), `surface`/`surface-alt` (tarjetas), `stroke`/`stroke-soft` (bordes), `ink`/`ink-secondary`/`ink-muted` (texto).
- **Nav oscura:** token `nav` (se mantiene oscuro en ambos temas). El shell usa `bg-nav` (+ degradado a `violet-950`).
- **Radios:** 4px controles / 8px tarjetas. **Tipografía:** Segoe UI.
- **Modo claro/oscuro:** clase `.dark` en `<html>`; el bloque `.dark { … }` en `index.css` redefine los tokens neutros. Toggle: `src/Components/ThemeToggle.jsx` (persiste en `localStorage`; script anti-flash en `index.html`).
- Hay un agente reutilizable con todas estas reglas en `.claude/agents/ui-design.md`.
- Showcase de UI en la ruta `/ui`.

## 4. Trabajo ya realizado en esta línea de trabajo

- **Fundación Fluent**: tokens, primitivos reescritos (botones/inputs/Card/Badge/…), inputs vacíos implementados (`SelectInput`, `CheckBoxInput`, `RadioInput`), helper `atoms/fieldClasses.js`.
- **Barrido completo**: ~70 archivos migrados de colores hardcodeados a tokens; acentos no-marca unificados a `brand`.
- **Shell** (NavBar, ManagerSideBar, layouts, Header) unificado.
- **Modo claro/oscuro** en todo el sistema (tokens + toggle).
- **Acento violeta** (degradados azul→morado) en sidebar, navbar, layout de empleado, banners, modales; línea de acento violeta bajo la cabecera de **todas** las tablas (regla global `thead th` en `index.css`).
- **Drawers**: `OffCanvas`/`OffCanvasLarge` pasados a superficie clara Fluent y todos los formularios que se abren dentro convertidos de tema oscuro a claro (antes el texto quedaba invisible).
- **Tablas unificadas** al estándar: `thead` = `bg-surface-alt text-ink-secondary`, cuerpo `divide-stroke-soft`, filas `hover:bg-canvas`.
- **Buscador global** en el top bar de admin (`src/Components/organisms/TopbarSearch.jsx`): busca empleados y planillas, navega al detalle.
- **Páginas modernizadas**: `ActionsPage`, `EmployeesPage`, `MyProfilePage`/`EmployeeTableInfo`, dashboard `ManagerPage`.
- **Bug corregido**: `MyComissionsPage` no cargaba por contrato inconsistente de `comissionsApi.getComissionsByUser` (ahora siempre devuelve array).
- **Docs**: `README.md` reescrito + `docs/ESTRUCTURA-Y-MEJORAS.md`.
- **Sitio público (marketing)**: nuevo `PublicLayout` (navbar + footer) con las rutas
  `/`, `/caracteristicas`, `/como-funciona`, `/precios` y `/contacto`. Todo el copy,
  los módulos, los planes y las FAQ viven en `src/data/marketing.js` (un solo lugar
  para editarlos). Componentes en `Components/molecules/marketing/` y
  `Components/organisms/marketing/`. Sustituye a la antigua `pages/HomePage.jsx`.
  ⚠️ Los **precios son de referencia**. El formulario de contacto envía a
  `POST /api/Leads` (anónimo, `api/leadsApi.js`, payload en `utils/leadPayload.js`)
  con un campo trampa `website` que debe viajar vacío.

## 4.b Flujos de aprobación y organigrama (agosto 2026)

Se trabajó **en los dos repos**. En `Human-Resources-API` hay tres migraciones EF
nuevas: `PayrollLifecycle`, `ActionApprovalAndOrgChart` y `AbsenceAndLoanApproval`.

- **Planilla**: `Payroll` ganó `Status/CreatedBy/CreatedAt/ApprovedBy/ApprovedAt/PaidBy/PaidAt/VoidReason`.
  Ciclo **Borrador → Aprobada → Pagada** (+ Anulada con motivo), con endpoints
  `/api/Payrolls/{id}/approve|pay|reopen|void`. Aprobada = congelada: el
  `Employee_PayrollController` rechaza cambios en sus detalles con 409.
  El listado devuelve `status`, `employeeCount` y totales ya calculados.
  En el front, `usePayrollData` ahora **carga las filas guardadas**, permite
  **agregar y quitar empleados** y guarda por diferencias (crea / actualiza /
  borra) en vez de hacer siempre POST.
- **Acciones**: `Status` + `RejectedBy/RejectedAt/RejectionReason`;
  `ApprovedDate` dejó de tener setter privado. Endpoints `approve|reject|reopen`.
- **Ausencias**: mismos campos y endpoints que acciones.
- **Préstamos**: se usa `State` como estado (Pendiente → Aprobado → Pagado /
  Rechazado) + endpoints `approve|reject|settle|reopen`. El listado calcula
  `paidAmount`, `balance` y `monthlyFee`; `settle` exige que los abonos cubran el monto.
- **Organigrama**: `Departament` ganó `ParentDepartamentId` y `DisplayOrder`;
  endpoint `GET /api/Departaments/orgchart`. En el front, página
  `/manager/organigrama` con **React Flow** (`@xyflow/react`), layout tipo árbol
  calculado en `OrgChart.jsx` (tolera ciclos y padres inexistentes) y edición de
  dependencia y jefaturas.
- **Ayuda en pantalla**: contenido en `src/data/help.js`, panel `HelpDrawer` y
  botón `HelpButton` (`<HelpButton area="planilla" />`). El sidebar se reorganizó
  por áreas (Resumen / Personal / Compensación / Desempeño / Mi cuenta /
  Configuración) e incluye el Centro de ayuda.
- **Semilla determinista**: los roles de `AppDbContext` llevaban `ConcurrencyStamp`
  aleatorio, lo que hacía que EF viera siempre "pending model changes" y
  `Database.Migrate()` fallara al aplicar cualquier migración nueva. Ya está fijo.

## 4.c Saneamiento del esquema (agosto 2026)

Migración `SchemaIntegrityFixes` en `Human-Resources-API`. Se corrigió lo siguiente:

- **Columnas de usuario duplicadas.** `Certification`, `Reminder` y `User_Objetive`
  tenían `UserId` (la que usa el código, *sin* FK) y `AppUserId` (FK en sombra que
  nadie escribía). La causa: la navegación se llamaba `AppUser` y EF no la
  emparejaba con `UserId`. Se renombró a `User`, se borró `AppUserId` y ahora
  `UserId` sí tiene integridad referencial.
  ⚠️ Al agregar una navegación a `AppUser`, **nómbrala `User`** o pon
  `[ForeignKey(nameof(UserId))]`, o se repetirá el problema.
- **Relación fantasma** `User_Objetive.QuestionId → Question`, creada por una
  colección `User_Objetive` sobrante en `Question`. Eliminada.
- **`chief_By_Departament` sin FKs.** Ahora tiene FK a `Departament` (cascada) y a
  `AspNetUsers`, más índice único `(DepartamentId, UserId)`.
- **Índices únicos** (el esquema no tenía ninguno): `Employee_Payroll(PayrollId,UserId)`,
  `chief_By_Departament(DepartamentId,UserId)`, `User_Question(UserId,QuestionId)`,
  `User_Objetive(UserId,ObjetiveId)`, y los nombres de `Departament`, `ActionType`
  y `ExtraType`. Van **filtrados**: SQL Server trata los NULL como iguales en un
  índice único, y donde hay borrado lógico la regla solo aplica a lo vigente.
- **Errores de restricción legibles.** `Middleware/DbConstraintExceptionMiddleware.cs`
  traduce las SqlException 2601/2627 (único) y 547 (FK) a **409 con un mensaje en
  español** listo para mostrar. Antes salía un 500 con el volcado. En el front,
  `src/utils/apiError.js` (`mensajeDeError`) recupera ese texto.

### Migración `MoneyDecimalAndNullableDates`

- **Dinero de `float` a `decimal(18,2)`.** Ya no queda ninguna columna `float`
  en el esquema de negocio (52 en `decimal(18,2)`). `Employee_Payroll` pasó
  entero a `decimal` —incluidas horas y días— para no tener que castear al
  multiplicar cantidad por tarifa. La precisión se fija por convención en
  `OnModelCreating`, así que **una propiedad `decimal` nueva ya nace en 18,2**;
  las que declaran su propio `[Column(TypeName=…)]` (como `Result.Evalution`,
  que sigue en 5,2) se respetan.
  Al ser exacto, se quitaron las tolerancias de `0.01` que compensaban el float
  en `PaymentsController` y `LoansController`.
- **14 fechas opcionales ahora nulables** (`ApprovedAt`, `UpdatedAt`, `EditedAt`,
  `AppUser.BirthDate/HiredDate/LastEditedDate`…). La migración además **convierte
  a NULL** los `0001-01-01` que ya estaban guardados. El front dejó de enviar ese
  centinela (`MyProfileEdit`); los formateadores que lo filtran al leer se dejaron
  por si quedara dato viejo.

### Migración `DeleteRulesAndOptionalFields`

- **Reglas de borrado con un solo criterio.** Antes estaban repartidas sin
  patrón, con una cadena rota: borrar una `QuestionCategory` cascadeaba hasta
  `User_Question` pero `Answer` no, y la operación fallaba a medio camino.
  Ahora:
  - **Composición → cascada**: `Payment→Loan`, `Answer→User_Question`,
    `Result→User_Objetive`, `Employee_Payroll→Payroll`, `chief_By_Departament→Departament`.
  - **Catálogo → restringir**: `Extra→ExtraType`, `Question→QuestionCategory`,
    `User_Question→Question`, `Action→ActionType`, `Objetive→ObjetiveCategory`,
    `User_Objetive→Objetive`, y el padre de `Departament`.
  - Las referencias a `AspNetUsers` siguen sin acción: a las personas se las
    desactiva, no se las borra.
  Gracias a la cascada, `DeleteLoan` dejó de borrar los abonos a mano.
- **Campos que ya no son obligatorios**: `Absence.Title`, `Absence.CreatedBy` y
  `Employee_Payroll.WorkShift` eran `NOT NULL` y hacían fallar el POST con 400 si
  faltaban. Ahora son nulables, como sus equivalentes en el resto de entidades.
- **`Files`**: sigue asociando por `(TableName, ReferenceId)` en texto —no admite
  FK— pero ese par ya está indexado, que es como se consulta siempre.
- **Columnas derivadas de `Employee_Payroll`** (quincenal, diario, por hora,
  tarifas de extra y feriado): **se conservan a propósito**. Son la foto de las
  tarifas con las que se calculó el periodo; si el salario cambia después, la
  planilla emitida no debe recalcularse sola. Es válido porque la fila es
  inmutable una vez aprobada. Está documentado en el propio modelo.

⚠️ **Los índices únicos son filtrados**, y SQL Server exige `SET QUOTED_IDENTIFIER ON`
para insertar o actualizar en esas tablas. EF lo hace solo; si corres un script
con `sqlcmd`, ponlo al inicio o el INSERT falla con el error 1934.

### Migración `NamingCleanup`

- **Banderas unificadas**: ya no existen `IsDeleted`, `IsActived`, `IsAproved` ni
  `Draft`. Ahora es siempre `Deleted`, `IsActive`, `IsApproved` e `IsDraft`.
- **`AppUser.State` eliminada**: se escribía una sola vez al crear el empleado y
  no la leía nadie. El estado queda en `IsActive` + `Deleted`.
- **Ortografía**: tabla `Absense` → `Absence`, `AppUser.Jorney` → `Journey`,
  `Result.Evalution` → `Evaluation`, `Employee_Payroll.AbsenseRate/AbsenseTime`
  → `AbsenceRate/AbsenceTime`. También el DTO `CreateEmployeeDto.Jorney`.
  En el front se renombraron los mismos campos JSON en 15 archivos.

⚠️ **Al generar esta migración, EF emparejó columnas por posición y produjo dos
mapeos peligrosos que hubo que corregir a mano**: cruzaba las banderas de `Extra`
(`IsDeleted → IsApproved` y `IsAproved → Deleted`, intercambiando los valores) y
proponía borrar `Jorney` renombrando la columna muerta `State` como `Journey`,
perdiendo la jornada. Si vuelves a renombrar varias columnas de una misma tabla
en un solo paso, **revisa el `RenameColumn` generado antes de aplicarlo**.

**Renames deliberadamente NO hechos**: `Departament` → `Department`,
`Comission` → `Commission` y `Objetive` → `Objective`. Cada uno toca entre 30 y
40 archivos entre los dos repos y cambia las rutas públicas de la API
(`/api/Departaments`, `/api/Comissions`). El beneficio es ortográfico y el riesgo
alto; conviene hacerlos en un cambio dedicado y con la app parada.

**Tampoco se añadió borrado lógico** a las tablas que no lo tienen (`Action`,
`Award`, `ContactEmergency`, `Salary`, `Employee_Payroll`): agregar la columna sin
filtrar en todas las consultas sería peor que no tenerla.

**Pendiente del saneamiento**: las 99 columnas `nvarchar(max)` sin longitud
declarada, y los tres renames profundos listados arriba.

## 4.d Endurecimiento del módulo de Préstamos (agosto 2026)

Se trabajó **en los dos repos**. **Sin migración EF**: solo DTOs y lógica.

- **`LoansController`**: `PostLoan` y `PutLoan` ya no aceptan la entidad `Loan`
  completa (overposting). Reciben `CreateLoanDto` / `UpdateLoanDto`. `PutLoan`
  solo edita préstamos **pendientes** (`Conflict` si no) y nunca toca estado,
  colaborador ni aprobación; devuelve el préstamo (`Ok`) en vez de `NoContent`.
- **`PaymentsController`**: `PutPayment` usa `UpdatePaymentDto` y recalcula el
  estado del préstamo (Aprobado ↔ Pagado) igual que `PostPayment`.
  `DeletePayment` pasó a **borrado lógico** (`Payment.Deleted`, columna que ya
  existía y que todas las consultas filtran) y revierte el préstamo a Aprobado si
  estaba Pagado y deja de cubrirse. `GetPaymentsByLoan/ByUser` devuelven lista
  vacía en vez de 404 y filtran `!Deleted`.
- **Front**:
  - `useConfirm` + `ConfirmDialog` (organism): diálogo modal Fluent que sustituye
    `window.confirm`/`window.prompt`; soporta motivo obligatorio y tono
    destructivo. **Reutilizable** en otros módulos (acciones, ausencias aún usan
    `window.prompt`).
  - `LoanEdit` (organism): edición de préstamo pendiente, se abre en `OffCanvas`
    desde el listado y el detalle.
  - `PaymentAdd` acepta prop `payment` → modo edición de abono.
  - `PaymentTable` reescrita al estándar Fluent, usa `formatMoney`, columna de
    acciones opcional (`onEdit`/`onDelete`).
  - `loanStatus.js`: helpers `puedeEditarPrestamo`, `progresoDePrestamo`.
  - `paymentsApi.deletePayment(id, editedBy)` manda `editedBy` como query param.
  - Corregido `EmployeeLoansPanel` (leía `l.date`, inexistente) y `MyLoansPage`
    (saldo con `l.balance ?? 0`).

## 4.e Módulo de Evaluaciones Psicométricas (agosto 2026)

Módulo nuevo y autocontenido en **los dos repos**. Migración EF `PsychometricTests`
(7 tablas nuevas; se aplica sola al arrancar). **No toca tablas existentes.**

- **Modelo** (`RHAPI/Models/Psychometrics/`): `PsychometricTest` → `PsychometricDimension`
  (rasgos) + `PsychometricQuestion` (Likert5 / MultipleChoice, con `ReverseScored`) +
  `PsychometricOption`. `PsychometricAssignment` (el intento: Asignada → En progreso →
  Completada → Revisada) → `PsychometricResponse` (upsert, único por ítem) +
  `PsychometricScore` (snapshot por dimensión al enviar). `PsychometricStatus` estático
  al estilo `LoanStatus`.
- **Borrado**: composición en cascada; catálogo restringido; `UserId`→AspNetUsers sin
  acción. `PsychometricQuestion → PsychometricDimension` es **NoAction** a propósito: SQL
  Server no admite dos caminos de borrado hacia `PsychometricQuestion`
  (Test→Question directo y Test→Dimension→Question). Dimensiones e ítems son **borrado
  lógico** (`Deleted`); el controlador desvincula los ítems antes de dar de baja una
  dimensión.
- **Controladores**: `PsychometricTestsController` (catálogo + sub-recursos
  dimensions/questions con opciones inline; bloquea cambios estructurales si ya hay
  respuestas — `locked`), `PsychometricAssignmentsController` (asignar, bulk, `responses`
  con guardado parcial, `submit` que **calcula el puntaje** —Likert `6-v` si invertido; MC
  = score de la opción—, `review`, `reopen`, `stats`, `user/{id}` sin puntajes).
- **Auditoría**: `PsychometricResponse` y `PsychometricScore` van en la denylist de
  `AuditRecorder` (alto volumen / derivados); la lifecycle de `PsychometricAssignment`
  sí se audita.
- **Front**:
  - Admin `/manager/psicometria` (tabs Aplicaciones / Pruebas + stats),
    `/manager/psicometria/prueba/:id` (editor de dimensiones e ítems),
    `/manager/psicometria/aplicacion/:id` (radar con `recharts`, puntajes, respuestas,
    conclusión del evaluador, reabrir).
  - Empleado `/my-evaluations` y `/my-evaluations/:id` (cuestionario con `LikertScale`,
    **autoguardado con debounce**, barra de progreso, envío bloqueante). Enlace
    "Evaluaciones" en `NavBar`.
  - `psychometricTestsApi.js` / `psychometricAssignmentsApi.js`, `utils/psychometricStatus.js`,
    `molecules/PsychometricStatusBadge.jsx` + `LikertScale.jsx`,
    `organisms/psychometrics/*`.
  - Pestaña "Psicometría" en el expediente (`useEmployeeView` + `ViewEmployeePage` +
    `EmployeePsychometricsPanel`). Ayuda `psicometria` en `data/help.js`.

## 4.f Sidebar en acordeón + Configuración en lista vertical (agosto 2026)

- **`layouts/ManagerSideBar.jsx`**: las secciones ahora son un **acordeón** — solo una
  abierta a la vez, con animación (framer-motion: `height: 0 → auto` del bloque y
  entrada escalonada de cada ítem; la flecha rota). La sección abierta se recuerda en
  `localStorage` (`sidebar-seccion`) y se abre sola la que contiene la ruta activa al
  navegar. Con el menú **plegado** se mantiene el comportamiento anterior (iconos +
  separadores, sin acordeón).
- **`pages/SettingsPage.jsx`**: dejó de usar `Tabs`; la navegación es una **lista
  vertical** a la izquierda (`grid md:grid-cols-[220px_1fr]`), contenido a la derecha.

## 4.g Perfil personalizable (agosto 2026)

Migración EF `UserPreferences` (una tabla nueva, no toca nada existente).

- **`UserPreference`** (`RHAPI/Models/UserPreference.cs`): una fila por colaborador
  (`UserId` único filtrado). Guarda `ThemeId`, `Mode` (`light|dark|system`),
  `AccentColor` (hex opcional), `BackgroundOpacity` (0–100) y `SettingsJson`
  (extensible sin migración). `UserPreferencesController` con
  `GET/PUT /api/UserPreferences/user/{userId}` (upsert; devuelve `null` si no hay).
- **Imagen de fondo**: NO vive en esa tabla. Se sube como `FileModel` con
  `TableName = "ProfileBackground"`, `ReferenceId = userId` (reutiliza `FileApi.upload`
  y el índice `(TableName, ReferenceId)` que ya existía). Sin cambios de backend.
- **Front**:
  - `hooks/useUserPreferences.js`: store mínimo compartido (`useSyncExternalStore`) +
    caché en `localStorage` (`rh:prefs`, solo anti-parpadeo; la verdad es el servidor).
    Aplica el tema/modo vía `useTheme` y el acento como override de `--color-accent` /
    `--color-accent-strong` sobre `<html>` (se re-aplica cuando cambia el tema, porque
    `useTheme.aplicar` limpia esas variables).
  - `<PreferencesLoader />` en `App.jsx` (sin UII) carga y aplica al entrar.
  - `Components/organisms/ProfileCustomization.jsx`: panel (paleta del catálogo
    `data/temas.js`, modo, color de acento, imagen de fondo con opacidad). Se abre desde
    el botón "Personalizar" en `MyProfilePage`, que además muestra la imagen como
    **portada** del perfil.
  - `api/userPreferencesApi.js`.

## 4.h Módulos de Desempeño (KPIs / Preguntas) + varios (agosto 2026)

**Sin migración.** Backend: `ObjetivesController` y `QuestionsController` ahora incluyen
la categoría en el listado (proyección con `category`/`questionCategory` + `assignedCount`)
y usan DTOs en POST/PUT (igual las dos `*CategoriesController`). `User_Objetive/search` y
`User_Question/search` devuelven **lista vacía en vez de 404**; ambos filtran `!Deleted`,
el DELETE es lógico y el POST fuerza `Deleted = false`. Se quitó el default `= true` de
`User_Objetive.Deleted` (nacían "eliminados").

Front: `KPIPage` y `QuestionPage` reescritas al patrón de `PsychometricPage` (`PageTitle`
+ `HelpButton`, `Tabs` Objetivos/Preguntas · Por colaborador · Categorías, tarjetas de
resumen, tablas con acciones ver/editar/eliminar/asignar, `useConfirm`, `useOffCanvas`,
skeletons, estados vacíos). Los 6 `Add*` pasan a primitivos + `onSaved` + modo edición.
Nuevos: `CategoryTable`. `QuestionPage` arrancaba en una pestaña inexistente (bug).
`kpiApi.updateCertification` → `updateKPI`. `ViewPerformancePage`: fix `obj.user_ObjetiveId`
(las gráficas nunca cargaban). Ruta `/manager/perfornance/:id` (typo) → nueva
`/manager/performance/:id` con redirect de la vieja. Ayuda `preguntas` en `data/help.js`.

- **Organigrama en el expediente**: pestaña "Organigrama" en `ViewEmployeePage`
  (`EmployeeOrgChartPanel` — cadena de dependencia + jefaturas + `OrgChart` con el
  departamento del colaborador resaltado; solo consulta).
- **Portada del perfil**: `EmployeeView` (drawer) y `EmployeeProfileHeader` muestran la
  imagen que el colaborador subió en "Personalizar" como banner, con degradado de marca
  como respaldo. Hook `useProfileBackground(userId)` (reutiliza `TABLA_FONDO`).
- **Resultados de psicometría**: `GET /api/PsychometricAssignments/aggregate?testId=&departamentId=`
  (promedio por dimensión y por departamento, tasa de completitud). Pestaña "Resultados"
  en `PsychometricPage` (`PsychometricResultsPanel`, gráfico de barras + tablas).

## 4.i Mensajería interna / chat (agosto 2026)

Módulo nuevo, en los dos repos. Migración EF `Messaging` (3 tablas, no toca nada existente).

- **Modelo** (`RHAPI/Models/Messaging/`): `Conversation` (directa o grupo, `LastMessageAt`
  para ordenar) → `ConversationParticipant` (con `LastReadAt` para no leídos, `LeftAt`
  para salir de grupos) + `Message` (texto, `EditedAt`, borrado lógico `Deleted`). FKs a
  AspNetUsers sin acción; el resto en cascada. Índice único `(ConversationId, UserId)`.
- **`MessagingController`** (`api/Messaging`, sin `[Authorize]` como el resto —el `userId`
  va explícito): `conversations` (bandeja con último mensaje + no leídos), `unread`
  (contador global), `conversations/{id}/messages` (paginado `beforeId`/`afterId`),
  `conversations/direct` (busca-o-crea), `conversations/group`, `POST messages`,
  `POST read`, `PUT/DELETE messages/{id}` (solo propios), `participants`, `leave`.
- **Auditoría**: las 3 entidades en la denylist de `AuditRecorder` (conversación privada).
- **Sin tiempo real**: el cliente **sondea** — bandeja cada 12 s, hilo cada 5 s (con la
  pestaña visible), contador global cada 20 s (`useUnreadMessages`, montado en `NavBar`).
- **Front**: `pages/MessagesPage.jsx` (dos paneles en escritorio, uno en móvil),
  `organisms/messaging/` (`ConversationList`, `MessageThread`, `NewConversationForm`,
  `ChatWidget`), `api/messagingApi.js`. Ruta `/messages` (bajo `MainLayout`), entrada
  "Mensajes" con distintivo de no leídos en `NavBar` y en `ManagerSideBar`. Ayuda `mensajes`.
- **Botón flotante** (`ChatWidget`): montado en `MainLayout` y `ManagerLayout`, abajo a la
  derecha, con el contador de no leídos; despliega un panel compacto que reutiliza
  `ConversationList` / `MessageThread` / `NewConversationForm`. Se oculta en `/messages`.
  `useUnreadMessages` pasó a store compartido (`useSyncExternalStore`): un solo sondeo
  aunque el hook se monte en varios sitios.

## 4.j Motor de automatizaciones (agosto 2026)

Reglas «cuando… si… entonces…» tipo Bitrix. Migración EF `Automations` (2 tablas).

- **Enganche**: `WebhookPublisher.Publish` escribe además en un `Channel<AutomationJob>`
  aparte → **un solo cambio** cubre los ~10 puntos donde ya se publican eventos de dominio.
  Los disparadores son exactamente los ids de `WebhookEvents` (con su lista de campos).
- **`AutomationDispatcher : BackgroundService`** (calco de `WebhookDispatcher`): por cada
  evento carga `AutomationRule` activas de ese `TriggerEvent`, evalúa `ConditionsJson`
  (`AutomationEvaluator`, AND, ops `eq/neq/gt/gte/lt/lte/contains/startsWith/exists/notExists`,
  comparación numérica o texto), y si matchea ejecuta `ActionsJson` vía
  **`AutomationActionRunner`**. Nunca lanza. Registra un `AutomationRun`
  (`OK/Parcial/Error/Omitida`) y actualiza `RunCount/LastRunAt/LastRunStatus`.
- **Acciones**: `email` (`IEmailService`, registrado ahora en `Program.cs`), `message`
  (mensaje interno — reutiliza el módulo de mensajería; remitente = primer Admin si no se
  fija), `reminder` (crea un `Reminder`), `webhook` (POST puntual), `assignPsychometric`.
  Plantillas `{{campo}}` y selectores `field:clave` / `employee`.
- **`AutomationsController`**: CRUD + `catalog` (eventos+campos, operadores, tipos, pruebas
  activas) + `enable/disable` + `runs` + **`simulate`** (dry-run contra un JSON de ejemplo).
- `AutomationRun` en la denylist de auditoría.
- **Front**: `AutomationsPage` reescrita (tabla de reglas + tarjetas de resumen; el tablero
  de "Canales" baja a "Integraciones"), `AutomationEditorPage` (`/manager/automatizaciones/:id`,
  `nueva` = alta) con constructor visual (`ConditionBuilder`, `ActionBuilder`,
  `AutomationRunsTable`), `api/automationsApi.js`, `utils/automations.js`. Ayuda `automatizaciones`.
- **Verificado en vivo**: regla `loan.approved` + `amount>50000` + acción `message` →
  aprobar un préstamo de ₡90 000 disparó la regla (`AutomationRun` `OK`) y el colaborador
  recibió el mensaje interno; uno de ₡30 000 → `simulate` responde `matched:false`.

## 4.k Configuración de correo de salida (agosto 2026)

Migración EF `EmailConfiguration` (1 tabla, fila única — patrón de `McpConfiguration`).

- **`EmailConfiguration`**: `Enabled`, `SmtpServer`, `Port`, `SenderName`, `SenderEmail`,
  `Username`, `Password` (secreto, nunca se devuelve), `UseSsl`, `UpdatedAt/By`.
- **`EmailService`** ahora resuelve la configuración así: si hay fila en BD la usa; si no,
  cae a `appsettings`/variables de entorno. Lanza un error legible si está desactivada o
  incompleta (lo captura el runner de automatizaciones y queda como `Error` en la bitácora).
- **`EmailSettingsController`** (`api/EmailSettings`): `GET` (saneado, `hasPassword` +
  `source: appsettings|database`; si no hay fila devuelve los valores del despliegue),
  `PUT` (DTO; `password: null` deja la actual, `""` la borra; la **primera** vez que se
  guarda hereda la contraseña del despliegue), `POST /test` (envía un correo de prueba con
  la config vigente y responde `{ ok, message }`).
- **Front**: nuevo menú **"Correo de salida"** en Configuración (`SettingsPage` → sección
  `correo`), `Components/organisms/EmailSettings.jsx` (formulario + botón "Enviar prueba"),
  `api/emailSettingsApi.js`.
- ⚠️ El DTO no puede tener a la vez `Username` (SMTP) y `UserName` (quién guarda): colisionan
  en el binder JSON insensible a mayúsculas. El campo de auditoría se llama `SavedBy`.

## 4.l Animaciones de entrada del sitio público (diciembre 2026)

- Ritmo centralizado en `src/utils/motion.js` (ease-out `[0.23,1,0.32,1]`, escalonado no
  uniforme con tope de 0.3 s). `SectionHeading` acepta `entrance` (coreografía antetítulo →
  título → bajada); `Reveal` sube 16px con la misma curva; `Parallax` (molécula nueva) da
  profundidad a la maqueta y los halos de la portada con `useScroll`.
- `PublicLayout` envuelve todo en `MotionConfig reducedMotion="user"`: con
  `prefers-reduced-motion` solo quedan fundidos, sin desplazamiento ni retardo.
- `CtaButton` con `active:scale-[0.97]`; `transition-all` sustituido por propiedades
  concretas en botones y tarjetas del sitio público.
- `src/setupTests.js` define un `IntersectionObserver` inerte (jsdom no lo trae y
  `whileInView` lo necesita).

## 5. Pendiente / a verificar

- ⚠️ **Build sin re-verificar tras los últimos cambios** (dark mode, `@custom-variant`,
  regla global de tablas, degradados). Ejecutar `npm run build` al retomar.
- **Lint roto de base**: `npm run lint` arroja ~93 errores **preexistentes**
  (falta `eslint-plugin-react`; variables sin usar; `set-state-in-effect`). No todos
  son del trabajo de UI.

## 6. Bugs conocidos a corregir (detalle en docs/ESTRUCTURA-Y-MEJORAS.md §4.1)

- Contratos de `src/api/*.js` inconsistentes (a veces `response`, a veces `.data`). Auditar todos.
- Clave duplicada `userId` en `ActionAdd.jsx`.
- `number.parse` inexistente en `PayrollPage.jsx` (importa `number` de framer-motion) → buscador roto.
- Casing `p.Status` vs camelCase de la API.
- Aprobación de planilla sin implementar; pestaña “Comprobantes de Pago” vacía.
- Componentes stub: `ComissionView`, `AddExtra`, `ExtrasTable`, `DesactivateUser`.
- `MainLayout` (rutas de empleado) no protege autenticación; solo `ManagerLayout` lo hace.
