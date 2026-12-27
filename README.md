# Estudio Imagen — web

Página de presentación y descargas de **Estudio Imagen**, editor de imágenes con IA para Windows y Linux.

- Web: https://azazel033.github.io/estudioimagen_web/
- Descargas: pestaña **Releases** de este repositorio. Las publica automáticamente el flujo «Instalador para testers» del repositorio (privado) del código.

## Cómo está hecha
Una sola página estática para GitHub Pages, sin herramientas de construcción:
- `index.html`: contenido.
- `estilos.css`: tema oscuro rojo y oro, el mismo que la app.
- `app.js`: lee la última versión de Releases (API de GitHub) y enlaza el formulario.
- `config.js`: **los ajustes**: repositorio de descargas y enlace del formulario de Google.
- `img/`: icono y capturas de la app (hechas con las fotos de uso libre de `img/originales/`).
