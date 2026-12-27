/* Le moteur du site. Pas besoin d'y toucher : tout s'ajoute dans contenu.js */
{
  const $ = (id) => document.getElementById(id);
  const zone = $("contenu"), lecteur = $("lecteur"), panneau = $("reglages");
  const R = window.Reglages;

  // ---------- Langues ----------
  const CLES = "dernier|ecouter|pause|lecture|clips|sons|avant|lives|prochaines|billets|infos|video|shotgun|avec|extrait|titres|sur|retour|precedent|suivant|avancer|volume|couper|remettre|fermer|refuse|reglages|apparence|auto|clair|sombre|theme|perso|lecteur|flottant|barre|mini|transparence|flou|langue|defaut|anim".split("|");
  const ANGLAIS = "Latest project|Listen|Pause|Play|Videos|Tracks|Earlier projects|Past shows|Upcoming shows|Tickets|Info|Video|My dates on Shotgun|With {x}|From {x}|{n} tracks|{i} of {n}|Back|Previous|Next|Seek|Volume|Mute|Unmute|Close|SoundCloud can't play this track here|Settings|Appearance|Auto|Light|Dark|Theme|Custom color|Player|Floating|Bar|Mini|Transparency|Blur|Language|Reset|Animations";
  const NOMS_LANGUES = { en: "English", fr: "Français", es: "Español", pt: "Português", de: "Deutsch", it: "Italiano", nl: "Nederlands", pl: "Polski", ro: "Română", sv: "Svenska", tr: "Türkçe", ru: "Русский", uk: "Українська", ar: "العربية", hi: "हिन्दी", id: "Indonesia", vi: "Tiếng Việt", ja: "日本語", ko: "한국어", zh: "中文" };
  let langue = "en", mots = {}, formatDate, formatListe;

  const t = (cle, v = {}) => (mots[cle] || cle).replace(/\{(\w)\}/g, (_, k) => v[k] ?? "");
  function poserLangue(l) {
    const texte = l === "en" ? ANGLAIS : window.LANGUES?.[l];
    langue = texte ? l : "en";
    (texte || ANGLAIS).split("|").forEach((m, i) => { mots[CLES[i]] = m; });
    const code = langue === "en" ? "en-GB" : langue;
    formatDate = new Intl.DateTimeFormat(code, { day: "numeric", month: "short", year: "numeric" });
    formatListe = new Intl.ListFormat(code, { type: "conjunction" });
    document.documentElement.lang = langue;
    document.documentElement.dir = langue === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-t]").forEach((e) => { e.textContent = t(e.dataset.t); });
    document.querySelectorAll("[data-label]").forEach((e) => { e.setAttribute("aria-label", t(e.dataset.label)); e.title = t(e.dataset.label); });
  }
  let fichierLangues;
  const chargerLangues = () => fichierLangues ||= new Promise((ok) => {
    const s = document.createElement("script");
    s.src = "langues.js";
    s.onload = s.onerror = ok;
    document.head.append(s);
  });
  async function choisirLangue(l) {
    if (l !== "en") await chargerLangues();
    poserLangue(l);
  }

  // ---------- Outils ----------
  const COULEURS = ["#a64fd0", "#3fd9e6", "#d8302c", "#5250f5", "#ffdf1f", "#3f9a58", "#b4f2c9"];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const lienSur = (u) => (/^(https?:|mailto:|images\/|#)/i.test(u) ? u : "#");
  const estSoundcloud = (u) => /^https:\/\/soundcloud\.com\//.test(u || "");
  const youtube = (u) => (/^https:\/\/(?:www\.youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(u || "") || [])[1];
  const slug = (e) =>
    e.date + "-" + e.titre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const dateLue = (d) => { const [a, m, j] = d.split("-").map(Number); return formatDate.format(new Date(a, m - 1, j)); };
  const auj = new Date();
  const aujourdhui = [auj.getFullYear(), String(auj.getMonth() + 1).padStart(2, "0"), String(auj.getDate()).padStart(2, "0")].join("-");
  const aVenir = (e) => e.type === "live" && e.date >= aujourdhui;

  // Les petites infos sous un titre, dans la langue du visiteur
  const traduit = (x) => (x && typeof x === "object" ? x[langue] || x.en || Object.values(x)[0] : x);
  const details = (e) => [
    e.format,
    e.titres && t("titres", { n: e.titres }),
    e.avec && t("avec", { x: formatListe.format(e.avec) }),
    e.prod && "Prod " + e.prod,
    e.extrait && t("extrait", { x: e.extrait }),
    traduit(e.texte),
  ].filter(Boolean).join(" · ");

  // Mini-markdown pour les articles : titres, listes, gras, italique, liens, images
  const enLigne = (x) =>
    esc(x)
      .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, a, u) => `<img src="${lienSur(u)}" alt="${a}" loading="lazy">`)
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, a, u) => `<a href="${lienSur(u)}">${a}</a>`)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>");
  const markdown = (txt) =>
    txt.trim().split(/\r?\n\s*\r?\n/).map((b) => {
      if (b.startsWith("## ")) return `<h2>${enLigne(b.slice(3))}</h2>`;
      const lignes = b.split(/\r?\n/);
      if (lignes.every((l) => l.startsWith("- "))) return `<ul>${lignes.map((l) => `<li>${enLigne(l.slice(2))}</li>`).join("")}</ul>`;
      return `<p>${lignes.map(enLigne).join("<br>")}</p>`;
    }).join("");

  // ---------- Affichage ----------
  // Ton image si tu en as mis une, sinon une forme 3D. Le numéro part du plus ancien,
  // comme ça une entrée garde sa forme quand tu en ajoutes une plus récente.
  const visuel = (e) => {
    if (e.image) return `<img src="${esc(lienSur(e.image))}" alt="" loading="lazy" decoding="async">`;
    const n = e.numero;
    return `<svg viewBox="0 0 200 200" aria-hidden="true"><g filter="url(#relief)"><g transform="rotate(${(n * 67) % 360} 100 100)"><use href="#p${n % 6}" fill="${COULEURS[n % 7]}"/></g></g></svg>`;
  };
  const tuile = (e) => {
    const infos = details(e);
    const dedans = `${visuel(e)}<h3 translate="no">${esc(e.titre)}</h3><span>${dateLue(e.date)}${infos ? "<br>" + esc(infos) : ""}</span>`;
    const titre = `data-titre="${esc(e.titre)}"`;
    if (estSoundcloud(e.lien)) return `<button class="tuile" type="button" data-son="${esc(e.lien)}" ${titre}>${dedans}</button>`;
    if (youtube(e.lien)) return `<a class="tuile" href="${esc(e.lien)}" data-clip="${youtube(e.lien)}" ${titre} target="_blank" rel="noopener">${dedans}</a>`;
    if (e.lien) return `<a class="tuile" href="${esc(lienSur(e.lien))}" target="_blank" rel="noopener">${dedans}</a>`;
    return `<div class="tuile">${dedans}</div>`;
  };
  const billet = (e) => {
    const texte = traduit(e.texte);
    const dedans = `<span class="date">${dateLue(e.date)}</span><h3>${esc(e.titre)}</h3>${texte ? `<p>${esc(texte)}</p>` : ""}`;
    return e.article ? `<a class="billet" href="#/article/${slug(e)}">${dedans}</a>` : `<div class="billet">${dedans}</div>`;
  };
  const concert = (e) => {
    const mot = t(aVenir(e) ? "billets" : /instagram|youtu/.test(e.lien) ? "video" : "infos");
    const dedans = `<span class="date">${dateLue(e.date)}</span><h3 translate="no">${esc(e.titre)}</h3><span class="lieu" translate="no">${esc(e.lieu)}</span>`;
    return e.lien ? `<a class="concert" href="${esc(lienSur(e.lien))}" target="_blank" rel="noopener">${dedans}<span class="${aVenir(e) ? "gonfle" : "mot"}">${mot}</span></a>` : `<div class="concert">${dedans}</div>`;
  };
  const section = (titre, dedans) => (dedans ? `<section><h2>${titre}</h2>${dedans}</section>` : "");
  const grille = (l, classe = "") => l.length && `<div class="grille ${classe}">${l.map(tuile).join("")}</div>`;

  // Montre quel son est en cours, et change "Listen" en "Pause"
  const marquer = () =>
    zone.querySelectorAll("[data-son]").forEach((b) => {
      const actif = b.dataset.son === enCours;
      b.classList.toggle("active", actif);
      const mot = b.querySelector(".ecrit");
      if (mot) mot.textContent = t(actif && enLecture ? "pause" : "ecouter");
    });

  // Quand un son joue, les formes de la page bougent plus vite
  const rythme = () => {
    document.body.classList.toggle("en-musique", enLecture);
    document.querySelectorAll(".formes > *, .pics").forEach((f) => f.getAnimations().forEach((a) => {
      if (a.animationName === "flotter" || a.animationName === "tourner") a.updatePlaybackRate(enLecture ? 4 : 1);
    }));
  };
  // Les blocs arrivent quand on descend dessus, une seule fois
  const guetteur = new IntersectionObserver((vus) => {
    let n = 0;
    vus.forEach((v) => {
      if (!v.isIntersecting) return;
      v.target.style.setProperty("--i", n++);
      v.target.classList.replace("attend", "arrive");
      guetteur.unobserve(v.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  const reveler = () => {
    if (!R.etat.anim) return;
    zone.querySelectorAll("section > h2, .tuile, .concert, .billet, .une > *").forEach((e) => { e.classList.add("attend"); guetteur.observe(e); });
  };
  // Bannière hors de l'écran : ses animations se mettent en pause
  new IntersectionObserver(([v]) => document.body.classList.toggle("loin", !v.isIntersecting)).observe(document.querySelector("header"));

  function afficher() {
    const [page, id] = location.hash.replace(/^#\/?/, "").split("/");
    const liste = [...ENTREES].sort((a, b) => a.date.localeCompare(b.date)).map((e, i) => ({ ...e, numero: i })).reverse();
    const article = page === "article" && liste.find((e) => e.article && slug(e) === id);
    if (article) {
      document.title = article.titre + " · Lkali###";
      zone.innerHTML = `<div class="article"><a href="#/">${t("retour")}</a><h1>${esc(article.titre)}</h1>
        <span class="date">${dateLue(article.date)}</span>
        ${article.image ? `<p><img src="${esc(lienSur(article.image))}" alt=""></p>` : ""}${markdown(article.article)}</div>`;
      return;
    }
    document.title = "Lkali###";
    const une = liste.find((e) => e.type === "projet");
    const de = (type) => liste.filter((e) => e.type === type && e !== une && !aVenir(e));
    const passes = de("live").map(concert).join("");
    zone.innerHTML =
      (une ? `<section class="une"><div><h1 translate="no">${esc(une.titre)}</h1><p>${[t("dernier"), dateLue(une.date), esc(details(une))].filter(Boolean).join(" · ")}</p>
        ${estSoundcloud(une.lien) ? `<button class="etoile" type="button" data-son="${esc(une.lien)}"><svg class="pics" viewBox="162 217 700 700" aria-hidden="true"><use href="#b-pics"/></svg><svg class="corps" viewBox="100 215 824 650" aria-hidden="true"><use href="#b-corps"/></svg><span class="ecrit"></span></button>` : ""}</div>${visuel(une)}</section>` : "") +
      section(t("prochaines"), liste.filter(aVenir).reverse().map(concert).join("")) +
      section(t("clips"), grille(de("clip"), "clips")) +
      section(t("sons"), grille(de("son"))) +
      section(t("avant"), grille(de("projet"))) +
      section(t("lives"), passes && passes + `<a class="plus" href="https://shotgun.live/fr/artists/lkali" target="_blank" rel="noopener">${t("shotgun")}</a>`) +
      section("Blog", de("blog").map(billet).join(""));
    marquer();
    surveillerClips();
  }

  // ---------- Machine à sous ----------
  // Un clic sur ### lance les rouleaux. Une fois sur 333, ils restent figés : rien d'autre ne se passe.
  // Jamais aux 2 premiers essais, 1 chance sur 8 ensuite, et d'office au 10e.
  const machine = $("dieses"), rouleaux = [...machine.querySelectorAll("b")];
  const SYMBOLES = ["#", "7", "$", "?", "8", "3", "0", "6", "9"];
  const hasard = (l) => l[Math.floor(Math.random() * l.length)];
  let essais = 0, affiche = ["#", "#", "#"], tourne = false;

  function tirage() {
    essais++;
    if (essais >= 10 || (essais > 2 && Math.random() < 1 / 8)) return ["3", "3", "3"];
    const rate = SYMBOLES.filter((s) => s !== "3");
    if (Math.random() < 0.35) return ["3", "3", hasard(rate)]; // raté de peu
    return [hasard(SYMBOLES), hasard(rate), hasard(SYMBOLES)];
  }
  const poser = (b, l) => b.replaceChildren(...l.map((s) => Object.assign(document.createElement("em"), { textContent: s })));

  async function lancer() {
    if (tourne) return;
    tourne = true;
    const resultat = tirage(), suspense = resultat[0] === "3" && resultat[1] === "3";
    if (R.etat.anim) {
      machine.classList.add("tourne");
      await Promise.all(rouleaux.map((b, i) => {
        const duree = 800 + i * 380 + (i === 2 && suspense ? 1100 : 0), n = Math.round(duree / 65);
        // Le symbole en trop à la fin se voit quand le rouleau dépasse un peu avant de se caler
        const bande = [affiche[i], ...Array.from({ length: n - 1 }, () => hasard(SYMBOLES)), resultat[i], hasard(SYMBOLES)];
        poser(b, bande);
        return b.animate([{ transform: "translateY(0)" }, { transform: `translateY(${-n * 1.1}em)` }], { duration: duree, easing: "cubic-bezier(.2, .7, .3, 1.02)", fill: "forwards" })
          .finished.then((a) => { poser(b, [resultat[i]]); a.cancel(); });
      }));
      machine.classList.remove("tourne");
    } else rouleaux.forEach((b, i) => poser(b, [resultat[i]]));
    affiche = resultat;
    machine.setAttribute("aria-label", resultat.join(""));
    if (resultat.join("") === "333") machine.classList.add("fige");
    else tourne = false;
  }

  machine.addEventListener("click", lancer);

  // ---------- Clips ----------
  // Ils se lancent sur la page. En ouvrant le fichier sans site en ligne, YouTube
  // refuse les vidéos intégrées : dans ce cas le lien ouvre simplement YouTube.
  const fermerClips = () => zone.querySelectorAll("iframe.video").forEach((v) => v.replaceWith(v.miniature));
  zone.addEventListener("click", (ev) => {
    const a = ev.target.closest("[data-clip]");
    if (!a) return;
    if (pret && enLecture) widget.pause();
    const img = a.querySelector("img, svg");
    finApercu();
    if (!img || !location.protocol.startsWith("http") || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    ev.preventDefault();
    fermerClips();
    const f = document.createElement("iframe");
    f.className = "video";
    f.title = a.dataset.titre;
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.referrerPolicy = "strict-origin-when-cross-origin";
    f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.clip}?autoplay=1`;
    f.miniature = img;
    img.replaceWith(f);
  });

  // Aperçu d'un clip : 3 images tirées de la vidéo défilent dans la vignette. Elles viennent
  // de YouTube, seulement au moment où on en a besoin, donc ça marche tout seul pour un nouveau clip.
  let apercu = null;
  function finApercu() {
    if (!apercu) return;
    clearTimeout(apercu.attente);
    clearInterval(apercu.defile);
    apercu.cadre?.remove();
    apercu = null;
  }
  const chargerImage = async (id, n) => {
    for (const taille of ["maxres", "hq"]) {
      const i = new Image();
      i.alt = "";
      i.referrerPolicy = "no-referrer";
      i.src = `https://i.ytimg.com/vi/${id}/${taille}${n}.jpg`;
      try { await i.decode(); if (i.naturalWidth > 120) return i; } catch {} // 120 = image vide de YouTube
    }
  };
  function debutApercu(a) {
    finApercu();
    if (!R.etat.anim || a.querySelector("iframe")) return;
    const moi = apercu = { lien: a };
    moi.attente = setTimeout(async () => {
      const images = (await Promise.all([1, 2, 3].map((n) => chargerImage(a.dataset.clip, n)))).filter(Boolean);
      if (apercu !== moi || !images.length) return;
      moi.cadre = document.createElement("div");
      moi.cadre.className = "apercu";
      moi.cadre.append(...images);
      a.append(moi.cadre);
      let n = 0;
      const suivante = () => { images.forEach((i, k) => i.classList.toggle("vue", k === n % images.length)); n++; };
      moi.cadre.getBoundingClientRect(); // pour que la première image arrive en fondu
      suivante();
      moi.defile = setInterval(suivante, 900);
    }, 150);
  }
  // PC : au survol
  zone.addEventListener("pointerover", (ev) => {
    const a = ev.pointerType === "mouse" && ev.target.closest("[data-clip]");
    if (a && apercu?.lien !== a) debutApercu(a);
  });
  zone.addEventListener("pointerout", (ev) => { if (ev.pointerType === "mouse" && apercu && !apercu.lien.contains(ev.relatedTarget)) finApercu(); });
  // Téléphone : quand le clip passe au milieu de l'écran (sauf en mode économie de données)
  const centre = new IntersectionObserver((vus) => vus.forEach((v) => {
    if (v.isIntersecting) debutApercu(v.target);
    else if (apercu?.lien === v.target) finApercu();
  }), { rootMargin: "-45% 0px -45% 0px" });
  const surveillerClips = () => {
    finApercu();
    centre.disconnect();
    if (matchMedia("(hover: none)").matches && !navigator.connection?.saveData) zone.querySelectorAll("[data-clip]").forEach((a) => centre.observe(a));
  };

  // ---------- Pochette à déplacer ----------
  // On la prend, on la pose où on veut. Double-clic : elle retourne à sa place.
  zone.addEventListener("pointerdown", (ev) => {
    const p = ev.target.closest(".une > :is(img, svg)");
    if (!p || ev.button) return;
    const ici = p.getBoundingClientRect(), cadre = zone.getBoundingClientRect(), pos = p.pos || { x: 0, y: 0 };
    const depart = { x: ev.clientX, y: ev.clientY + scrollY }, bord = 60;
    // Un bout de la pochette reste toujours attrapable dans la page
    const min = { x: pos.x - ici.right + bord, y: pos.y - ici.bottom + cadre.top + bord }, max = { x: pos.x + document.documentElement.clientWidth - ici.left - bord, y: pos.y + cadre.bottom - ici.top - bord };
    let penche = 0, avant = ev.clientX;
    p.setPointerCapture(ev.pointerId);
    p.classList.add("tenue");
    const placer = () => { p.style.transform = `translate(${p.pos.x}px, ${p.pos.y}px) rotate(${penche}deg)`; };
    const bouger = (e) => {
      p.pos = { x: Math.min(max.x, Math.max(min.x, pos.x + e.clientX - depart.x)), y: Math.min(max.y, Math.max(min.y, pos.y + e.clientY + scrollY - depart.y)) };
      if (R.etat.anim) penche = Math.max(-14, Math.min(14, penche * 0.8 + (e.clientX - avant) * 0.5));
      avant = e.clientX;
      placer();
    };
    const lacher = () => {
      p.removeEventListener("pointermove", bouger);
      p.classList.remove("tenue");
      penche = 0;
      if (p.pos) placer();
    };
    p.addEventListener("pointermove", bouger);
    p.addEventListener("lostpointercapture", lacher, { once: true });
  });
  zone.addEventListener("dragstart", (ev) => { if (ev.target.closest(".une")) ev.preventDefault(); });
  zone.addEventListener("dblclick", (ev) => {
    const p = ev.target.closest(".une > :is(img, svg)");
    if (p) { p.pos = null; p.style.transform = ""; }
  });

  // ---------- Lecteur ----------
  // Le son vient du widget SoundCloud, caché : ce sont nos boutons qui le pilotent.
  // Il ne se charge qu'au premier clic. S'il ne répond pas, on montre le lecteur SoundCloud normal.
  let enCours = "", widget = null, pret = false, enLecture = false, duree = 0, glisse = false, rang = 0, total = 1, tic = -1;
  let volume = 80, avantMuet = 80;
  try { const v = parseInt(localStorage.getItem("volume"), 10); if (v >= 0 && v <= 100) volume = v; } catch {}

  const estAlbum = (u) => u.includes("/sets/");
  const temps = (ms) => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  const sonsDuSite = () => ENTREES.filter((e) => e.type === "son" && estSoundcloud(e.lien)).sort((a, b) => b.date.localeCompare(a.date));
  const remplir = (barre) => barre.style.setProperty("--p", (100 * (barre.value - barre.min)) / (barre.max - barre.min || 1) + "%");
  const etiquette = (id, cle) => { $(id).setAttribute("aria-label", t(cle)); $(id).title = t(cle); };

  function dessiner() {
    lecteur.classList.toggle("lit", enLecture);
    lecteur.classList.toggle("muet", !volume);
    etiquette("l-play", enLecture ? "pause" : "lecture");
    etiquette("l-muet", volume ? "couper" : "remettre");
    $("l-volume").value = volume;
    remplir($("l-volume"));
    const sons = sonsDuSite(), i = sons.findIndex((e) => e.lien === enCours), album = estAlbum(enCours);
    $("l-avant").disabled = album ? rang <= 0 : i <= 0;
    $("l-apres").disabled = album ? rang >= total - 1 : i < 0 || i >= sons.length - 1;
    marquer();
    rythme();
  }
  // SoundCloud envoie la position très souvent : on ne redessine que 2 fois par seconde
  function position(ms, force) {
    const n = Math.floor(ms / 500);
    if (n === tic && !force) return;
    tic = n;
    const b = $("l-barre");
    b.max = duree || 1;
    $("l-duree").textContent = duree ? temps(duree) : "";
    if (glisse) return;
    b.value = ms;
    remplir(b);
    $("l-temps").textContent = temps(ms);
    b.setAttribute("aria-valuetext", temps(ms));
  }
  function secours() {
    if (!enCours) return;
    lecteur.classList.add("secours");
    $("l-cadre").removeAttribute("aria-hidden");
    $("l-cadre").tabIndex = 0;
  }
  function infos() {
    widget.getDuration((d) => { duree = d; });
    if (!estAlbum(enCours)) return;
    widget.getCurrentSound((s) => { if (s && estAlbum(enCours)) $("l-titre").textContent = s.title; });
    widget.getSounds((l) => widget.getCurrentSoundIndex((i) => {
      if (!estAlbum(enCours)) return;
      total = l.length;
      rang = i;
      const album = ENTREES.find((e) => e.lien === enCours);
      $("l-sous").textContent = (album ? album.titre + " · " : "") + t("sur", { i: i + 1, n: total });
      dessiner();
    }));
  }
  function brancher() {
    widget = SC.Widget($("l-cadre"));
    const E = SC.Widget.Events;
    widget.bind(E.READY, () => { pret = true; lecteur.classList.remove("secours"); widget.setVolume(volume); if (enCours) { widget.play(); infos(); } });
    widget.bind(E.PLAY, () => {
      if (!enCours) return widget.pause();
      fermerClips(); // jamais un clip et un son en même temps
      enLecture = true; widget.setVolume(volume); infos(); dessiner();
    });
    widget.bind(E.PAUSE, () => { enLecture = false; dessiner(); });
    widget.bind(E.PLAY_PROGRESS, (p) => { if (enCours) position(p.currentPosition); });
    widget.bind(E.FINISH, () => { if (!estAlbum(enCours)) changer(1); });
    widget.bind(E.ERROR, () => { $("l-sous").textContent = t("refuse"); });
  }
  function decrire() {
    const e = ENTREES.find((x) => x.lien === enCours) || { titre: "" };
    $("l-titre").textContent = e.titre;
    $("l-sous").textContent = details(e);
    $("l-cover").src = e.image ? lienSur(e.image) : "images/logo-petit.png";
  }
  function jouer(url) {
    enCours = url; enLecture = false; duree = 0; rang = 0; total = 1;
    decrire();
    $("l-lien").href = url;
    lecteur.hidden = false;
    document.body.classList.add("joue");
    position(0, true);
    dessiner();
    if (lecteur.classList.contains("secours") || !widget) $("l-cadre").src = `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%23a64fd0&auto_play=true&show_comments=false&hide_related=true`;
    else widget.load(url, { auto_play: true, show_comments: false, hide_related: true, callback: () => { widget.setVolume(volume); infos(); } });
    if (!widget && !$("api-sc")) {
      const s = document.createElement("script");
      s.id = "api-sc";
      s.src = "https://w.soundcloud.com/player/api.js";
      s.onload = brancher;
      s.onerror = secours;
      document.head.append(s);
      setTimeout(() => { if (!pret) secours(); }, 10000);
    }
  }
  function changer(sens) {
    if (estAlbum(enCours)) return sens > 0 ? widget.next() : widget.prev();
    const sons = sonsDuSite(), i = sons.findIndex((e) => e.lien === enCours);
    if (i >= 0 && sons[i + sens]) jouer(sons[i + sens].lien);
  }
  function regler(v) {
    volume = v;
    if (pret) widget.setVolume(v);
    try { localStorage.setItem("volume", v); } catch {}
    dessiner();
  }

  zone.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-son]");
    if (!b) return;
    if (b.dataset.son !== enCours) jouer(b.dataset.son);
    else if (pret) widget.toggle();
  });
  $("l-play").addEventListener("click", () => { if (pret) widget.toggle(); });
  $("l-avant").addEventListener("click", () => changer(-1));
  $("l-apres").addEventListener("click", () => changer(1));
  $("l-barre").addEventListener("input", (ev) => { glisse = true; remplir(ev.target); $("l-temps").textContent = temps(+ev.target.value); });
  $("l-barre").addEventListener("change", (ev) => { glisse = false; if (pret) widget.seekTo(+ev.target.value); });
  $("l-volume").addEventListener("input", (ev) => regler(+ev.target.value));
  $("l-muet").addEventListener("click", () => { if (volume) { avantMuet = volume; regler(0); } else regler(avantMuet || 80); });
  $("l-fermer").addEventListener("click", () => {
    enCours = ""; enLecture = false;
    if (pret) widget.pause(); else $("l-cadre").removeAttribute("src");
    lecteur.hidden = true;
    document.body.classList.remove("joue");
    dessiner();
  });

  // ---------- Panneau de réglages ----------
  $("r-themes").innerHTML = Object.entries(R.THEMES).map(([nom, [accent, teinte]]) =>
    `<label class="pastille" title="${nom}"><input type="radio" name="theme" value="${nom}" aria-label="${nom}"><span style="background:linear-gradient(135deg, ${accent} 50%, ${teinte || "#000"} 50%)"></span></label>`).join("") +
    `<label class="pastille" data-label-de="perso"><input type="radio" name="theme" value="custom"><span class="arc"></span></label>`;
  $("r-langue").innerHTML = Object.entries(NOMS_LANGUES).map(([c, n]) => `<option value="${c}" lang="${c}">${n}</option>`).join("");

  function montrerReglages() {
    for (const nom of ["mode", "theme", "lecteur"]) panneau.querySelectorAll(`[name=${nom}]`).forEach((i) => { i.checked = i.value === R.etat[nom]; });
    panneau.querySelector("[value=custom]").setAttribute("aria-label", t("perso"));
    $("r-perso").value = R.etat.perso;
    $("r-perso-ligne").hidden = R.etat.theme !== "custom";
    $("r-transparence").value = R.etat.transparence;
    remplir($("r-transparence"));
    $("r-flou").checked = R.etat.flou;
    $("r-anim").checked = R.etat.anim;
    $("r-langue").value = langue;
  }
  function ouvrirReglages(oui) {
    panneau.hidden = !oui;
    $("r-ouvrir").setAttribute("aria-expanded", oui);
    if (oui) { montrerReglages(); panneau.focus(); } else $("r-ouvrir").focus();
  }
  $("r-ouvrir").addEventListener("click", () => ouvrirReglages(panneau.hidden));
  $("l-reglages").addEventListener("click", () => ouvrirReglages(panneau.hidden));
  $("r-fermer").addEventListener("click", () => ouvrirReglages(false));
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && !panneau.hidden) ouvrirReglages(false); });
  document.addEventListener("pointerdown", (ev) => { if (!panneau.hidden && !ev.target.closest("#reglages, #r-ouvrir, #lecteur")) { panneau.hidden = true; $("r-ouvrir").setAttribute("aria-expanded", false); } });
  panneau.addEventListener("input", async (ev) => {
    const i = ev.target;
    if (i.id === "r-langue") {
      R.changer({ langue: i.value });
      await choisirLangue(i.value);
      afficher();
      if (enCours) { decrire(); if (pret) infos(); }
      dessiner();
    } else if (i.id === "r-perso") R.changer({ perso: i.value });
    else if (i.id === "r-transparence") R.changer({ transparence: +i.value });
    else if (i.id === "r-flou") R.changer({ flou: i.checked });
    else if (i.id === "r-anim") { R.changer({ anim: i.checked }); rythme(); }
    else R.changer({ [i.name]: i.value });
    montrerReglages();
  });
  $("r-defaut").addEventListener("click", () => { R.reinitialiser(); montrerReglages(); });

  // ---------- Démarrage ----------
  if (typeof ENTREES === "undefined") {
    zone.innerHTML = `<p class="vide">Il y a une faute de frappe dans contenu.js : sûrement une virgule ou un guillemet oublié dans ta dernière modif.</p>`;
  } else {
    choisirLangue(R.etat.langue).then(() => {
      afficher();
      reveler();
      addEventListener("hashchange", () => {
        afficher();
        rythme();
        if (scrollY > zone.offsetTop || location.hash.startsWith("#/article")) zone.scrollIntoView();
      });
    });
  }
}
