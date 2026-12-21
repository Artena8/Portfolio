// Test navigateur du sélecteur de profil (Hero + Top 3). Lancé par scripts/check.sh.
// Usage : node e2e-profile.mjs <origin>   (ex. http://127.0.0.1:4173/Portfolio)
import puppeteer from "puppeteer-core";

const ORIGIN = process.argv[2];
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, detail = "") => results.push(`${ok ? "✓" : "✗"} ${name}${detail ? ` — ${detail}` : ""}`);

async function newPage(motion) {
  const page = await browser.newPage();
  // Langue mémorisée = FR (le Chrome de test est en anglais : sinon la détection passe le site en EN)
  await page.evaluateOnNewDocument(() => localStorage.setItem("lang", "fr"));
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: motion }]);
  return page;
}

async function state(page) {
  return page.evaluate(() => {
    const hero = document.querySelector("#hero-title")?.closest("section");
    const panels = [...document.querySelectorAll("#top3-cartes > div")];
    const visible = panels.filter((d) => !d.hidden);
    return {
      pressed: [...document.querySelectorAll("#top3 [aria-pressed=true]")].map((b) => b.textContent.trim()),
      visiblePanel: visible.map((d) => d.querySelector("h3").textContent),
      typed: document.querySelector("#hero-title + p span[aria-hidden]")?.textContent,
      projetsHref: document.querySelector("header nav a[href*='projets']")?.getAttribute("href"),
      cardHref: visible[0]?.querySelector("article a")?.getAttribute("href"),
      heroHasSelector: Boolean(hero?.querySelector("[aria-pressed]")),
      heroText: hero?.textContent ?? "",
      photoAlt: hero?.querySelector("img")?.getAttribute("alt"),
      title: document.title,
      cardAnimation: visible[0] ? getComputedStyle(visible[0].querySelector("li")).animationName : null,
      top3Title: document.querySelector("#top3-title")?.textContent,
      top3TitleCentered: document.querySelector("#top3-title") ? getComputedStyle(document.querySelector("#top3-title")).textAlign : null,
      headerLogo: document.querySelector("header img")?.getAttribute("src"),
      heroFillsScreen: hero ? hero.getBoundingClientRect().height + document.querySelector("header").getBoundingClientRect().height >= window.innerHeight - 2 : false,
      continueHref: hero?.querySelector("a[href='#top3']")?.textContent.trim(),
      heroLinks: [...(hero?.querySelectorAll("a") ?? [])].map((a) => a.getAttribute("aria-label") || a.textContent.trim()),
    };
  });
}

const page = await newPage("no-preference");
const consoleErrors = [];
page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));

// 1. Lien reçu avec ?profil=ba
await page.goto(`${ORIGIN}/?profil=ba`, { waitUntil: "networkidle0" });
await sleep(3000);
let s = await state(page);
check("onglet : « Hélèna Chevalier »", s.title === "Hélèna Chevalier", s.title);
check("photo : texte alternatif", s.photoAlt === "Portrait d'Hélèna Chevalier", s.photoAlt);
check("badges : Linguaskill + PSPO I", s.heroText.includes("Linguaskill Business") && s.heroText.includes("PSPO I"));
check("Hero : pas de sélecteur de profil", !s.heroHasSelector);
check("Hero : occupe tout l'écran", s.heroFillsScreen);
check("Hero : flèche « Continuer » vers les projets", s.continueHref === "Continuer", s.continueHref);
check("Nav : logo de l'onglet", s.headerLogo?.endsWith("img/logo-hc-96.png"), s.headerLogo);
check("Top 3 : titre-question centré", s.top3Title === "Vous recrutez pour un poste de…" && s.top3TitleCentered === "center", `${s.top3Title} (${s.top3TitleCentered})`);
check("Hero : contact + LinkedIn + GitHub", ["Me contacter", "LinkedIn", "GitHub"].every((x) => s.heroLinks.includes(x)), s.heroLinks.join(", "));
check("?profil=ba : bouton BA actif", s.pressed.join() === "Business Analyst / AMOA", s.pressed.join());
check("?profil=ba : Top 3 BA affiché seul", s.visiblePanel.length === 1 && s.visiblePanel[0].includes("Business Analyst"), s.visiblePanel.join(" | "));
check("?profil=ba : la frappe s'arrête sur BA", s.typed === "Business Analyst / AMOA", s.typed);
await sleep(2500);
s = await state(page);
check("?profil=ba : toujours BA 2,5 s plus tard", s.typed === "Business Analyst / AMOA", s.typed);
check("lien Projets de la nav : « Tous les profils » (sans ?profil)", s.projetsHref?.endsWith("/projets"), s.projetsHref);
check("carte du Top 3 garde le profil", s.cardHref?.includes("?profil=ba"), s.cardHref);

