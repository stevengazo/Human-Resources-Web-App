# 2. Casos de uso

Cada caso indica la ruta y los componentes principales. Los endpoints de la API
detrás de cada flujo están en `Human-Resources-API/docs/07-contratos-api.md`.

## 2.1 Visitante (sitio público)

| Caso | Ruta | Detalle |
|------|------|---------|
| Conocer el producto | `/`, `/caracteristicas`, `/como-funciona` | Copy, módulos y FAQ en `src/data/marketing.js` |
| Comparar planes | `/precios` | Precios de referencia |
| Pedir una demo | `/contacto` | `ContactForm.jsx` envía a `POST /api/Leads` (anónimo; `leadsApi.js`). Incluye campo trampa `website` vacío |

## 2.2 Acceso

### Iniciar sesión
1. `/login`: usuario o correo y contraseña, o botón de Google (si hay
   `VITE_GOOGLE_CLIENT_ID`).
2. La API responde con la lista de empresas; el front navega a `/select-company`.
3. Al elegir, `AppContext.selectCompany` guarda usuario, roles y empresa.
4. Redirección a `/my-profile`. Un `Admin` llega al panel desde el menú o entrando a `/manager`.

### Registrarse
`/register` crea cuenta y empresa a la vez; quien se registra queda como `Admin`.

### Aceptar una invitación
`/invite/:token` valida el token, muestra la empresa y permite crear la cuenta o
unirse con la sesión actual.

### Cambiar de empresa
`CompanySwitcher` (barra superior) vuelve a llamar `select-company`.

### Sesión vencida
El cliente intenta `refresh` una vez ante un 401. Si falla, `AppContext` limpia la
sesión y lleva a `/login`.

## 2.3 Colaborador (portal del empleado)

| Caso | Ruta | Detalle |
|------|------|---------|
| Ver y editar mi perfil | `/my-profile` | Datos, foto (`AvatarUpload`), contactos de emergencia, cursos, certificaciones, salario, documentos |
| Solicitar vacaciones | `/my-profile` | `VacationsAdd` + `VacationsSummary` |
| Personalizar mi espacio | `/my-profile` → «Personalizar» | Tema, modo, acento, imagen de portada (`ProfileCustomization`) |
| Vincular Google / cambiar contraseña | `/my-profile` | `LinkedAccounts` |
| Consultar comprobantes | `/my-payrolls` | Descarga en PDF con `html2pdf.js` |
| Consultar mis préstamos | `/my-loans` | Saldo, cuota y abonos |
| Ver mis KPIs | `/my-kpis` | Objetivos asignados y resultados |
| Ver mis comisiones | `/my-comissions` | |
| Responder una evaluación | `/my-evaluations` → `/my-evaluations/:id` | Escala Likert, autoguardado con debounce, barra de progreso, envío |
| Conversar | `/messages` y botón flotante | Directos y grupos, no leídos, sondeo periódico |

## 2.4 Administrador (panel de gestión)

### Personal
| Caso | Ruta | Detalle |
|------|------|---------|
| Ver el resumen | `/manager` | Dashboard con paneles arrastrables (GridStack) |
| Buscar a cualquiera | Barra superior | `TopbarSearch`: empleados y planillas |
| Alta de colaborador | `/manager/employees` | `EmployeesAdd` en drawer |
| Expediente completo | `/manager/employees/:id` | Pestañas: historial, formación, salarios, acciones, vacaciones, ausencias, extras, comisiones, préstamos, planillas, psicometría, organigrama, reconocimientos, contactos y documentos |
| Desactivar / reactivar | Expediente | |
| Acciones de personal | `/manager/actions` | Alta, aprobar, rechazar con motivo, reabrir |
| Ausencias | `/manager/absences` | Calendario, estadísticas y aprobación |
| Organigrama | `/manager/organigrama` | React Flow; editar dependencia y jefaturas |

### Compensación
| Caso | Ruta | Detalle |
|------|------|---------|
| Listar planillas | `/manager/payroll` | Estado, empleados y totales |
| Generar o editar | `/payroll/new/:id` | `usePayrollData`: carga filas guardadas, agrega o quita empleados, guarda por diferencias; incluye ausencias y extras pendientes (`PayrollPendingPicker`) |
| Aprobar, pagar, reabrir, anular | `/manager/payroll/:id` | Con `ConfirmDialog`; anular pide motivo |
| Préstamos | `/manager/loans`, `/manager/loan/:id` | Aprobar, rechazar, liquidar, editar pendientes, registrar y editar abonos |

### Desempeño
| Caso | Ruta | Detalle |
|------|------|---------|
| KPIs y objetivos | `/manager/kpis` | Pestañas Objetivos · Por colaborador · Categorías |
| Preguntas | `/manager/questions` | Mismo patrón |
| Ver desempeño de alguien | `/manager/performance/:id` | Gráficas de resultados |
| Diseñar una prueba psicométrica | `/manager/psicometria/prueba/:id` | Dimensiones e ítems |
| Asignar y revisar | `/manager/psicometria`, `/manager/psicometria/aplicacion/:id` | Radar de puntajes, respuestas, conclusión, reabrir; pestaña «Resultados» con agregados por departamento |

### Supervisión y automatización
| Caso | Ruta | Detalle |
|------|------|---------|
| Reportes | `/manager/reportes` | Planillas, ausencias, vacaciones, horas extra, préstamos, acciones, plantilla de personal y vigencia de certificaciones; exportación CSV |
| Auditoría | `/manager/auditoria` | Quién cambió qué, con filtros |
| Automatizaciones | `/manager/automatizaciones`, `/:id` | Constructor visual de condiciones y acciones, simulación y bitácora |
| Asistencia con IA | Expediente, reportes, ausencias | `AiAssistPanel`: resumen de expediente, análisis de ausentismo y de planilla, redacción de acciones |

### Configuración (`/settings`)
| Sección | Qué hace |
|---------|----------|
| Apariencia | Tema y modo por defecto |
| Inteligencia artificial | Proveedor (Anthropic, OpenAI, Azure OpenAI), modelo, clave y prompts |
| Correo de salida | SMTP de la empresa, con envío de prueba |
| Webhooks | Suscripciones, campos, formato, bitácora y prueba |
| MCP | Encender el servidor, token y herramientas expuestas |
| Roles y permisos | Asignar roles por empresa |
| Invitaciones | Invitar por correo, reenviar, revocar (solo Admin) |
