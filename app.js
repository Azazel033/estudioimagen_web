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

  // ---------------------------------------------------------- comparadores antes / después
  document.querySelectorAll(".comparador").forEach((c) => {
    const mando = c.querySelector("input");
    const mover = () => c.style.setProperty("--x", mando.value + "%");
    mando.addEventListener("input", mover);
    mover();   // algunos navegadores recuerdan la posición al volver a la página
  });

  // ---------------------------------------------------------- comparador al 100 %
  // La imagen se desplaza dentro de la ventana; la línea se queda fija y se mueve con la barra de abajo.
  const lupa = document.querySelector(".lupa");
  const marco = lupa.querySelector(".lupa-marco");
  const zona = lupa.querySelector(".lupa-zona");
  const lienzo = lupa.querySelector(".lupa-lienzo");
  const barra = lupa.querySelector("input");
  let medidas = [0, 0];
  function partir() {
    const m = marco.getBoundingClientRect();
    const l = lienzo.getBoundingClientRect();
    const x = m.left + (m.width * barra.value) / 100 - l.left;
    lienzo.style.setProperty("--x", Math.min(l.width, Math.max(0, x)) + "px");
    marco.style.setProperty("--x", barra.value + "%");
  }
  function poner(zoom, centrar) {
    // al cambiar de tamaño se conserva lo que se está mirando; al abrir, el centro de la imagen
    const cx = centrar ? 0.5 : (zona.scrollLeft + zona.clientWidth / 2) / zona.scrollWidth;
    const cy = centrar ? 0.5 : (zona.scrollTop + zona.clientHeight / 2) / zona.scrollHeight;
    lienzo.style.width = medidas[0] * zoom + "px";
    lienzo.style.height = medidas[1] * zoom + "px";
    zona.scrollLeft = cx * zona.scrollWidth - zona.clientWidth / 2;
    zona.scrollTop = cy * zona.scrollHeight - zona.clientHeight / 2;
    lupa.querySelectorAll("[data-zoom]").forEach((b) => b.setAttribute("aria-pressed", Number(b.dataset.zoom) === zoom));
    partir();
  }
  document.querySelectorAll(".js-lupa").forEach((b) => b.addEventListener("click", () => {
    medidas = [Number(b.dataset.ancho), Number(b.dataset.alto)];
    lupa.querySelector("#lupa-titulo").textContent = b.dataset.titulo;
    lienzo.querySelector(".antes").src = b.dataset.base + "-antes.webp";
    lienzo.querySelector(".despues").src = b.dataset.base + "-despues.webp";
    barra.value = 50;
    lupa.showModal();
    document.body.style.overflow = "hidden";
    poner(1, true);
  }));
  lupa.addEventListener("click", (e) => {
    if (e.target === lupa || e.target.closest(".lupa-cerrar")) lupa.close();
    else if (e.target.dataset.zoom) poner(Number(e.target.dataset.zoom));
  });
  lupa.addEventListener("close", () => (document.body.style.overflow = ""));
  barra.addEventListener("input", partir);
  zona.addEventListener("scroll", partir);
  window.addEventListener("resize", () => lupa.open && partir());

  // ---------------------------------------------------------- descarga
  // La última versión publicada trae un instalador por sistema (EstudioImagen-Setup.exe y
  // EstudioImagen-Linux.deb): el botón de la portada descarga con un clic el del
  // visitante. «Ver versiones» lleva a la página de GitHub con todas.
  const lista = document.querySelector(".js-archivos");
  const todas = document.querySelector(".js-todas");
  const otros = document.querySelector(".js-otros");
  const otrosLista = document.querySelector(".js-otros-lista");
  const botonPortada = document.querySelector(".js-descargar");
  todas.href = paginaVersiones;

  // ¿El visitante usa Linux en un ordenador? (Android también dice «Linux»)
  const esLinux = /Linux|X11/.test(navigator.userAgent) && !/Android|CrOS/.test(navigator.userAgent);

  // Instrucciones de Windows o de Linux
  const sistemas = document.querySelector(".js-sistemas");
  function verInstrucciones(sistema) {
    document.querySelectorAll(".js-instrucciones").forEach((e) => (e.hidden = e.dataset.sistema !== sistema));
    sistemas.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.sistema === sistema));
  }
  sistemas.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) verInstrucciones(b.dataset.sistema);
  });

  const tamano = (bytes) =>
    bytes >= 1024 ** 3
      ? (bytes / 1024 ** 3).toFixed(1).replace(".", ",") + " GB"
      : bytes >= 1024 ** 2
        ? Math.round(bytes / 1024 ** 2) + " MB"
        : Math.max(1, Math.round(bytes / 1024)) + " KB";

  // Sin versión publicada no se enseña «Ver versiones»: en GitHub solo habría el código de la web.
  function sinVersion(texto, conTesters) {
    lista.innerHTML = "";
    todas.hidden = true;
    otros.hidden = true;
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

  // Un botón por archivo: nombre y tamaño. La huella SHA-256 (la calcula GitHub) va solo bajo las piezas
  // .bin de versiones antiguas; la del instalador se muestra en «Comprobar la descarga».
  function botonArchivo(a, principal, conHuella, texto) {
    const li = document.createElement("li");
    const enlace = document.createElement("a");
    enlace.className = "boton" + (principal ? " principal" : "");
    enlace.href = a.browser_download_url;
    enlace.dataset.archivo = a.name;
    enlace.innerHTML = `<span></span><span class="tam">${tamano(a.size)}</span>`;
    enlace.firstChild.textContent = texto || (principal ? "Descargar " : "") + a.name;
    li.appendChild(enlace);
    if (conHuella && a.digest && a.digest.startsWith("sha256:") && !a.name.endsWith(".txt")) {
      const h = document.createElement("span");
      h.className = "huella";
      h.title = "Huella SHA-256 (para comprobar la descarga)";
      h.textContent = "SHA-256: " + a.digest.slice(7);
      li.appendChild(h);
    }
    return li;
  }

  fetch(`https://api.github.com/repos/${C.repo}/releases/latest`, { cache: "no-store", headers: { Accept: "application/vnd.github+json" } })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((v) => {
      const version = (v.name || v.tag_name || "").match(/v\d+(\.\d+)*/);
      if (version) document.querySelectorAll(".js-version").forEach((e) => (e.textContent = version[0]));
      const fecha = new Date(v.published_at);
      document.querySelector(".js-fecha").textContent =
        "Publicada el " + fecha.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
      const archivos = (v.assets || []).slice().sort((a, b) => a.name.localeCompare(b.name));
      // El instalador (.exe) y, en versiones antiguas, sus piezas .bin; el resto va a «Otros archivos»
      const instalador = archivos.filter((a) => a.name.endsWith(".exe") || a.name.endsWith(".bin"))
        .sort((a, b) => (b.name.endsWith(".exe") - a.name.endsWith(".exe")));
      const deb = archivos.find((a) => a.name.endsWith(".deb"));
      const resto = archivos.filter((a) => !instalador.includes(a) && a !== deb);
      if (!instalador.length) return sinVersion("Esta versión todavía no tiene archivos. Vuelve a mirar en unos minutos.");
      lista.innerHTML = "";
      todas.hidden = false;
      const conPiezas = instalador.length > 1;
      const paraLinux = Boolean(deb) && esLinux;
      instalador.forEach((a, i) => lista.appendChild(
        botonArchivo(a, i === 0 && !paraLinux, conPiezas, conPiezas ? "" : "Descargar para Windows (.exe)")));
      if (deb) {
        const li = botonArchivo(deb, paraLinux, false, "Linux, experimental (.deb)");
        if (paraLinux) lista.prepend(li);
        else lista.append(li);
        sistemas.hidden = false;
        if (paraLinux) verInstrucciones("linux");
        if (deb.digest && deb.digest.startsWith("sha256:")) {
          document.querySelector(".js-huella-linux").textContent = deb.digest.slice(7);
          document.querySelectorAll(".js-huella-bloque-linux").forEach((e) => (e.hidden = false));
        }
      }
      if (!conPiezas && instalador[0].digest && instalador[0].digest.startsWith("sha256:")) {
        document.querySelector(".js-huella").textContent = instalador[0].digest.slice(7).toUpperCase();
        document.querySelectorAll(".js-huella-bloque").forEach((e) => (e.hidden = false));
      }
      if (conPiezas) {
        const li = document.createElement("li");
        li.className = "nota";
        li.textContent = "Descarga todos estos archivos y guárdalos juntos en la misma carpeta: el instalador necesita sus piezas .bin.";
        lista.appendChild(li);
      }
      otrosLista.innerHTML = "";
      resto.forEach((a) => otrosLista.appendChild(botonArchivo(a, false)));
      otros.hidden = !resto.length;
      // Portada: descarga directa si el instalador es un único archivo
      if (!conPiezas && botonPortada) {
        const elegido = paraLinux ? deb : instalador[0];
        botonPortada.href = elegido.browser_download_url;
        botonPortada.dataset.archivo = elegido.name;
        botonPortada.textContent = `Descargar para ${paraLinux ? "Linux" : "Windows"} · ${tamano(elegido.size)}`;
        if (deb) {
          const otro = document.querySelector(".js-otro-sistema");
          otro.firstChild.textContent = paraLinux ? "También para Windows" : "También para Linux (experimental)";
          otro.firstChild.addEventListener("click", () => verInstrucciones(paraLinux ? "windows" : "linux"));
          otro.hidden = false;
        }
        botonPortada.title = `${elegido.name} (${version ? version[0] : "última versión"})`;
        // la descarga empieza sola; además se baja a «Cómo instalarlo»
        botonPortada.addEventListener("click", () =>
          setTimeout(() => document.getElementById("descargar").scrollIntoView({ behavior: "smooth" }), 300));
      }
    })
    .catch((estado) =>
      estado === 404
        ? sinVersion("Todavía no hay ninguna versión pública para descargar.", true)
        : sinVersion("No se ha podido consultar la última versión. Vuelve a cargar la página dentro de un rato."));

  // ---------------------------------------------------------- contador de descargas
  // GitHub cuenta cuántas veces se ha descargado cada archivo publicado. Se suman los instaladores
  // (.exe y .deb) de todas las versiones; las piezas .bin de versiones antiguas no, para no contar doble.
  fetch(`https://api.github.com/repos/${C.repo}/releases?per_page=100`, { cache: "no-store", headers: { Accept: "application/vnd.github+json" } })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((versiones) => {
      const total = versiones.filter((v) => !v.draft)
        .flatMap((v) => v.assets || []).filter((a) => /\.(exe|deb)$/.test(a.name))
        .reduce((suma, a) => suma + (a.download_count || 0), 0);
      if (total < 1) return;
      const e = document.querySelector(".js-descargas");
      e.textContent = `Descargado ${total.toLocaleString("es-ES")} ${total === 1 ? "vez" : "veces"}`;
      e.hidden = false;
    })
    .catch(() => {});   // sin contador si GitHub no responde: no es importante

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
    // cuenta también las descargas (clic en cada archivo, también en el botón de la portada) como eventos
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[data-archivo]");
      if (a && window.goatcounter && window.goatcounter.count)
        window.goatcounter.count({ path: "descarga: " + a.dataset.archivo, event: true });
    });
  }
})();
