"use strict";

const root = document.querySelector("main");
const nav = document.querySelector("nav");
const routes = {
  start: ["Übersicht", "⌂"],
  regeln: ["Grammatik", "§", "Regeln, Beispielsätze und passende Übungen von A1 bis B1."],
  grammatik: ["Konjugieren", "⟐", "Person, Zeitform und Konditional kombinieren."],
  karten: ["Lernkarten", "▤", "Wörter und Wendungen in beide Richtungen lernen."],
  abruf: ["Schreibtraining", "✎", "Antworten eintippen und Akzente prüfen."],
  satzbau: ["Satzbau", "▦", "Wörter in die Reihenfolge des Mustersatzes bringen."],
  hoeren: ["Hören & Nachsprechen", "♪", "Mini-Podcasts hören, Dialogzeilen nachsprechen und Rollen übernehmen."],
  faelle: ["Fälle & Präpositionen", "◎", "Orte, Ziele und passende Endungen üben."],
  bewegung: ["Bewegungsverben", "⇄", "Gehen oder fahren, einmal oder regelmäßig?"],
  wiederholen: ["Wiederholen", "↻", "Fehler und fällige Aufgaben aus allen Übungen wiederholen."],
  fortschritt: ["Fortschritt", "◔"]
};
const storeKey = "czech-speaking-academy.progress.v1";
const DAY = 86400000;
const intervals = [0, 1, 3, 7, 14, 30, 60];
let storageAvailable = true;
let progress = {};
try {
  const saved = JSON.parse(localStorage.getItem(storeKey) || "{}");
  if (saved && typeof saved === "object" && !Array.isArray(saved)) progress = saved;
} catch {
  storageAvailable = false;
}

const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));
const normalize = value => value.normalize("NFC").toLocaleLowerCase("cs")
  .replace(/[\p{P}…]/gu, " ").trim().replace(/\s+/g, " ");
const unaccent = value => value.normalize("NFD").replace(/\p{M}/gu, "");
function grade(value, answers, czech) {
  const input = normalize(value);
  const expected = answers.map(normalize);
  if (input && expected.includes(input)) return "ok";
  if (input && czech && expected.some(answer => unaccent(answer) === unaccent(input))) return "accent";
  return "miss";
}

const makeRows = (rows, chapter, kind) => rows.map(([de, cs, ...aliases], i) => ({
  id: chapter + kind + i, chapter, kind, fields: [de, cs], aliases
}));
const moduleChapters = Object.assign({}, ...Object.values(MODULES).map(module => module.chapters));
const cards = [
  ...S01.cards,
  ...Object.values(MODULES).flatMap(module => module.cards),
  ...makeRows(lekceVocabulary, "L1", "vocab"),
  ...makeRows(lekceSentences, "L1", "sentence"),
  ...makeRows(conditionalSentences, "K", "sentence")
];
const makeGap = (rows, chapter) => rows.map(([cs, de, answer, note, ...aliases], i) => ({
  id: chapter + i, chapter, kind: "gap", fields: [de, cs], answer, note, aliases
}));
const gaps = [...makeGap(caseDrills, "C"), ...makeGap(motionDrills, "M")];

const formatSource = id => lessons[id] || (moduleChapters[id] && `${id} · ${moduleChapters[id].title}`) || `S01.${id} · ${S01.chapters[id]}`;
const option = (value, label, active) => `<option value="${escape(value)}"${value === active ? " selected" : ""}>${escape(label)}</option>`;
const select = (name, label, entries, value, disabled = false) => `<label>${label}<select name="${name}" ${disabled ? "disabled" : ""}>${entries.map(([key, text]) => option(key, text, value)).join("")}</select></label>`;
const button = (label, action, primary = false) => `<button type="button" class="btn${primary ? " primary" : ""}" data-action="${action}">${label}</button>`;
const link = (label, route, primary = false) => `<a class="btn${primary ? " primary" : ""}" href="#${route}">${label}</a>`;
const head = (title, subtitle = "") => `<header class="page-head"><h1>${title}</h1>${subtitle ? `<p class="subtitle">${subtitle}</p>` : ""}</header>`;
const stats = values => `<div class="stats">${values.map(([value, name]) => `<div class="stat"><strong>${value}</strong><span class="micro">${name}</span></div>`).join("")}</div>`;

const tasks = new Map();
function makeTask(card, direction, mode, difficulty) {
  const czech = direction === "de-cs";
  const [de, cs, deExample, csExample] = card.fields;
  const vocab = card.kind === "vocab";
  const prompt = card.kind === "gap" ? cs : czech ? de : cs;
  const answer = card.answer || (czech ? cs : de);
  const split = vocab ? answer.split(/, | \/ /) : [];
  const variants = {
    "říct": ["říci"], "moct": ["moci"], "potřebuju": ["potřebuji"],
    "pracuju": ["pracuji"], "můžu": ["mohu"],
    "asi": ["pravděpodobně"], "například": ["třeba"], "jestli": ["zda"], "zda": ["jestli"], "taky": ["také"], "také": ["taky"],
    "potom": ["pak"], "pak": ["potom"], "proto": ["tudíž"], "pokud": ["jestliže"],
    "děkuju": ["děkuji"], "děkuji": ["děkuju"]
  };
  const expected = [...new Set([answer, ...split, ...(czech ? card.aliases || [] : []),
    ...(vocab && czech ? [answer, ...split].flatMap(word => variants[word.toLowerCase()] || []) : [])])];
  const key = `${mode}:${direction}:${card.id}${difficulty === "hard" ? ":hard" : ""}`;
  const task = {card, czech, prompt, answer, expected, key, mode, difficulty,
    hint: card.kind === "gap" ? de : czech ? deExample : csExample,
    example: deExample && csExample ? [deExample, csExample] : null};
  tasks.set(key, task);
  return task;
}

