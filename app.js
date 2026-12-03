// Rellena la sección de descarga con la última versión publicada en el repositorio (GitHub Releases)
// y enlaza los botones del formulario. Los ajustes están en config.js.
(function () {
  const C = window.CONFIG || {};
  const paginaVersiones = `https://github.com/${C.repo}/releases`;

  // ---------------------------------------------------------- formulario
  document.querySelectorAll(".js-formulario").forEach((a) => {
    if (C.formulario) {
      a.href = C.formulario;
      a.target = "_blank";
      a.rel = "noopener";
    } else {
      a.textContent = "Muy pronto";
      a.classList.add("desactivado");
    }
  });

  // ---------------------------------------------------------- descarga
  const lista = document.querySelector(".js-archivos");
  const todas = document.querySelector(".js-todas");
  todas.href = paginaVersiones;

  const tamano = (bytes) =>
    bytes >= 1024 ** 3
      ? (bytes / 1024 ** 3).toFixed(1).replace(".", ",") + " GB"
      : bytes >= 1024 ** 2
        ? Math.round(bytes / 1024 ** 2) + " MB"
        : Math.max(1, Math.round(bytes / 1024)) + " KB";

  function sinVersion(texto) {
    lista.innerHTML = "";
    const li = document.createElement("li");
    li.className = "nota";
    li.textContent = texto;
    lista.appendChild(li);
  }

  fetch(`https://api.github.com/repos/${C.repo}/releases/latest`, { cache: "no-store", headers: { Accept: "application/vnd.github+json" } })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((v) => {
      const version = (v.name || v.tag_name || "").match(/v\d+(\.\d+)*/);
      if (version) document.querySelectorAll(".js-version").forEach((e) => (e.textContent = version[0]));
      const fecha = new Date(v.published_at);
      document.querySelector(".js-fecha").textContent =
        "Publicada el " + fecha.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
      // primero el .exe, luego las piezas .bin en orden, y al final el resto (instrucciones)
      const orden = (n) => (n.endsWith(".exe") ? 0 : n.endsWith(".bin") ? 1 : 2);
      const archivos = (v.assets || []).sort((a, b) => orden(a.name) - orden(b.name) || a.name.localeCompare(b.name));
      if (!archivos.length) return sinVersion("Esta versión todavía no tiene archivos. Vuelve a mirar en unos minutos.");
      lista.innerHTML = "";
      archivos.forEach((a) => {
        const li = document.createElement("li");
        const enlace = document.createElement("a");
        enlace.className = "boton" + (a.name.endsWith(".exe") ? " principal" : "");
        enlace.href = a.browser_download_url;
        enlace.innerHTML = `<span></span><span class="tam">${tamano(a.size)}</span>`;
        enlace.firstChild.textContent = a.name;
        li.appendChild(enlace);
        // huella SHA-256 que calcula GitHub para cada archivo publicado
        if (a.digest && a.digest.startsWith("sha256:") && !a.name.endsWith(".txt")) {
          const h = document.createElement("span");
          h.className = "huella";
          h.title = "Huella SHA-256 (para comprobar la descarga)";
          h.textContent = "SHA-256: " + a.digest.slice(7);
          li.appendChild(h);
        }
        lista.appendChild(li);
      });
    })
    .catch(() => sinVersion("Todavía no hay ninguna versión publicada, o no se ha podido consultar GitHub. " +
                            "Prueba con «Ver todas las versiones»."));
})();