// 2. Clic sur PMO dans la section Top 3
const pmo = (await page.$$("#top3 button[aria-pressed]"))[2];
await pmo.click();
await sleep(2500);
s = await state(page);
check("clic PMO : URL mise à jour", page.url().endsWith("?profil=pmo"), page.url());
check("clic PMO : Top 3 PMO", s.visiblePanel[0]?.includes("PMO"), s.visiblePanel.join(" | "));
check("clic PMO : cartes animées", s.cardAnimation === "card-in", s.cardAnimation);
check("clic PMO : la frappe écrit PMO", s.typed === "PMO / Chef de projet SI", s.typed);
const live = await page.$eval("#top3 [aria-live]", (e) => e.textContent);
check("annonce aria-live", live.includes("PMO / Chef de projet SI"), live);

// 3. Sans paramètre : PO par défaut, rotation
await page.goto(`${ORIGIN}/`, { waitUntil: "networkidle0" });
const seen = new Set();
for (let i = 0; i < 14; i++) {
  seen.add((await state(page)).typed);
  await sleep(500);
}
s = await state(page);
check("sans paramètre : PO actif", s.pressed.join() === "Product Owner", s.pressed.join());
check("sans paramètre : la frappe tourne", [...seen].some((t) => t && t !== "Product Owner"), `${seen.size} états vus`);
check("sans paramètre : liens sans ?profil", s.projetsHref?.endsWith("/projets"), s.projetsHref);

// 4. prefers-reduced-motion
const calm = await newPage("reduce");
await calm.goto(`${ORIGIN}/?profil=pmo`, { waitUntil: "networkidle0" });
const a = (await state(calm)).typed;
await sleep(1500);
const b = (await state(calm)).typed;
check("moins d'animations : métier affiché directement", a === "PMO / Chef de projet SI" && b === a, `${a} / ${b}`);
const calmAnim = (await state(calm)).cardAnimation;
check("moins d'animations : cartes sans animation", calmAnim === "none", calmAnim);

