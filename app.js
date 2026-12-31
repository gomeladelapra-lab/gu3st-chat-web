(() => {
  "use strict";
  const cfg = window.GU3ST_CONFIG || {};
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const el = (tag, text, cls) => {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };

  // En GitHub Pages el repositorio se deduce de la dirección.
  let { owner, repo } = cfg;
  if (location.hostname.endsWith(".github.io")) {
    owner = location.hostname.split(".")[0];
    repo = location.pathname.split("/").filter(Boolean)[0] || location.hostname;
    if (repo.endsWith(".html")) repo = location.hostname;
  }
  const releasesPage = `https://github.com/${owner}/${repo}/releases`;

  if (cfg.logo) {
    $$("img.logo").forEach(i => (i.src = cfg.logo));
    $('link[rel="icon"]').href = cfg.logo;
  }

  // Menú del celular
  const menu = $("#menu"), nav = $("#nav");
  const setMenu = open => { nav.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); };
  menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click", e => { if (e.target.tagName === "A") setMenu(false); });

  $("#year").textContent = new Date().getFullYear();

  // Capturas reales, si se configuraron
  if (cfg.capturas && cfg.capturas.length) {
    const box = $("#shots");
    box.replaceChildren(...cfg.capturas.map(c => {
      const f = el("figure"), i = el("img");
      i.src = c.src; i.alt = c.texto || "Captura de GU3ST CHAT"; i.loading = "lazy";
      f.append(i, el("figcaption", c.texto));
      return f;
    }));
  }

  // Contacto: solo lo configurado
  const contacts = $("#contacts");
  const link = (text, href) => {
    const a = el("a", text); a.href = href; a.rel = "noopener";
    contacts.append(a);
  };
  if (cfg.email) link("Escribir por email", `mailto:${cfg.email}?subject=${encodeURIComponent("Soporte GU3ST CHAT")}`);
  if (cfg.whatsapp) link("WhatsApp", `https://wa.me/${String(cfg.whatsapp).replace(/\D/g, "")}`);
  link("Reportar un problema (GitHub)", `https://github.com/${owner}/${repo}/issues/new`);

  // Versiones
  const date = d => new Date(d).toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" });
  const size = b => (b / 1048576).toLocaleString("es-AR", { maximumFractionDigits: 1 }) + " MB";
  const apkOf = r => (r.assets || []).find(a => a.name.toLowerCase().endsWith(".apk") && a.state === "uploaded");
  const status = text => $$(".status").forEach(s => (s.textContent = text));

  function notes(body, box) {
    let list = null;
    String(body || "").split(/\r?\n/).forEach(raw => {
      const line = raw.trim();
      if (!line) return;
      const clean = line.replace(/\*\*|`/g, "");
      if (line.startsWith("#")) { box.append(el("h4", clean.replace(/^#+\s*/, ""))); list = null; }
      else if (/^[-*]\s+/.test(line)) {
        if (!list) box.append((list = el("ul")));
        list.append(el("li", clean.replace(/^[-*]\s+/, "")));
      } else { box.append(el("p", clean)); list = null; }
    });
  }

  function render(all) {
    const releases = all.filter(r => !r.draft).sort((a, b) => new Date(b.published_at) - new Date(a.published_at));
    const current = releases.find(r => !r.prerelease && apkOf(r)) || releases.find(apkOf);
    const box = $("#releases");
    if (!releases.length) {
      box.replaceChildren(el("p", "Todavía no hay versiones publicadas.", "empty"));
    } else {
      box.replaceChildren(...releases.map(r => {
        const card = el("article", "", "release");
        const title = "Versión " + r.tag_name.replace(/^v/i, "") + (r.prerelease ? " (beta)" : "");
        const time = el("time", date(r.published_at)); time.dateTime = r.published_at;
        card.append(el("h3", title), time);
        notes(r.body, card);
        const apk = apkOf(r);
        if (apk) {
          const a = el("a", `Descargar APK (${size(apk.size)})`); a.href = apk.browser_download_url;
          const p = el("p"); p.append(a); card.append(p);
        }
        return card;
      }));
    }
    if (!current) {
      status("La descarga estará disponible cuando se publique el APK.");
      return;
    }
    const apk = apkOf(current);
    $$(".download").forEach(a => { a.href = apk.browser_download_url; a.removeAttribute("aria-disabled"); });
    const version = current.tag_name.replace(/^v/i, "");
    $("#v").textContent = version + (current.prerelease ? " beta" : "");
    $("#size").textContent = size(apk.size);
    $("#date").textContent = date(apk.updated_at);
    $(".meta").hidden = false;
    status("Para Android 8.0 o superior.");
  }

  fetch(`https://api.github.com/repos/${owner}/${repo}/releases?per_page=30`, { headers: { Accept: "application/vnd.github+json" } })
    .then(r => { if (r.status === 404) return []; if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(render)
    .catch(() => {
      status("No pudimos consultar la última versión. Probá de nuevo en un rato.");
      const a = el("a", "Ver las versiones en GitHub"); a.href = releasesPage;
      const p = el("p", "", "empty"); p.append(a);
      $("#releases").replaceChildren(p);
    });

  // Animaciones de aparición
  if ("IntersectionObserver" in window) {
    document.documentElement.classList.add("js");
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); }
    }), { threshold: 0.1 });
    $$(".reveal").forEach(e => io.observe(e));
  }

  // Fondo tecnológico: red de puntos
  const c = $("#bg"), x = c.getContext("2d");
  if (!x || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let pts = [], w, h;
  const resize = () => {
    w = c.width = innerWidth; h = c.height = innerHeight;
    pts = Array.from({ length: Math.min(70, Math.round(w * h / 18000)) }, () =>
      ({ x: Math.random() * w, y: Math.random() * h, a: (Math.random() - .5) * .35, b: (Math.random() - .5) * .35 }));
  };
  const draw = () => {
    x.clearRect(0, 0, w, h);
    pts.forEach((p, i) => {
      p.x = (p.x + p.a + w) % w; p.y = (p.y + p.b + h) % h;
      x.fillStyle = "#E50914"; x.fillRect(p.x, p.y, 2, 2);
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(p.x - pts[j].x, p.y - pts[j].y);
        if (d < 130) {
          x.strokeStyle = `rgba(229,9,20,${(1 - d / 130) * .35})`;
          x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(pts[j].x, pts[j].y); x.stroke();
        }
      }
    });
    requestAnimationFrame(draw);
  };
  addEventListener("resize", resize);
  resize(); draw();
})();
