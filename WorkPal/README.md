# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


## Conectar con WorkPal API

Inicia la API de `Back-workpal` con `uvicorn app.main:app --port 8000` en su entorno configurado. Ejecuta `npm ci` y `npm run dev` en esta carpeta. El frontend usa `http://localhost:8000/api/v1` por defecto. Si la API está en otra dirección, define `VITE_API_URL` con la URL completa, incluido el prefijo `/api/v1`, antes de iniciar Vite o compilar. Habilita el origen del frontend en CORS si corresponde.

Con Kubernetes y los Services existentes, reenvía los puertos locales en dos terminales.

```sh
kubectl -n workpal port-forward svc/backend-workpal-service 8000:8000
kubectl -n workpal port-forward svc/frontend-service 5173:5173
```

El flujo de Profesores requiere imágenes que incluyan los cambios de ambos repositorios. Las cuentas existentes conservan el rol de Alumno. La API crea las tablas nuevas de profesores y suscripciones al arrancar.