// 5. Parcours
const journey = await calm.evaluate(() => {
  const items = [...document.querySelectorAll("#parcours ol > li")];
  const tops = items.slice(0, 3).map((li) => Math.round(li.getBoundingClientRect().top));
  const summaries = [...document.querySelectorAll("#parcours summary")].map((s) => s.textContent.trim());
  const page = document.body.innerText;
  return {
    count: items.length,
    first: items[0]?.textContent ?? "",
    last: items.at(-1)?.textContent ?? "",
    navHref: document.querySelector("header nav a[href*='parcours']")?.getAttribute("href"),
    horizontal: tops.every((t) => t === tops[0]),
    summaries,
    top3Next: document.querySelector("#top3 a[href='#parcours']")?.textContent.trim(),
    top3HasCvSlot: Boolean(document.querySelector("#top3-cartes .card-in")),
    heroHasCv: [...(document.querySelector("#hero-title")?.closest("section")?.querySelectorAll("a[download]") ?? [])].length > 0,
    missionsInHtml: document.querySelector("#parcours")?.textContent.includes("C# / ASP.NET"),
    title: document.querySelector("#parcours-title")?.textContent,
    stageHasProfiles: items.at(-1)?.textContent.includes("Business Analyst"),
    dashesOrDots: /[—·]/.test(page),
  };
});
check("Parcours : titre en phrase", journey.title === "Mon parcours, jusqu'à votre entreprise", journey.title);
check("Parcours : même libellé « Voir les N points clés » partout", journey.summaries.length === 4 && journey.summaries.every((x) => /^Voir les \d+ points clés$/.test(x)), journey.summaries.join(" | "));
check("Top 3 : flèche « Continuer » vers le Parcours", journey.top3Next === "Continuer", journey.top3Next);
check("Top 3 : boutons sous les cartes", journey.top3HasCvSlot);
check("Hero : plus de bouton CV", !journey.heroHasCv);
check("Parcours : carte stage sans les intitulés de postes", !journey.stageHasProfiles);
check("aucun tiret long ni point médian affiché", !journey.dashesOrDots);
check("Parcours : frise horizontale", journey.horizontal);
// Déplier une étape ne doit agrandir qu'elle (pas les autres cartes de la ligne)
await calm.setViewport({ width: 1440, height: 900 });
const unfold = await calm.evaluate(async () => {
  const cards = [...document.querySelectorAll("#parcours ol > li")];
  const heights = () => cards.map((li) => Math.round(li.getBoundingClientRect().height));
  const before = heights();
  const details = document.querySelector("#parcours details");
  const index = cards.findIndex((li) => li.contains(details));
  details.open = true;
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const after = heights();
  details.open = false;
  return { index, changed: after.map((h, i) => h !== before[i]).flatMap((c, i) => (c ? [i] : [])) };
});
check("Parcours : déplier une étape n'agrandit qu'elle", unfold.changed.length === 1 && unfold.changed[0] === unfold.index, JSON.stringify(unfold));
check("Parcours : missions présentes dans le HTML (bots)", journey.missionsInHtml);
check("Parcours : 6 étapes", journey.count === 6, String(journey.count));
check("Parcours : chronologique, commence par le Bac", journey.first.includes("Baccalauréat"));
check("Parcours : se termine par la carte stage", journey.last.includes("À pourvoir") && journey.last.includes("Votre entreprise ?") && journey.last.includes("Me contacter"));
check("Parcours : lien nav garde le profil", journey.navHref?.endsWith("?profil=pmo#parcours"), journey.navHref);

