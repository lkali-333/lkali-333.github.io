/* Les réglages du visiteur (thème, clair/sombre, lecteur, langue).
   Chargé en premier pour que la page s'affiche directement avec les bonnes couleurs. */
window.Reglages = (() => {
  // Ce que voit quelqu'un qui n'a rien réglé
  const DEFAUT = { mode: "dark", theme: "mint", perso: "#ff7ac8", lecteur: "floating", transparence: 30, flou: true, anim: !matchMedia("(prefers-reduced-motion: reduce)").matches, langue: "en" };
  // Pour chaque thème : la couleur des boutons, et la teinte du fond
  const THEMES = {
    mint: ["#b4f2c9", ""],
    violet: ["#cf9bff", "#8a2fe0"],
    ocean: ["#5ce6ee", "#0a6fd0"],
    cherry: ["#ff8f8f", "#d0102c"],
    sun: ["#ffe14d", "#e08a00"],
  };
  const racine = document.documentElement;
  const systeme = matchMedia("(prefers-color-scheme: light)");
  const etat = { ...DEFAUT };

  const valable = {
    mode: (v) => ["auto", "light", "dark"].includes(v),
    theme: (v) => v === "custom" || Object.hasOwn(THEMES, v),
    perso: (v) => /^#[0-9a-f]{6}$/i.test(v),
    lecteur: (v) => ["floating", "bar", "mini"].includes(v),
    transparence: (v) => Number.isFinite(v) && v >= 0 && v <= 80,
    flou: (v) => typeof v === "boolean",
    anim: (v) => typeof v === "boolean",
    langue: (v) => /^[a-z]{2}$/.test(v),
  };
  const prendre = (o) => { for (const c in DEFAUT) if (o && c in o && valable[c](o[c])) etat[c] = o[c]; };
  try { prendre(JSON.parse(localStorage.getItem("reglages"))); } catch {}

  // Texte noir ou blanc sur la couleur choisie, selon ce qui se lit le mieux
  const contraste = (hex) => {
    const [r, v, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * v + 0.0722 * b > 0.18 ? "#0b0a12" : "#ffffff";
  };
  function appliquer() {
    const clair = etat.mode === "light" || (etat.mode === "auto" && systeme.matches);
    const [accent, teinte] = etat.theme === "custom" ? [etat.perso, etat.perso] : THEMES[etat.theme];
    racine.dataset.mode = clair ? "light" : "dark";
    racine.dataset.lecteur = etat.lecteur;
    racine.dataset.flou = etat.flou ? "oui" : "non";
    racine.dataset.anim = etat.anim ? "oui" : "non";
    racine.style.setProperty("--accent", accent);
    racine.style.setProperty("--sur-accent", contraste(accent));
    racine.style.setProperty("--teinte", teinte || (clair ? "#8a88b0" : "#000000"));
    racine.style.setProperty("--opaque", 100 - etat.transparence + "%");
  }
  function changer(o) {
    prendre(o);
    appliquer();
    try { localStorage.setItem("reglages", JSON.stringify(etat)); } catch {}
  }
  systeme.addEventListener("change", appliquer);
  appliquer();
  return { etat, THEMES, changer, reinitialiser: () => changer({ ...DEFAUT, langue: etat.langue }) };
})();