const vocabulary = cards.filter(card => card.kind === "vocab");
const sentences = cards.filter(card => card.kind === "sentence");
function uniqueExamples() {
  const used = new Set(sentences.map(card => card.fields.slice(0, 2).join("|")));
  return vocabulary.flatMap(card => {
    const key = card.fields.slice(2).join("|");
    if (card.fields.length !== 4 || used.has(key)) return [];
    used.add(key);
    return [{...card, id: card.id + "-example", kind: "sentence", fields: card.fields.slice(2)}];
  });
}
const sentencePool = [...sentences, ...uniqueExamples()];
const activeRecall = [...vocabulary, ...sentencePool];
// Only identical prompts of the same kind share translations. Gap and
// sentence-building exercises still target their explicitly given form.
const translations = new Map();
for (const card of activeRecall) {
  for (const [direction, source, target] of [["de-cs", 0, 1], ["cs-de", 1, 0]]) {
    const key = `${card.kind}:${direction}:${normalize(card.fields[source])}`;
    const answers = translations.get(key) || new Set();
    const solution = card.fields[target];
    answers.add(solution);
    if (card.kind === "vocab") solution.split(/, | \/ /).forEach(answer => answers.add(answer));
    if (direction === "de-cs") (card.aliases || []).forEach(answer => answers.add(answer));
    translations.set(key, answers);
  }
}
function acceptedAnswers(task) {
  if (task.mode === "build") return [task.answer];
  const direction = task.czech ? "de-cs" : "cs-de";
  const shared = translations.get(`${task.card.kind}:${direction}:${normalize(task.prompt)}`);
  return [...task.expected, ...(shared || [])];
}
const decks = {
  karten: ["de-cs", "cs-de"].flatMap(direction => vocabulary.map(card => makeTask(card, direction, "flash"))),
  abruf: ["de-cs", "cs-de"].flatMap(direction => activeRecall.map(card => makeTask(card, direction, "type"))),
  satzbau: sentencePool.filter(card => card.fields[1].trim().split(/\s+/).length > 1)
    .flatMap(card => ["easy", "hard"].map(difficulty => makeTask(card, "de-cs", "build", difficulty))),
  faelle: gaps.filter(card => card.chapter === "C").map(card => makeTask(card, "de-cs", "type")),
  bewegung: gaps.filter(card => card.chapter === "M").map(card => makeTask(card, "de-cs", "type"))
};

function reviewTime(entry) {
  // Level zero also identifies unresolved mistakes saved by older versions.
  return entry.level === 0 ? entry.last : entry.due;
}
function isDue(task, now = Date.now()) {
  const entry = progress[task.key];
  return Boolean(entry && reviewTime(entry) <= now);
}
function compareReviews(a, b) {
  const first = progress[a.key];
  const second = progress[b.key];
  return Number(second.level === 0) - Number(first.level === 0) || reviewTime(first) - reviewTime(second);
}
function prioritize(deck) {
  const now = Date.now();
  return [...deck.filter(task => isDue(task, now)).sort(compareReviews),
    ...deck.filter(task => !progress[task.key]), ...deck.filter(task => progress[task.key] && !isDue(task, now))];
}
const due = () => [...tasks.values()].filter(task => isDue(task)).sort(compareReviews);

function nextReview() {
  const now = Date.now();
  const next = Object.values(progress).map(reviewTime).filter(time => time > now).sort((a, b) => a - b)[0];
  return next ? new Intl.DateTimeFormat("de-DE", {dateStyle: "medium", timeStyle: "short"}).format(next) : "";
}

function record(task, result, correction) {
  // Read the latest copy so reviews in another tab are preserved.
  if (storageAvailable) {
    try {
      const current = JSON.parse(localStorage.getItem(storeKey) || "{}");
      if (current && typeof current === "object" && !Array.isArray(current)) progress = current;
    } catch { storageAvailable = false; }
  }
  const now = Date.now();
  const current = progress[task.key];
  const old = (correction?.time === current?.last ? correction?.previous : current) || {attempts: 0, correct: 0, level: 0};
  const level = result === "ok" ? Math.min(old.level + 1, intervals.length - 1) : 0;
  progress[task.key] = {level, attempts: old.attempts + 1, correct: old.correct + Number(result === "ok"),
    last: now, due: now + intervals[level] * DAY};
  try { localStorage.setItem(storeKey, JSON.stringify(progress)); }
  catch { storageAvailable = false; }
  return {time: now, previous: current};
}

let page = "";
let session;
const preferences = {
  karten: {chapter: "01", direction: "de-cs"},
  abruf: {chapter: "01", direction: "de-cs", kind: "all"},
  satzbau: {chapter: "10", difficulty: "easy"}
};
const explorer = {verb: "dělat", person: "0", gender: "m", mode: "conditional", negative: false};
let material = "12";

function shuffle(tokens) {
  const order = tokens.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.length > 1 && order.every((index, i) => tokens[index] === tokens[i])) order.reverse();
  return order;
}
function prepare(deck) {
  session = {deck, index: 0, counts: {ok: 0, accent: 0, miss: 0}};
  loadQuestion();
}
function loadQuestion() {
  const task = session.deck[session.index];
  let tokens = task?.mode === "build" ? task.answer.trim().split(/\s+/) : [];
  if (task?.difficulty === "hard") {
    // Uniform case and punctuation prevent spotting extras by their appearance.
    tokens = tokens.map(word => word.normalize("NFC").toLocaleLowerCase("cs").replace(/^\p{P}+|\p{P}+$/gu, "")).filter(Boolean);
    tokens = [...tokens, ...sentenceDistractors(tokens)];
  }
  Object.assign(session, {task, tokens, order: shuffle(tokens), picked: [], outcome: "", revealed: false, submitted: "", correction: null});
}
function startSession() {
  if (page === "wiederholen") return prepare(due().slice(0, 20));
  const pref = preferences[page];
  const deck = decks[page].filter(({card, czech, difficulty}) =>
    (!pref?.difficulty || difficulty === pref.difficulty) &&
    (!pref?.chapter || pref.chapter === "all" || card.chapter === pref.chapter || card.chapter.startsWith(pref.chapter + ".")) &&
    (!pref?.direction || czech === (pref.direction === "de-cs")) &&
    (!pref?.kind || pref.kind === "all" || card.kind === pref.kind));
  prepare(prioritize(deck).slice(0, 20));
}