// 6. Compétences (écran large pour vérifier la grille 3 × 2)
await calm.setViewport({ width: 1440, height: 900 });
const sk = await calm.evaluate(() => {
  const section = document.querySelector("#competences");
  const blocks = [...(section?.querySelectorAll("article") ?? [])];
  const first = blocks[0];
  return {
    blocks: blocks.map((b) => b.querySelector("h3")?.textContent),
    tops: blocks.map((b) => Math.round(b.closest(".grid > *")?.getBoundingClientRect().top ?? b.getBoundingClientRect().top)),
    widths: blocks.map((b) => Math.round(b.getBoundingClientRect().width)),
    // Contenu de la section (titre → fin de la grille), hors marges et flèche « Continuer »
    sectionHeight: section
      ? Math.round(section.querySelector(".grid").getBoundingClientRect().bottom - section.querySelector("h2").getBoundingClientRect().top)
      : 0,
    hasProof: Boolean(section?.querySelector("a[href*='/projets/']")) || section?.textContent.includes("69 user stories"),
    starsHidden: [...(section?.querySelectorAll("[aria-hidden='true'] svg") ?? [])].length >= 4,
    srLevel: [...(section?.querySelectorAll(".sr-only") ?? [])].map((s) => s.textContent).find((x) => x.startsWith("Niveau")),
    openBadges: /open ?badge/i.test(document.body.innerText) || Boolean(section?.querySelector("a[href*='openbadgepassport']")),
    softSkillsShown: section?.textContent.includes("Qualités"),
    jiraBold: [...(section?.querySelectorAll("strong") ?? [])].filter((s) => s.textContent === "Jira").length,
    added: ["Wrike", "Asana", "Bases NoSQL", "Power BI", "GreenFrame", "POO, MVC"].filter((w) => !section?.textContent.includes(w)),
    journeyNext: document.querySelector("#parcours a[href='#competences']")?.textContent.trim(),
  };
});
check("Compétences : 6 blocs dans l'ordre", sk.blocks.join("|") === "Pilotage & agilité|Données & analyse|Conception UI/UX|Développement Front-End|Développement Back-End|Outillage & environnement", sk.blocks.join(" | "));
const rows = [...new Set(sk.tops)];
const sameWidth = Math.max(...sk.widths) - Math.min(...sk.widths) <= 6;
check("Compétences : grille 3 × 2, blocs de même largeur", rows.length === 2 && sk.tops.filter((t) => t === rows[0]).length === 3 && sameWidth, `${rows.length} rangées, largeurs ${sk.widths.join("/")}`);
check("Compétences : compact, tient dans un écran 1440 × 900", sk.sectionHeight > 0 && sk.sectionHeight <= 900, `${sk.sectionHeight}px`);
check("Compétences : aucune preuve affichée", !sk.hasProof);
check("Compétences : étoiles décoratives + niveau en texte", sk.starsHidden && sk.srLevel?.startsWith("Niveau 3 sur 4 : Confirmée"), sk.srLevel);
check("Compétences : aucune mention d'Open Badges", !sk.openBadges);
check("Compétences : soft skills masquées sans preuves", !sk.softSkillsShown);
check("Compétences : Jira en gras", sk.jiraBold >= 2, `${sk.jiraBold} occurrences`);
check("Compétences : ajouts présents (Wrike, Asana, NoSQL, Power BI, GreenFrame, POO/MVC)", sk.added.length === 0, sk.added.join(", "));
check("Parcours : flèche « Continuer » vers les Compétences", sk.journeyNext === "Continuer", sk.journeyNext);

// 7. CV par profil (lien visible = profil choisi, et le PDF répond vraiment)
for (const p of ["po", "ba", "pmo"]) {
  const cvPage = await newPage("reduce");
  await cvPage.goto(`${ORIGIN}/?profil=${p}`, { waitUntil: "networkidle0" });
  const cv = await cvPage.evaluate(() => {
    const visible = [...document.querySelectorAll("#top3-cartes > div")].find((d) => !d.hidden);
    const a = visible?.querySelector("a[download]");
    return a ? { href: a.href, text: a.textContent.trim() } : null;
  });
  const status = cv ? (await fetch(cv.href)).status : 0;
  check(`CV ${p} : bon PDF, téléchargeable`, cv?.href.endsWith(`/cv/cv-${p}.pdf`) && status === 200, `${cv?.href ?? "aucun lien"} (HTTP ${status})`);
  await cvPage.close();
}

// 8. Certifications
const certs = await calm.evaluate(() => {
  const section = document.querySelector("#certifications");
  return {
    titles: [...(section?.querySelectorAll("h3") ?? [])].map((h) => h.textContent),
    text: section?.textContent ?? "",
    // Liens externes seulement (la flèche « Continuer » est une ancre interne)
    links: section?.querySelectorAll("a:not([href^='#'])").length ?? -1,
    skillsNext: document.querySelector("#competences a[href='#certifications']")?.textContent.trim(),
  };
});
check("Certifications : PSPO I, Linguaskill, PIX dans l'ordre", certs.titles.length === 3 && certs.titles[0].includes("PSPO I") && certs.titles[1].includes("Linguaskill") && certs.titles[2].startsWith("PIX"), certs.titles.join(" | "));
check("Certifications : organisme + date", certs.text.includes("Scrum.org, mai 2026") && certs.text.includes("Cambridge English, janvier 2026") && certs.text.includes("PIX, 2025"));
check("Certifications : pas de lien de vérification tant qu'il manque", certs.links === 0, String(certs.links));
check("Compétences : flèche « Continuer » vers les Certifications", certs.skillsNext === "Continuer", certs.skillsNext);

