# Ghibli y empatía · Didáctica de las Ciencias Sociales (Canarias)

Entorno universitario de estudio y taller guiado de situaciones de aprendizaje para trabajar la empatía en Ciencias Sociales en Educación Primaria con películas de Studio Ghibli, según el currículo de Canarias (Decreto 211/2022, de 10 de noviembre) y la LOMLOE.

Sitio publicado: <https://danielulpgc.github.io/Ghibli-como-recurso-did-ctico/>

## Estructura

- `src/`: aplicación React + TypeScript (Vite y Tailwind CSS).
- `src/data/curriculumData.ts`: datos curriculares, filmografía, instrumentos de evaluación y referencias.
- `src/assets/images/`: láminas ilustradas del recurso.
- `.github/workflows/pages.yml`: compilación y publicación automática en GitHub Pages.

## Desarrollo local

Requisito: Node.js 22 o superior.

```bash
npm install
npm run dev      # servidor de desarrollo en http://localhost:3000
npm run lint     # comprobación de tipos
npm run build    # compilación en dist/
```

La aplicación no necesita clave de API: todo el contenido es estático.

## Publicación

Cada envío a la rama `main` compila el proyecto y lo publica en GitHub Pages mediante GitHub Actions. En **Settings → Pages → Build and deployment → Source** debe estar seleccionada la opción **GitHub Actions**.
