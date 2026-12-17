# Grapholio · Portafolio interactivo 3D

Portafolio de Diego Calderón con proyectos de desarrollo full stack, IA aplicada y automatización. El menú lateral ofrece acceso a todas las fichas del grafo y accesos directos a Proyectos, Perfil y Tecnologías. [Ver portafolio publicado](https://sallco.github.io/grapholio/)

![Menú y ficha de un proyecto en Grapholio](public/grapholio_muestra.webp)

## Desarrollo local

Usa Node.js 22 LTS desde 22.13 o Node.js 24 LTS. Desde el directorio del proyecto, ejecuta estos comandos.

```bash
npm ci
npm run dev
```

Abre [http://localhost:5173/grapholio/](http://localhost:5173/grapholio/). Si el puerto está ocupado, Vite indicará el puerto disponible.

El portafolio funciona sin archivo `.env`. Para habilitar el formulario de contacto, define `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID` y `VITE_EMAILJS_PUBLIC_KEY` en `.env.local`.

```bash
npm run lint
npm run build
npm run preview
```

Abre la [vista previa de producción](http://localhost:4173/grapholio/) después de compilar.

## Código y contenido

- React y Tailwind CSS para el menú y las fichas. Las capturas se pueden ampliar.
- Three.js y `react-force-graph-3d` para la visualización con rotación, zoom y desplazamiento. El menú permite consultar las fichas sin WebGL.
- `src/data.json` define los proyectos, el perfil, las tecnologías y sus relaciones. `public/projects/` contiene las capturas.