// 9. Contact (profil pmo sur la page « calm »)
const contact = await calm.evaluate(() => {
  const section = document.querySelector("#contact");
  const visibleCv = [...(section?.querySelectorAll("a[download]") ?? [])].filter((a) => !a.hidden);
  return {
    title: section?.querySelector("h2")?.textContent,
    mail: section?.querySelector("a[href^='mailto:']")?.getAttribute("href"),
    socials: [...(section?.querySelectorAll("a[target='_blank']") ?? [])].map((a) => a.textContent.trim()),
    cv: visibleCv.map((a) => a.getAttribute("href")),
    hasForm: Boolean(section?.querySelector("form")),
    certsNext: document.querySelector("#certifications a[href='#contact']"),
  };
});
check("Contact : titre", contact.title === "Me contacter", contact.title);
check("Contact : e-mail, LinkedIn, GitHub, sans formulaire", contact.mail?.startsWith("mailto:") && contact.socials.join() === "LinkedIn,GitHub" && !contact.hasForm, `${contact.mail} / ${contact.socials.join(", ")}`);
check("Contact : CV du profil choisi (pmo)", contact.cv.length === 1 && contact.cv[0].endsWith("cv/cv-pmo.pdf"), contact.cv.join(", "));
check("Certifications : pas de flèche « Continuer »", !contact.certsNext);

// 10. Page « Mes projets » : filtres dans l'URL (?profil=&competence=&outil=&cadre=&tri=)
const list = await newPage("reduce");
const listState = () =>
  list.evaluate(() => ({
    cards: [...document.querySelectorAll("main ul > li article h2")].map((h) => h.textContent),
    count: document.querySelector("main [aria-live]")?.textContent,
    clear: [...document.querySelectorAll("main aside button")].find((b) => b.textContent.startsWith("Tout effacer ("))?.textContent ?? null,
    radio: [...document.querySelectorAll("main aside input[type=radio]")].find((r) => r.checked)?.closest("label")?.textContent.trim(),
    pills: [...document.querySelectorAll("main ul[aria-label='Filtres actifs'] button")].map((b) => b.textContent.replace("×", "").trim()),
    badges: [...document.querySelectorAll("main ul > li article")].filter((a) => a.textContent.includes("Projet clé")).map((a) => a.querySelector("h2").textContent),
    disabled: document.querySelectorAll("main aside input[type=checkbox]:disabled").length,
    empty: document.querySelector("main")?.textContent.includes("Aucun projet ne correspond"),
  }));