function counters() {
  const entries = Object.values(progress);
  const attempts = entries.reduce((sum, item) => sum + item.attempts, 0);
  const correct = entries.reduce((sum, item) => sum + item.correct, 0);
  return {entries, attempts, correct};
}
function home() {
  const {entries, attempts} = counters();
  const count = due().length;
  return `<section class="hero">
    <div class="hero-copy"><p class="eyebrow">Tschechisch · Deutsch</p>
    <h1>Tschechisch im Alltag</h1>
    <p class="subtitle">Übe mit den S-Modulen, den Grundlagen aus Lekce 01 und dem Konditional.</p>
    <div class="actions">${link(count ? `${count} jetzt wiederholen` : "Schreibtraining starten", count ? "wiederholen" : "abruf")}</div></div>
    <div class="hero-glyph" aria-hidden="true">č</div>
  </section>
  ${stats([[count, "Jetzt fällig"], [entries.length, "Geübte Aufgaben"], [attempts, "Antworten gesamt"]])}
  <section class="section"><h2>S-Module</h2><div class="tiles module-tiles">
  ${Object.entries(MODULES).map(([id, module]) => `<article class="panel">

    <h3>${id} · ${escape(module.title)}</h3>
    <p class="micro">${Object.keys(module.chapters).length} Kapitel · ${module.counts.vocab} Vokabeln · ${module.counts.dialogues} Dialoge${module.added ? " · Aufbaumodul" : ""}</p>
    <div class="actions">${link("Schreibtraining", "abruf/" + id, true)}${link("Lernkarten", "karten/" + id)}
    ${link("Satzbau", "satzbau/" + id)}${link("Hören", "hoeren/" + Object.keys(module.chapters)[0])}${link("Kapitel & Dialoge", "material/" + Object.keys(module.chapters)[0])}</div>
  </article>`).join("")}</div></section>
  <section class="section"><h2>Was möchtest du üben?</h2>
  <div class="tiles">${Object.entries(routes).filter(([, info]) => info[2]).map(([key, [title, icon, intro]]) =>
    `<a class="tile" href="#${key}"><span class="nav-icon" aria-hidden="true">${icon}</span><h3>${title}</h3><p>${intro}</p></a>`).join("")}</div></section>`;
}
function explorerPanel() {
  const person = Number(explorer.person);
  const genderTable = person >= 3 && person <= 5 ? genderChoices.plural : genderChoices.singular;
  const legalGenders = person === 6 ? genderTable.slice(0, 2) : genderTable;
  if (!legalGenders.some(([value]) => value === explorer.gender)) explorer.gender = legalGenders[0][0];
  const {verb, gender, mode, negative} = explorer;
  const v = verbs[verb];
  if (v.future === "dok" && mode === "present") explorer.mode = "future";
  const selectedMode = explorer.mode;
  const result = conjugate(verb, person, gender, selectedMode, negative);
  const singular = genderTable === genderChoices.singular;
  const defaultGender = singular ? (gender === "m" ? "i" : gender === "f" ? "y" : "a") : (gender === "i" ? "m" : gender === "y" ? "f" : "n");
  const usesParticiple = !["present", "future"].includes(selectedMode);
  const grammarExample = verb === "líbit se" ? "Das Subjekt ist die Person oder Sache, die gefällt. Líbí se mi tohle město. Mir gefällt diese Stadt." : "";
  return head("Konjugieren", "Wähle ein Verb und sieh, wie sich Form, Hilfsverb und Reflexivpronomen verändern.") +
    `<div class="controls">
    ${select("verb", "Verb", Object.entries(verbs).map(([name, v]) => [name, `${name} · ${v.de}`]), verb)}
    ${select("person", "Person und Zahl", people.map((label, i) => [String(i), label]), explorer.person)}
    ${select("gender", "Genus des Subjekts", legalGenders, gender, !usesParticiple)}
    ${select("mode", "Zeitform oder Modus", Object.entries(modes).filter(([id]) => id !== "present" || v.future !== "dok"), selectedMode)}
    </div>
    <label class="check"><input type="checkbox" name="negative" ${negative ? "checked" : ""}> Verneinen</label>
    <section class="panel section">
      <span class="tag">${escape(modes[selectedMode])}</span>
      <p class="form-result" lang="cs">${escape(result)}</p>
      <p class="micro">${escape(verb)} · ${escape(v.de)} · ${escape(people[person])}${v.future === "dok" ? " · vollendet" : ""}</p>
      <p class="formula">${escape(grammarNotes[selectedMode])}</p>
      ${grammarExample ? `<p>${grammarExample}</p>` : ""}
      <div class="actions">${link("Konditional üben", "abruf/konditional")}</div>
    </section>
    <section class="panel"><h2>Alle Personen</h2>
    ${usesParticiple ? "<p class='micro'>Die Tabelle zeigt zum gewählten Genus passende Formen in Singular und Plural.</p>" : ""}
    <div class="table-wrap"><table><thead><tr><th scope="col">Person</th><th scope="col">Form</th></tr></thead><tbody>
    ${people.map((label, i) => {
      const rowSingular = i < 3 || i === 6;
      const rowGender = rowSingular === singular ? gender : defaultGender;
      const selectedGender = i === 6 && rowGender === "n" ? "m" : rowGender;
      return `<tr ${i === person ? 'class="selected"' : ""}><th scope="row">${escape(label)}</th><td lang="cs">${escape(conjugate(verb, i, selectedGender, selectedMode, negative))}</td></tr>`;
    }).join("")}</tbody></table></div></section>
    <details class="panel"><summary>Lekce 01 · Grammatik und Gesprächsmuster</summary>
      <p>Fragen können dieselbe Wortfolge wie Aussagen haben. Beim Sprechen zeigt die Intonation die Frage an.</p>
      <p><span lang="cs">Máš auto?</span> – Hast du ein Auto? · <span lang="cs">Kde bydlíte?</span> – Wo wohnen Sie?</p>
      <p>Für die höfliche Anrede nutzt man die Verbform von <span lang="cs">vy</span>. Bei einer einzelnen Person zeigt die l-Form das Geschlecht, etwa <span lang="cs">Mohla byste přijít?</span> – Könnten Sie kommen? (zu einer Frau).</p>
      <p>Viele tschechische Familiennamen haben eine weibliche Form mit <span lang="cs">-ová</span>, etwa <span lang="cs">Novák → Nováková</span>. Es gibt auch andere Formen, etwa <span lang="cs">Novotný → Novotná</span>.</p>
      <p>Die Muster <span lang="cs">dělám, děláš, dělá</span> und <span lang="cs">mluvím, mluvíš, mluví</span> zeigen zwei häufige Konjugationsgruppen.</p>
      <div class="actions">${link("Lekce 01 üben", "abruf/lekce")}</div>
    </details>`;
}

