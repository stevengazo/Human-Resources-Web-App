# 7. Despliegue

## 7.1 Imagen de Docker

`Dockerfile` en dos etapas:

1. **Build** (`node:20-alpine`): `npm ci` y `npm run build`.
2. **Runtime** (`nginx:alpine`): copia `dist/` y `nginx.conf`. Expone el puerto 80.

Las variables `VITE_*` se **hornean en el bundle durante el build**, así que se
pasan como `--build-arg`, no como variables de entorno del contenedor:

| Build arg | Default | Efecto |
|-----------|---------|--------|
| `VITE_API_URL` | vacío | Vacío = ruta relativa `/api` (la resuelve Nginx) |
| `VITE_GOOGLE_CLIENT_ID` | vacío | Vacío = no se muestra el botón de Google |

```bash
docker build -t rh-web \
  --build-arg VITE_GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com .
```

## 7.2 Nginx (`nginx.conf`)

| Ubicación | Comportamiento |
|-----------|----------------|
| `/` | SPA: `try_files $uri $uri/ /index.html` |
| `/api/` | Proxy a `http://rhapi:8080/api/` con cabeceras `X-Forwarded-*` y soporte de upgrade |
| `/files/` | Proxy a `http://rhapi:8080/files/` (fotos y adjuntos en disco local) |

Gracias al proxy, front y API comparten origen: la cookie de sesión funciona sin
CORS. El nombre `rhapi` debe resolverse en la red de Docker.

## 7.3 Con Docker Compose

El `docker-compose.yml` vive en el repositorio de la API y construye esta imagen
desde `../Human-Resources-Web-App`. Clona ambos repos lado a lado:

```
proyectos/
├── Human-Resources-API/
└── Human-Resources-Web-App/
```

```bash
cd Human-Resources-API
cp .env.example .env
docker compose up -d --build
```

La web queda en `http://localhost:3000`. Detalle en
`Human-Resources-API/docs/09-despliegue.md`.

⚠️ Las cookies son `Secure`: funcionan en `http://localhost` pero no en
`http://<ip>`. Fuera del equipo local, pon HTTPS delante.

## 7.4 CI

`.github/workflows/docker-image.yml` corre en cada push a `main`: construye la
imagen y publica `stevengazo/rh-web:latest` y `stevengazo/rh-web:<sha>` en Docker
Hub. Necesita los secretos `DOCKERHUB_USERNAME` y `DOCKERHUB_TOKEN` en el entorno
`Production`. No ejecuta lint ni pruebas.

## 7.5 Google Sign-In

En Google Cloud Console, crea un ID de cliente OAuth de tipo *Aplicación web* y
agrega los orígenes autorizados (`http://localhost:5173`, `http://localhost:3000`
y el dominio de producción). El mismo Client ID va al build del front y a
`Authentication:Google:ClientId` de la API.