await list.goto(`${ORIGIN}/projets`, { waitUntil: "networkidle0" });
let ls = await listState();
check("Projets : tous affichés sans filtre", ls.cards.length === 14 && ls.count === "14 / 14 projets" && !ls.clear && ls.radio === "Tous les profils", `${ls.cards.length} (${ls.count}), radio ${ls.radio}`);
await list.goto(`${ORIGIN}/projets?profil=ba`, { waitUntil: "networkidle0" });
ls = await listState();
check("Projets : ?profil=ba coche la radio BA et filtre", ls.cards.length === 4 && ls.radio === "Business Analyst / AMOA" && ls.count === "4 / 14 projets", `${ls.cards.length} / ${ls.radio}`);
check("Projets : « Tout effacer (1) » et pastille retirable", ls.clear === "Tout effacer (1)" && ls.pills.join() === "Business Analyst / AMOA", `${ls.clear} / ${ls.pills.join()}`);
check("Projets : options à 0 résultat grisées (pas masquées)", ls.disabled > 0, `${ls.disabled} désactivées`);
await list.goto(`${ORIGIN}/projets?profil=ba&tri=key`, { waitUntil: "networkidle0" });
ls = await listState();
check("Projets : tri « projets clés d'abord » (BA)", ls.badges.length === 3 && ls.cards.slice(0, 3).join("|") === ls.badges.join("|") && ls.cards[0].startsWith("Modélisation d'une brasserie"), ls.badges.join(" | "));
await list.goto(`${ORIGIN}/projets?profil=pmo&cadre=but`, { waitUntil: "networkidle0" });
ls = await listState();
check("Projets : « et » entre sections (PMO + BUT)", ls.cards.length === 3 && ls.cards.every((c) => ["ChillZone", "Links Awordkening", "PimpMyPaids"].includes(c)), ls.cards.join(" | "));
await list.goto(`${ORIGIN}/projets?competence=uml,business-analysis`, { waitUntil: "networkidle0" });
ls = await listState();
check("Projets : « ou » dans une section (UML ou business analysis)", ls.cards.length === 2 && ls.clear === "Tout effacer (2)", ls.cards.join(" | "));
// Cocher une case met à jour l'URL ; retirer une pastille aussi
await list.evaluate(() => [...document.querySelectorAll("main aside label")].find((lb) => lb.textContent.startsWith("Cycle ingénieur (UTT)"))?.click());
await sleep(300);
check("Projets : cocher « Cycle ingénieur (UTT) » écrit ?cadre=utt", list.url().includes("cadre=utt"), list.url());
await list.evaluate(() => document.querySelector("main ul[aria-label='Filtres actifs'] button")?.click());
await sleep(300);
check("Projets : retirer une pastille retire le filtre", !list.url().includes("uml"), list.url());
await list.evaluate(() => [...document.querySelectorAll("main aside button")].find((b) => b.textContent.startsWith("Tout effacer ("))?.click());
await sleep(300);
ls = await listState();
check("Projets : « Tout effacer » retire tous les filtres", ls.cards.length === 14 && list.url().endsWith("/projets"), list.url());
await list.goto(`${ORIGIN}/projets?profil=po&competence=business-analysis`, { waitUntil: "networkidle0" });
ls = await listState();
const emptyClear = await list.evaluate(() => Boolean([...document.querySelectorAll("main button")].find((b) => b.textContent === "Tout effacer")));
check("Projets : état vide + bouton « Tout effacer »", ls.cards.length === 0 && ls.empty && emptyClear);

// 11. Étude de cas IF14 (confidentialité : pas de visuel) et ChillZone
await list.goto(`${ORIGIN}/projets/if14?profil=ba`, { waitUntil: "networkidle0" });
const if14 = await list.evaluate(() => ({
  sections: [...document.querySelectorAll("main h2")].map((h) => h.textContent),
  images: document.querySelectorAll("main header img").length,
  back: [...document.querySelectorAll("main a")].find((a) => a.textContent.includes("Tous les projets"))?.getAttribute("href"),
  skillLink: document.querySelector("main a[href*='competence=']")?.getAttribute("href"),
  nav: document.querySelectorAll("nav[aria-label='Autres projets'] a").length,
  text: document.querySelector("main")?.textContent ?? "",
}));
check("IF14 : sections de l'étude de cas", ["Contexte", "Mon rôle", "Démarche", "Livrables", "Ce que ça montre", "Compétences mobilisées"].every((s) => if14.sections.includes(s)), if14.sections.join(" | "));
check("IF14 : aucun visuel (confidentialité)", if14.images === 0);
check("IF14 : jamais d'enseigne, « un brasseur »", if14.text.includes("un brasseur") && if14.text.includes("restaurant-brasserie franchisé"));
check("IF14 : retour vers la liste sans profil, compétences filtrées sans profil", if14.back?.endsWith("/projets") && if14.skillLink?.includes("competence=") && !if14.skillLink?.includes("profil="), `${if14.back} / ${if14.skillLink}`);
check("IF14 : projet précédent / suivant", if14.nav >= 1, String(if14.nav));
await list.goto(`${ORIGIN}/projets/chillzone`, { waitUntil: "networkidle0" });
const cz = await list.evaluate(() => document.querySelector("main")?.textContent ?? "");
check("ChillZone : résultat et chiffres du CV", cz.includes("197 tickets Jira terminés sur 200") && cz.includes("69 user stories") && cz.includes("Équipe de 6"));