const referenceFilter = {query: "", group: "all"};
function grammarResults() {
  const keywords = unaccent(normalize(referenceFilter.query)).split(" ").filter(Boolean);
  const articles = grammarReferences.filter(article => {
    const [group, level, title, rule, examples, , aliases] = article;
    const searchable = unaccent(normalize([grammarGroups[group], level, title, rule, ...examples.flat(), aliases || ""].join(" ")));
    return (referenceFilter.group === "all" || group === referenceFilter.group) &&
      keywords.every(word => searchable.includes(word));
  });
  const result = root.querySelector("#grammar-topics");
  const count = root.querySelector("#grammar-count");
  if (!result || !count) return;
  count.textContent = `${articles.length} von ${grammarReferences.length} Themen`;
  result.innerHTML = articles.length ? Object.entries(grammarGroups).map(([id, name]) => {
    const topics = articles.filter(([group]) => group === id);
    if (!topics.length) return "";
    return `<section class="section"><h2>${escape(name)}</h2>
      ${topics.map(([, level, title, rule, examples, route, , source]) => `<details class="panel grammar-topic" ${keywords.length ? "open" : ""}>
        <summary><span class="tag">${escape(level)}</span> ${escape(title)}</summary>
        <p>${escape(rule)}</p>
        ${examples.map(([cs, de]) => `<blockquote><p lang="cs">${escape(cs)}</p><p>${escape(de)}</p></blockquote>`).join("")}
        <div class="actions">${link("Passende Übung", route, true)}
        ${source ? `<a href="${escape(source)}">Tschechische Sprachberatung</a>` : ""}</div>
      </details>`).join("")}</section>`;
  }).join("") : "<p>Keine Themen gefunden. Suche zum Beispiel nach „Konditional“, „Dativ“ oder „se“.</p>";
}
function referencePanel() {
  return head("Grammatik", "Schlage zentrale tschechische Regeln von A1 bis B1 nach. Die Beispiele zeigen dir die Regel im Satz.") +
    `<div class="controls">
      <label>Regel oder Wort suchen<input type="search" name="grammarQuery" value="${escape(referenceFilter.query)}" placeholder="z. B. Dativ, bych oder Wortstellung"></label>
      ${select("grammarGroup", "Bereich", [["all", "Alle Bereiche"], ...Object.entries(grammarGroups)], referenceFilter.group)}
    </div><p id="grammar-count" class="micro" role="status"></p><div id="grammar-topics"></div>`;
}

