# Documentación de la Web App (Planitica)

Frontend del sistema de Recursos Humanos **Planitica**, hecho con **React 19 +
Vite 7 + Tailwind CSS v4**. Una sola SPA contiene tres aplicaciones: el sitio
público de marketing, el portal del empleado y el panel de gestión.

## Índice

| # | Documento | Qué responde |
|---|-----------|--------------|
| 1 | [Visión del proyecto](01-vision.md) | Qué es Planitica, para quién y qué parte del sistema cubre este repo |
| 2 | [Casos de uso](02-casos-de-uso.md) | Qué hace cada actor en la interfaz, pantalla por pantalla |
| 3 | [Arquitectura](03-arquitectura.md) | Capas, estado, sesión, routing, decisiones |
| 4 | [Módulos y rutas](04-modulos-y-rutas.md) | Mapa completo de rutas y qué contiene cada módulo |
| 5 | [Integración con la API](05-integracion-api.md) | Cliente HTTP, sesión por cookie, clientes por módulo, contratos |
| 6 | [Sistema de diseño](06-sistema-de-diseno.md) | Fluent 2, tokens, modo oscuro, Atomic Design |
| 7 | [Despliegue](07-despliegue.md) | Docker + Nginx, CI, variables de build |
| 8 | [Desarrollo local](08-desarrollo-local.md) | Puesta en marcha, scripts, convenciones, checklist |
| — | [Estructura y hoja de ruta de mejoras](ESTRUCTURA-Y-MEJORAS.md) | Documento previo con la hoja de ruta priorizada |

## Repositorios hermanos

| Repositorio | Rol |
|-------------|-----|
| `Human-Resources-API` | Backend ASP.NET Core 9. Su `docs/` tiene el modelo de datos y todos los endpoints |
| `Human-Resources-Web-App` (este) | Frontend web |
| `Human-Resources-App` | App móvil Expo, desactualizada respecto a la API |