// 12. Projets : barre latérale ~290 px à gauche (≥ 768 px), panneau depuis le bas sur mobile
await list.setViewport({ width: 1440, height: 900 });
await list.goto(`${ORIGIN}/projets`, { waitUntil: "networkidle0" });
const layout = await list.evaluate(() => {
  const aside = document.querySelector("main aside")?.getBoundingClientRect();
  const firstCard = document.querySelector("main ul > li")?.getBoundingClientRect();
  const labels = [...document.querySelectorAll("main aside input")].map((i) => i.closest("label")?.textContent.trim() ?? i.id);
  const small = [...document.querySelectorAll("main aside label, main aside button")].filter((el) => el.offsetParent && !el.classList.contains("sr-only") && el.getBoundingClientRect().height < 44).length;
  return { width: Math.round(aside?.width ?? 0), right: aside?.right ?? 0, cardLeft: firstCard?.left ?? 0, labels, small };
});
check("Projets : barre latérale ~290 px à gauche, cartes à droite", layout.width >= 260 && layout.width <= 310 && layout.cardLeft > layout.right, `${layout.width} px`);
check("Projets : filtres présents une seule fois", layout.labels.length > 0 && new Set(layout.labels).size === layout.labels.length, `${layout.labels.length} options`);
check("Projets : cibles d'au moins 44 px", layout.small === 0, `${layout.small} trop petites`);
await list.setViewport({ width: 390, height: 844 });
await list.goto(`${ORIGIN}/projets?profil=ba`, { waitUntil: "networkidle0" });
const mobileBefore = await list.evaluate(() => ({ asideVisible: Boolean(document.querySelector("main aside")?.offsetParent), btn: [...document.querySelectorAll("main button")].find((b) => b.textContent.startsWith("Filtres ("))?.textContent }));
await list.evaluate(() => [...document.querySelectorAll("main button")].find((b) => b.textContent.startsWith("Filtres ("))?.click());
await sleep(300);
const mobileOpen = await list.evaluate(() => ({ dialog: Boolean(document.querySelector("main aside[role=dialog]")), show: [...document.querySelectorAll("main aside button")].find((b) => b.textContent.startsWith("Voir "))?.textContent }));
await list.keyboard.press("Escape");
await sleep(200);
const mobileClosed = await list.evaluate(() => !document.querySelector("main aside[role=dialog]"));
check("Mobile : bouton « Filtres (1) », panneau masqué", !mobileBefore.asideVisible && mobileBefore.btn === "Filtres (1)", JSON.stringify(mobileBefore));
check("Mobile : panneau depuis le bas + « Voir 4 projets »", mobileOpen.dialog && mobileOpen.show === "Voir 4 projets", JSON.stringify(mobileOpen));
check("Mobile : Échap ferme le panneau", mobileClosed);
await list.setViewport({ width: 1440, height: 900 });
await list.goto(`${ORIGIN}/projets`, { waitUntil: "networkidle0" });
const toolsCheck = await list.evaluate(() => {
  const openTools = [...document.querySelectorAll("main aside button[aria-expanded]")].find((b) => b.textContent.startsWith("Outils"));
  openTools?.click();
  return new Promise((r) => setTimeout(() => {
    const region = document.getElementById(openTools?.getAttribute("aria-controls") ?? "");
    const tools = [...(region?.querySelectorAll("label") ?? [])].filter((l) => l.querySelector("input[type=checkbox]")).map((l) => l.textContent.replace(/\d+$/, "").trim());
    const skillLabels = [...document.querySelectorAll("main aside input[type=checkbox]")].map((i) => i.closest("label").textContent.replace(/\d+$/, "").trim()).filter((t) => !tools.includes(t));
    r({ search: Boolean(region?.querySelector("input[type=search]")), tools, dup: tools.filter((t) => ["Python", "SQL", "Jira", "Figma", "Docker", "PHP"].includes(t)) });
  }, 200));
});
check("Outils : barre de recherche", toolsCheck.search);
const skillSections = await list.evaluate(() =>
  [...document.querySelectorAll("main aside button[aria-expanded]")].map((b) => ({ title: b.textContent.replace(/\d+$/, "").trim(), open: b.getAttribute("aria-expanded") })),
);
const business = skillSections.find((x) => x.title === "Compétences métier");
const technical = skillSections.find((x) => x.title === "Compétences techniques");
check("Compétences : deux catégories (métier ouverte, techniques repliée)", business?.open === "true" && technical?.open === "false", JSON.stringify(skillSections));
check("Outils : aucun doublon avec les compétences", toolsCheck.tools.length > 0 && toolsCheck.dup.length === 0, toolsCheck.tools.join(", "));