function deckControls() {
  const pref = preferences[page];
  if (!pref) return "";
  const possible = decks[page].filter(({card}) => pref.kind === "all" || !pref.kind || card.kind === pref.kind);
  const chapters = [...new Set(possible.map(task => task.card.chapter))].sort();
  const groups = Object.entries(MODULES).filter(([id]) => chapters.some(chapter => chapter.startsWith(id + ".")))
    .map(([id, module]) => [id, `${id} · ${module.title} (alle Kapitel)`]);
  const topics = [["all", "Alle Themen"], ...groups, ...chapters.map(id => [id, formatSource(id)])];
  if (!topics.some(([id]) => id === pref.chapter)) pref.chapter = "all";
  return `<div class="controls">${select("chapter", "Thema", topics, pref.chapter)}
  ${pref.difficulty ? select("difficulty", "Schwierigkeit", [["easy", "Leicht"], ["hard", "Schwer"]], pref.difficulty) : ""}
  ${pref.direction ? select("direction", "Richtung", [["de-cs", "Deutsch → Tschechisch"], ["cs-de", "Tschechisch → Deutsch"]], pref.direction) : ""}
  ${pref.kind ? select("kind", "Übungsmaterial", [["all", "Wörter und Sätze"], ["vocab", "Nur Wörter"], ["sentence", "Nur Sätze"]], pref.kind) : ""}</div>`;
}
function builder() {
  const {picked, order, tokens, outcome} = session;
  const chips = (indexes, action) => indexes.map(index =>
    `<button class="btn" type="button" data-action="${action}" data-index="${index}" ${outcome ? "disabled" : ""}>${escape(tokens[index])}</button>`).join("");
  return `<div class="chips tokens" lang="cs" aria-label="Dein Satz">${chips(picked, "remove") || "<span class='micro' lang='de'>Wähle Wörter aus dem Vorrat.</span>"}</div>
    <div class="chips" lang="cs" aria-label="Wortvorrat">${chips(order.filter(i => !picked.includes(i)), "pick")}</div>
    ${outcome ? "" : `<div class="actions"><button type="button" class="btn primary" data-action="check" ${picked.length ? "" : "disabled"}>Satz prüfen</button>${button("Leeren", "clear")}${button("Weiß ich nicht", "unknown")}</div>`}`;
}
function accents() {
  return `<div class="chips" aria-label="Tschechische Sonderzeichen">${[..."áčďéěíňóřšťúůýž"].map(letter =>
    `<button class="btn chip" type="button" data-action="letter" data-letter="${letter}">${letter}</button>`).join("")}</div>`;
}
function feedback(task) {
  const {outcome, revealed, submitted} = session;
  if (!outcome && !revealed) return "";
  const messages = {ok: "Richtig. Výborně!", accent: "Fast richtig – prüfe die diakritischen Zeichen.", miss: "Schau dir die Musterlösung an."};
  const lang = task.czech ? "cs" : "de";
  return `<div class="result" data-grade="${outcome}" role="status">
    ${outcome ? `<strong>${messages[outcome]}</strong>` : ""}
    ${submitted && outcome !== "ok" ? `<p>Deine Eingabe <span lang="${lang}">${escape(submitted)}</span></p>` : ""}
    <p class="answer" lang="${lang}">${escape(task.answer)}</p>
    ${task.mode === "build" ? `<h3 class="grammar-feedback">Grammatik zum Satz</h3><ul>${sentenceNotes(task.answer).map(note => `<li>${escape(note)}</li>`).join("")}</ul>` : ""}
    ${task.card.note ? `<p>${escape(task.card.note)}</p>` : ""}
    ${task.example ? `<blockquote><p lang="cs">${escape(task.example[1])}</p><p>${escape(task.example[0])}</p></blockquote>` : ""}
    ${task.mode === "build" && outcome === "miss" ? "<p class='micro'>Im Tschechischen sind je nach Kontext weitere Wortfolgen möglich. Hier übst du den vorgegebenen Mustersatz.</p>" : ""}
    ${task.mode === "type" && outcome === "miss" && task.card.kind !== "gap" ? "<p class='micro'>Vergleiche deine Eingabe mit dem Mustersatz. Wenn deine Übersetzung ebenfalls passt, kannst du sie als richtig werten.</p>" : ""}
    </div>`;
}
function exercise() {
  const {task, deck, index, outcome, revealed, counts} = session;
  if (!task) {
    const completed = index > 0;
    const reviewing = page === "wiederholen";
    const remaining = reviewing ? due().length : 0;
    const next = reviewing && !remaining ? nextReview() : "";
    const status = remaining ? `Jetzt zur Wiederholung bereit: ${remaining}.`
      : next ? `Nächste geplante Wiederholung: ${escape(next)}.`
      : "Sobald du eine Übung beantwortest, plant der Trainer die Wiederholung.";
    return `<section class="panel"><h2>${completed ? "Runde abgeschlossen" : reviewing ? "Aktuell nichts zu wiederholen" : "Keine Aufgaben in dieser Auswahl"}</h2>
    ${completed ? stats([[counts.ok, "Richtig"], [counts.accent, "Akzente üben"], [counts.miss, "Noch üben"]]) : ""}
    ${reviewing ? `<p>${status}</p>` : ""}
    <div class="actions">
      ${reviewing && !remaining ? (next ? button("Fälligkeit prüfen", "restart") : link("Schreibtraining", "abruf", true))
        : button(completed ? "Nächste Runde" : "Neu laden", "restart", true)}
      ${link("Fortschritt ansehen", "fortschritt")}
    </div></section>`;
  }
  const {mode, card, czech} = task;
  const flash = mode === "flash";
  const build = mode === "build";
  const promptLang = card.kind === "gap" || !czech ? "cs" : "de";
  return `<section class="panel exercise">
    <div class="meta"><span class="tag">${escape(formatSource(card.chapter))}</span><span class="micro">${index + 1} / ${deck.length}</span></div>
    ${build && (task.difficulty === "hard" || page === "wiederholen") ? `<p class="micro">${task.difficulty === "hard" ? "Schwer · Lass die zusätzlichen Wörter übrig." : "Leicht · Verwende alle Wörter."}</p>` : ""}
    <h2 class="prompt" lang="${promptLang}">${escape(task.prompt)}</h2>
    ${task.hint && card.kind === "gap" ? `<p>${escape(task.hint)}</p>` : ""}
    ${task.hint && card.kind === "vocab" ? `<details><summary>Beispiel zur Frage</summary><p lang="${promptLang}">${escape(task.hint)}</p></details>` : ""}
    ${build ? builder() : ""}
    ${mode === "type" && !outcome ? `<form class="practice-form"><label>Deine Antwort <input type="text" name="answer" lang="${czech ? "cs" : "de"}" autocomplete="off" autocapitalize="off" spellcheck="false" required></label>
    ${czech ? accents() : ""}<div class="actions"><button class="btn primary">Antwort prüfen</button>${button("Weiß ich nicht", "unknown")}</div></form>` : ""}
    ${feedback(task)}
    <div class="actions">
      ${outcome ? button("Weiter →", "next", true) +
        (outcome === "miss" && mode === "type" && card.kind !== "gap" && session.submitted
          ? button("Meine Übersetzung gilt", "accept") : "") : flash && revealed ? button("Noch üben", "unknown") + button("Gewusst", "known", true) :
        flash ? button("Lösung zeigen", "reveal", true) : ""}
    </div></section>`;
}

function practicePanel() {
  const explainer = {
    karten: "Überlege dir die Übersetzung, decke sie auf und bewerte dich selbst.",
    abruf: "Tippe deine Antwort. Fehlende oder abweichende tschechische Akzente werden gesondert angezeigt.",
    satzbau: "Leicht enthält alle Wörter des Mustersatzes. Schwer enthält zusätzliche Wörter. Tippe auf einen gewählten Baustein, um ihn zurückzulegen.",
    faelle: "Ergänze die Präposition oder bilde die passende Form des Worts in Klammern.",
    bewegung: "Ergänze die passende Form für die Bewegung und achte auf den Zeitbezug.",
    wiederholen: "Fehler und Akzentfehler sind sofort wiederholbar. Dazu kommen richtig beantwortete Aufgaben, sobald ihr nächster Termin erreicht ist."
  };
  return head(routes[page][0], explainer[page]) + deckControls() + exercise() +
    (page === "faelle" ? `<details class="panel"><summary>Die sieben Fälle im Überblick</summary><div class="table-wrap"><table>
      <thead><tr><th>Fall</th><th>Verwendung</th><th>Beispiel</th></tr></thead><tbody>
      ${caseRules.map(([name, rule, cs, de]) => `<tr><th scope="row">${name}</th><td>${rule}</td><td><span lang="cs">${cs}</span><br><span class="micro">${de}</span></td></tr>`).join("")}</tbody></table></div></details>` : "") +
    (page === "bewegung" ? `<details class="panel"><summary>jít, jet, chodit und jezdit</summary>
      <p><strong>Zu Fuß:</strong> <span lang="cs">jdu domů</span> – ich gehe gerade nach Hause. <span lang="cs">chodím do práce</span> – ich gehe regelmäßig zur Arbeit.</p>
      <p><strong>Mit einem Verkehrsmittel:</strong> <span lang="cs">jedu do Prahy</span> – ich fahre gerade nach Prag. <span lang="cs">jezdím do Prahy</span> – ich fahre regelmäßig nach Prag.</p>
      <p><strong>Zukunft:</strong> <span lang="cs">půjdu, pojedu</span> bei einer gerichteten Bewegung. <span lang="cs">budu chodit, budu jezdit</span> bei Wiederholung.</p></details>` : "");
}

