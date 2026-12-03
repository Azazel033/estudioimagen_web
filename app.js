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

  // Sin versión publicada no se enseña «Ver todas las versiones»: en GitHub solo habría el código de la web.
  function sinVersion(texto, conTesters) {
    lista.innerHTML = "";
    todas.hidden = true;
    const li = document.createElement("li");
    li.className = "nota";
    li.textContent = texto;
    if (conTesters) {
      li.append(" ");
      const a = document.createElement("a");
      a.href = "#testers";
      a.textContent = "Apúntate como tester";
      li.append(a, " y te avisaremos en cuanto esté lista.");
    }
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
      todas.hidden = false;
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
    .catch((estado) =>
      estado === 404
        ? sinVersion("Todavía no hay ninguna versión pública para descargar.", true)
        : sinVersion("No se ha podido consultar la última versión. Vuelve a cargar la página dentro de un rato."));

  // ---------------------------------------------------------- visor de capturas
  const visor = document.querySelector(".visor");
  const fotos = [...document.querySelectorAll(".capturas .js-ampliar")];
  let actual = 0;
  function mostrar(i) {
    actual = (i + fotos.length) % fotos.length;
    const a = fotos[actual];
    visor.querySelector("img").src = a.getAttribute("href");
    visor.querySelector("img").alt = a.querySelector("img").alt;
    visor.querySelector("figcaption").textContent = a.dataset.pie || "";
  }
  function abrir(a) {
    const i = fotos.findIndex((f) => f.getAttribute("href") === a.getAttribute("href"));
    mostrar(i < 0 ? 0 : i);
    visor.hidden = false;
    document.body.style.overflow = "hidden";
    visor.querySelector(".visor-cerrar").focus();
  }
  function cerrar() {
    visor.hidden = true;
    document.body.style.overflow = "";
  }
  document.querySelectorAll(".js-ampliar").forEach((a) =>
    a.addEventListener("click", (e) => { e.preventDefault(); abrir(a); }));
  visor.querySelector(".visor-cerrar").addEventListener("click", cerrar);
  visor.querySelector(".anterior").addEventListener("click", () => mostrar(actual - 1));
  visor.querySelector(".siguiente").addEventListener("click", () => mostrar(actual + 1));
  visor.addEventListener("click", (e) => { if (e.target === visor || e.target.tagName === "IMG") cerrar(); });
  document.addEventListener("keydown", (e) => {
    if (visor.hidden) return;
    if (e.key === "Escape") cerrar();
    else if (e.key === "ArrowLeft") mostrar(actual - 1);
    else if (e.key === "ArrowRight") mostrar(actual + 1);
  });

  // ---------------------------------------------------------- estadísticas anónimas (GoatCounter)
  if (C.estadisticas) {
    const gc = document.createElement("script");
    gc.async = true;
    gc.src = "https://gc.zgo.at/count.js";
    gc.dataset.goatcounter = `https://${C.estadisticas}.goatcounter.com/count`;
    document.head.appendChild(gc);
    // cuenta también las descargas (clic en cada archivo) como eventos
    lista.addEventListener("click", (e) => {
      const a = e.target.closest("a");
      if (a && window.goatcounter && window.goatcounter.count)
        window.goatcounter.count({ path: "descarga: " + a.firstChild.textContent, event: true });
    });
  }
})();