// 13. Phase 5 : référencement, polices, traduction
const seoPage = await newPage("reduce");
const fontHosts = new Set();
seoPage.on("request", (r) => { const h = new URL(r.url()).host; if (/fonts\.(googleapis|gstatic)\.com/.test(h)) fontHosts.add(h); });
await seoPage.goto(`${ORIGIN}/`, { waitUntil: "networkidle0" });
const seoHome = await seoPage.evaluate(() => {
  const ld = [...document.querySelectorAll("script[type='application/ld+json']")].map((x) => JSON.parse(x.textContent));
  const og = (p) => document.querySelector(`meta[property="${p}"]`)?.getAttribute("content");
  return { ld: ld.find((x) => x["@type"] === "Person"), canonical: document.querySelector("link[rel=canonical]")?.getAttribute("href"), ogTitle: og("og:title"), ogImage: og("og:image"), fontFamily: getComputedStyle(document.querySelector("h1")).fontFamily };
});
check("SEO : données structurées Person", seoHome.ld?.name === "Hélèna Chevalier" && seoHome.ld?.email === "mailto:helena.chevalier@utt.fr", JSON.stringify(seoHome.ld?.name));
check("SEO : Open Graph + lien canonique", seoHome.ogTitle === "Hélèna Chevalier" && seoHome.ogImage?.endsWith("/og-image.png") && seoHome.canonical === "https://artena8.github.io/Portfolio/", `${seoHome.canonical} / ${seoHome.ogImage}`);
check("Polices hébergées sur le site (aucune requête Google Fonts)", fontHosts.size === 0 && seoHome.fontFamily.includes("Lexend Variable"), `${[...fontHosts].join(", ") || "aucune"} / ${seoHome.fontFamily}`);
const ogStatus = (await fetch(`${ORIGIN}/og-image.png`)).status;
check("SEO : image d'aperçu servie", ogStatus === 200, `HTTP ${ogStatus}`);
// Anglais : choix mémorisé EN
const en = await browser.newPage();
await en.evaluateOnNewDocument(() => localStorage.setItem("lang", "en"));
await en.goto(`${ORIGIN}/projets/chillzone`, { waitUntil: "networkidle0" });
const enText = await en.evaluate(() => ({ lang: document.documentElement.lang, text: document.querySelector("main")?.textContent ?? "" }));
check("Anglais : étude de cas traduite", enText.lang === "en" && enText.text.includes("197 of 200 Jira tickets completed"), enText.lang);

check("aucune erreur console (hydratation…)", consoleErrors.length === 0, consoleErrors.slice(0, 2).join(" | "));

console.log(results.join("\n"));
await browser.close();
process.exit(results.some((r) => r.startsWith("✗")) ? 1 : 0);