function progressPanel() {
  const {entries, attempts, correct} = counters();
  const next = nextReview() || "—";
  const byChapter = new Map();
  for (const [key, task] of tasks) {
    const entry = progress[key];
    if (!entry) continue;
    const row = byChapter.get(task.card.chapter) || {trained: 0, correct: 0, attempts: 0, due: 0};
    row.trained++;
    row.correct += entry.correct;
    row.attempts += entry.attempts;
    row.due += Number(isDue(task));
    byChapter.set(task.card.chapter, row);
  }
  return head("Dein Fortschritt", "Dein Lernstand wird lokal in diesem Browserprofil gespeichert.") +
    stats([[entries.length, "Geübte Aufgaben"], [due().length, "Jetzt fällig"],
      [attempts ? Math.round(correct / attempts * 100) + " %" : "—", "Richtige Antworten"],
      [next, "Nächster geplanter Termin"]]) +
    `<section class="panel section"><h2>Nach Thema</h2>
    ${byChapter.size ? `<div class="table-wrap"><table>
    <thead><tr><th>Thema</th><th>Geübt</th><th>Richtig / Versuche</th><th>Fällig</th></tr></thead><tbody>
    ${[...byChapter.entries()].sort().map(([chapter, row]) => `<tr><th scope="row">${escape(formatSource(chapter))}</th>
      <td>${row.trained}</td><td>${row.correct} / ${row.attempts}</td><td>${row.due}</td></tr>`).join("")}</tbody></table></div>`
      : "<p>Bearbeite eine Aufgabe, um deinen Lernstand hier zu sehen.</p>"}
    <p class="formula">Richtige Antworten führen zu Abständen von 1, 3, 7, 14, 30 und 60 Tagen. Fehler und Akzentfehler kannst du sofort wiederholen. Sobald du die Aufgabe richtig beantwortest, hat sie einen neuen Termin. Richtung und Übungsart werden getrennt gespeichert.</p>
    <div class="actions">${link("Wiederholen", "wiederholen", true)}</div></section>`;
}
const filenames = ["00_Introduction","01_Verbindungswoerter","02_Zeit_und_Haeufigkeit","03_Natuerliche_Gespraechswoerter",
  "04_Fragewoerter","05_Unbestimmte_Woerter","06_Alltagsverben","07_Praepositionen_und_Faelle","08_Satzanfaenge",
  "09_Ueberlebenssaetze","10_Satzbau_und_Erzaehlen","11_Die_20_wichtigsten_Woerter","12_Alltagsdialoge",
  "13_Abschlusspruefung","14_Freies_Sprechen","15_Zieltext","16_Outro"];
const localS01 = "../Czech_Speaking_Academy/S01_Essential_Czech/";
const lekceChat = "chatgpt-conversation://6af98f73-4820-83ed-a405-ec7e5ace50fd";
const academyChat = "chatgpt-conversation://6af98dac-36e0-83eb-bf9a-72a363b3df4f";

