# 1. Visión del proyecto

## Qué es Planitica

Planitica es un sistema de Recursos Humanos para pymes de Costa Rica y
Latinoamérica. Reúne el expediente del colaborador, la planilla, las solicitudes
(vacaciones, ausencias, préstamos, horas extra), el desempeño (KPIs, preguntas,
psicometría) y la comunicación interna en una sola herramienta multiempresa.

```
┌──────────────────────────────────────────────────────────────┐
│              Human-Resources-Web-App (este repo)             │
│                                                              │
│  Sitio público        Portal del empleado    Panel de gestión│
│  /  /precios …        /my-*  /messages       /manager/*      │
└───────────────────────────────┬──────────────────────────────┘
                                │ /api  (cookie httpOnly)
                        ┌───────▼────────┐        ┌────────────┐
                        │  RHAPI (.NET 9)│───────▶│ SQL Server │
                        └────────────────┘        └────────────┘
```

## Qué cubre este repositorio

| Aplicación | Para quién | Objetivo |
|------------|-----------|----------|
| **Sitio público** | Prospectos | Presentar el producto, módulos, precios y pedir una demo |
| **Portal del empleado** | Todo colaborador | Autoservicio: perfil, comprobantes, préstamos, KPIs, evaluaciones, mensajes |
| **Panel de gestión** | Administradores | Personal, planilla, aprobaciones, desempeño, reportes, auditoría, automatizaciones y configuración |

## Objetivos de producto

1. **Claridad para no especialistas.** Ayuda contextual en cada área
   (`HelpButton` + `src/data/help.js`), estados vacíos útiles y mensajes de error
   legibles.
2. **Consistencia visual.** Un sistema de diseño Fluent 2 con tokens, modo
   claro/oscuro y personalización por usuario.
3. **Flujos de aprobación uniformes.** Mismos estados, insignias y diálogos para
   acciones, ausencias, vacaciones, préstamos y planilla.
4. **Seguridad razonable desde el navegador.** La sesión vive en una cookie
   httpOnly; el front nunca ve el JWT.
5. **Extensible sin código.** Automatizaciones, webhooks e integración MCP se
   configuran desde la interfaz.

## Usuarios y roles

| Rol | Qué ve hoy |
|-----|------------|
| `Admin` | Panel de gestión completo (`ManagerLayout` exige este rol) |
| `HR`, `Manager` | Definidos y asignables, pero todavía sin pantallas distintas (ver `src/data/roles.js`) |
| `Employee` | Portal del empleado (rol base implícito) |

Una persona puede pertenecer a varias empresas y elegir con cuál trabaja
(`/select-company`, `CompanySwitcher`).

## Estado y límites conocidos

- Los precios del sitio público son de referencia y el formulario de contacto no
  está conectado a la API.
- `MainLayout` (portal del empleado) no verifica la sesión en el cliente; la API sí
  la exige.
- La asistencia con IA llama al proveedor desde el navegador con la clave guardada
  en `localStorage`. Sirve para pruebas; en producción debería pasar por un proxy.
- `npm run lint` arrastra errores previos y no hay pruebas automatizadas.

La hoja de ruta detallada está en [ESTRUCTURA-Y-MEJORAS.md](ESTRUCTURA-Y-MEJORAS.md).