function readingText(reading) {
  let lang = "de";
  let rendered = "";
  let inBlock = false;
  for (const line of reading.split("\n")) {
    if (/^\[(VOCABULARY|EXERCISE)_START\]/.test(line)) inBlock = true;
    if (/^\[(VOCABULARY|EXERCISE)_END\]/.test(line)) inBlock = false;
    if (inBlock || !line.trim()) continue;
    if (line === "[DE]") lang = "de";
    if (/^\[CZ(?:_SLOW|_NORMAL)?\]/.test(line)) lang = "cs";
    if (line.startsWith("[SUBSECTION] ")) rendered += `<h3 class="section">${escape(line.slice(13))}</h3>`;
    else if (!line.startsWith("[")) rendered += `<p lang="${lang}">${escape(line)}</p>`;
  }
  return rendered;
}
const listening = {chapter: "01", dialogue: "0", role: "all", turn: 0};
function chooseListening(chapter) {
  Object.assign(listening, {chapter, dialogue: "0", turn: 0});
}
function listeningPanel() {
  const {chapter, dialogue, role, turn} = listening;
  const scenes = LISTENING[chapter];
  const scene = scenes[Number(dialogue)];
  const [speaker, de, cs] = scene.turns[turn];
  const ownTurn = role === speaker;
  const entries = Object.keys(LISTENING).sort();
  const chapterId = /^\d{2}$/.test(chapter);
  const original = chapterId ? localS01 + filenames[Number(chapter)] + ".mp3" : moduleChapters[chapter]?.audio;
  const clip = `listening/${chapter}-${Number(dialogue) + 1}-${turn + 1}.m4a`;
  const lineButtons = `<div class="actions"><button type="button" class="btn primary" data-action="listen-play" data-speed="1">Zeile hören</button>
    <button type="button" class="btn" data-action="listen-play" data-speed="0.76">Langsam hören</button></div>`;
  return head("Hören & Nachsprechen", "Hör einen kurzen Podcast, sprich den Dialog Zeile für Zeile nach oder übernimm eine Rolle.") +
    `<div class="controls">${select("listenChapter", "Kapitel", entries.map(id => [id, formatSource(id)]), chapter)}</div>
    <section class="panel"><h2>Mini-Podcast</h2>
      <p class="micro">Zwei kurze Passagen mit deutschen Übersetzungen und Nachsprechpausen. Danach hörst du den ersten Dialog auf Tschechisch.</p>
      <audio controls preload="none" aria-label="Mini-Podcast" src="listening/${escape(chapter)}.m4a"></audio>
      ${original ? `<details><summary>Originale Podcastfolge</summary><audio controls preload="none" src="${escape(original)}" aria-label="Originale Podcastfolge"></audio></details>` : ""}
    </section>
    <section class="panel"><h2>Dialog üben</h2>
      <div class="controls section">${select("dialogue", "Dialog", scenes.map((item, i) => [String(i), item.title]), dialogue)}
        ${select("role", "Übungsart", [["all", "Alle Zeilen nachsprechen"], ["A", "Rolle A sprechen"], ["B", "Rolle B sprechen"]], role)}</div>
      <div class="formula">
        <p class="meta"><span class="tag">Rolle ${escape(speaker)}</span><span class="micro">Zeile ${turn + 1} / ${scene.turns.length}</span></p>
        ${ownTurn ? `<p class="prompt">${escape(de)}</p><p>Sprich deinen Satz auf Tschechisch.</p>
          <details><summary>Muster aufdecken und hören</summary><p class="answer" lang="cs">${escape(cs)}</p>${lineButtons}</details>`
          : `<p class="prompt" lang="cs">${escape(cs)}</p>${lineButtons}<details><summary>Deutsch anzeigen</summary><p>${escape(de)}</p></details>`}
        <audio id="line-audio" preload="none" src="${escape(clip)}" hidden></audio>
        <p id="audio-status" role="status"></p>
      </div>
      <div class="actions">
        <button type="button" class="btn" data-action="listen-back" ${turn === 0 ? "disabled" : ""}>← Vorige Zeile</button>
        <button type="button" class="btn" data-action="listen-next" ${turn + 1 === scene.turns.length ? "disabled" : ""}>Nächste Zeile →</button>
      </div>
    </section>`;
}
function sourcesPanel() {
  const chapter = moduleChapters[material];
  const audio = chapter ? chapter.audio : localS01 + filenames[Number(material)] + ".mp3";
  const entries = [...Object.keys(S01.chapters), ...Object.keys(moduleChapters)];
  const manuscript = readingText(chapter?.reading ?? S01.reading[material]);
  return head("Material & Quellen", "Lies die Dialoge und Manuskripte oder hör die verfügbaren Podcastfolgen.") +
    `<section class="panel">
      <div class="controls">${select("material", "Kapitel", entries.map(id => [id, formatSource(id)]), material)}</div>
      ${chapter?.czechTitle ? `<h2 lang="cs">${escape(chapter.czechTitle)}</h2>` : ""}
      ${audio ? `<audio controls preload="none" src="${escape(audio)}"></audio>` : "<p class='micro'>Für dieses Kapitel liegt im Projekt kein Podcast-Audio vor.</p>"}
      ${manuscript ? `<details ${chapter ? "" : "open"}><summary>Manuskript zur Folge</summary>${manuscript}</details>` : ""}
      ${(chapter?.dialogues || []).map(({title, turns}) => `<details><summary>${escape(title)}</summary>
        ${turns.map(([role, de, cs]) => `<blockquote><p lang="cs"><strong>${escape(role)}</strong> · ${escape(cs)}</p><p>${escape(de)}</p></blockquote>`).join("")}</details>`).join("")}
      ${cards.some(card => card.chapter === material) ? `<div class="actions">${link("Übungen zum Kapitel", "abruf/" + (chapter ? material : "s01-" + material), true)}</div>` : ""}
    </section>
    <section class="panel"><h2>Woher kommen die Übungen?</h2>
      <p><strong>S01.</strong> Alle 208 Vokabelzeilen und 120 Übungszeilen aus dem geprüften lokalen Master. Beispielsätze sind zusätzlich im Schreibtraining und, soweit sie mehrere Wörter enthalten, im Satzbau verfügbar.</p>
      ${Object.entries(MODULES).map(([id, data]) => `<p><strong>${id}.</strong> ${data.added ? "Neu erstelltes Aufbaumodul" : "Vorhandener Projektmaster"} · ${escape(data.file)} · ${data.counts.vocab} Vokabeln, ${data.counts.sentences} Satzpaare aus Übungen und Dialogen, ${data.counts.dialogues} Dialoge.</p>`).join("")}
      <p><strong>Lekce 01.</strong> Wortschatz, Satzmuster und Grammatik nach der Zusammenfassung und den verfügbaren Fotos der <a href="${lekceChat}">Textbook Library</a>. Die App nutzt daraus ausgewählte Inhalte und eigene Übungsvarianten. Abbildungen und vollständige Buchübungen sind im Lehrbuchchat.</p>
      <p><strong>Konditional.</strong> Regeln aus <a href="${academyChat}">Chat 01 — Speaking Academy</a> mit eigenen Übungssätzen zu <span lang="cs">bych, kdybych, abych</span>.</p>
      <p><strong>Allgemeine Ergänzungen.</strong> Die vollständigen Verbtabellen, die Fallübersicht sowie die eigens erstellten Lückensätze ergänzen S01 und Lekce 01. Der Explorer behandelt den heute üblichen Konditional mit einer l-Form.</p>
      <p>Referenzen der tschechischen Sprachberatung <a href="https://prirucka.ujc.cas.cz/?id=575">Konditional</a> · <a href="https://prirucka.ujc.cas.cz/?id=580">Reflexive Formen</a> · <a href="https://prirucka.ujc.cas.cz/?slovo=j%C3%ADt">jít</a> · <a href="https://prirucka.ujc.cas.cz/?slovo=jet">jet</a></p>
    </section>`;
}
function render(focus) {
  nav.innerHTML = Object.entries(routes).map(([key, [title, icon]]) => `<a href="#${key}" ${key === page ? 'aria-current="page"' : ""}><span class="nav-icon" aria-hidden="true">${icon}</span>${title}</a>`).join("");
  const sourceLink = document.querySelector(".sidebar-source");
  if (page === "material") sourceLink.setAttribute("aria-current", "page");
  else sourceLink.removeAttribute("aria-current");
  const content = page === "start" ? home() : page === "grammatik" ? explorerPanel() : page === "regeln" ? referencePanel() : page === "fortschritt" ? progressPanel() : page === "material" ? sourcesPanel() : page === "hoeren" ? listeningPanel() : practicePanel();
  for (const player of root.querySelectorAll("audio")) player.pause();
  root.innerHTML = (!storageAvailable ? "<p class='result' role='status'>Dieser Browser lässt hier keinen dauerhaften Speicher zu. Der Lernstand bleibt für diese Sitzung erhalten.</p>" : "") + content;
  if (page === "regeln") grammarResults();
  if (focus) root.querySelector(focus)?.focus({preventScroll: true});
}
function navigate() {
  const [route, filter] = location.hash.slice(1).split("/");
  if (route === "content") {
    root.focus();
    return;
  }
  page = Object.hasOwn(routes, route) || route === "material" ? route : "start";

  if (page === "material" && Object.hasOwn(moduleChapters, filter)) material = filter;
  if (page === "hoeren" && Object.hasOwn(LISTENING, filter)) chooseListening(filter);

  if (preferences[page] && filter) {
    const chapter = filter === "konditional" ? "K" : filter === "lekce" ? "L1" : (Object.hasOwn(MODULES, filter) || Object.hasOwn(moduleChapters, filter) ? filter : filter.match(/^s01-(\d{2})$/)?.[1]);
    if (chapter) Object.assign(preferences[page], {chapter}, page === "abruf" ? {direction: "de-cs", kind: filter === "konditional" ? "sentence" : "all"} : {});
  }
  if (decks[page] || page === "wiederholen") startSession();
  render();
  root.focus({preventScroll: true});
  window.scrollTo(0, 0);
}
function submit(value, forced) {
  if (!session?.task || session.outcome) return;
  const task = session.task;
  const result = forced || grade(value, acceptedAnswers(task), task.czech);
  session.submitted = value.trim();
  session.outcome = result;
  session.counts[result]++;
  session.correction = record(task, result);
  render('[data-action="next"]');
}
root.addEventListener("play", event => {
  for (const player of root.querySelectorAll("audio")) {
    if (player !== event.target) player.pause();
  }
}, true);
root.addEventListener("input", event => {
  if (page !== "regeln" || event.target.name !== "grammarQuery") return;
  referenceFilter.query = event.target.value;
  grammarResults();
});
root.addEventListener("change", event => {
  const input = event.target;
  const {name, value} = input;
  if (page === "regeln" && name === "grammarGroup") {
    referenceFilter.group = value;
    grammarResults();
    return;
  }
  if (page === "grammatik" && Object.hasOwn(explorer, name)) {
    explorer[name] = name === "negative" ? input.checked : value;
  } else if (page === "material" && name === "material") {
    material = value;
  } else if (page === "hoeren" && ["listenChapter", "dialogue", "role"].includes(name)) {
    if (name === "listenChapter") chooseListening(value);
    if (name === "dialogue") Object.assign(listening, {dialogue: value, turn: 0});
    if (name === "role") Object.assign(listening, {role: value, turn: 0});
  } else if (preferences[page] && Object.hasOwn(preferences[page], name)) {
    preferences[page][name] = value;
    deckControls();
    startSession();
  } else {
    return;
  }
  render(`[name="${name}"]`);
});
root.addEventListener("submit", event => {
  event.preventDefault();
  submit(event.target.elements.answer.value);
});
root.addEventListener("click", event => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const {action, index, letter} = target.dataset;
  if (action === "listen-play") {
    const player = root.querySelector("#line-audio");
    const status = root.querySelector("#audio-status");
    player.currentTime = 0;
    player.playbackRate = Number(target.dataset.speed);
    player.play().then(() => { status.textContent = ""; })
      .catch(() => { status.textContent = "Diese Aufnahme konnte nicht abgespielt werden."; });
    return;
  }
  if (action === "listen-back" || action === "listen-next") {
    listening.turn += action === "listen-next" ? 1 : -1;
    return render(`[data-action="${action}"]:not(:disabled), [data-action="listen-play"]`);
  }
  if (action === "letter") {
    const input = root.querySelector('[name="answer"]');
    input.setRangeText(letter, input.selectionStart, input.selectionEnd, "end");
    input.focus({preventScroll: true});
    return;
  }
  if (action === "check") return submit(session.picked.map(i => session.tokens[i]).join(" "));
  if (action === "known" || action === "unknown") return submit("", action === "known" ? "ok" : "miss");
  if (action === "accept" && session.outcome === "miss") {
    session.outcome = "ok";
    session.counts.miss--;
    session.counts.ok++;
    record(session.task, "ok", session.correction);
    return render('[data-action="next"]');
  }
  if (action === "next") {
    session.index++;
    loadQuestion();
    return render('[name="answer"], [data-action="reveal"], [data-action="pick"], [data-action="restart"]');
  }
  if (action === "restart") {
    startSession();
    return render('[name="answer"], [data-action="reveal"], [data-action="pick"], [data-action="restart"]');
  }
  if (action === "reveal") {
    session.revealed = true;
    return render('[data-action="known"]');
  }
  if (action === "pick") session.picked.push(Number(index));
  if (action === "remove") session.picked = session.picked.filter(i => i !== Number(index));
  if (action === "clear") session.picked = [];
  render(action === "remove" ? `[data-action="pick"][data-index="${index}"]` : '[data-action="pick"], [data-action="check"]');
});
window.addEventListener("hashchange", navigate);
window.addEventListener("storage", event => {
  if (event.key !== storeKey && event.key !== null) return;
  try { progress = JSON.parse(event.newValue || "{}") || {}; } catch { return; }
  if (page === "start" || page === "fortschritt") render();
});
navigate();
