"use strict";

// Rules match forms visible in the model sentence. Ambiguous prepositions get
// a case comment only in expressions where the surrounding words establish it.
const sentenceRules = [
  [/\b(?:by|kdyby|aby) (?:ses|sis)\b/u, "Beim Konditional mit ty und einem Reflexivpronomen steht ses oder sis. In Nebensätzen steht es direkt nach kdyby oder aby."],
  [/\bkdyby(?:chom|ste|ch|s)?\b/u, "Kdyby leitet eine angenommene Bedingung ein. Die Endung zeigt die Person, die l-Form zeigt zusätzlich Genus und Zahl."],
  [/\baby(?:chom|ste|ch|s)?\b/u, "Aby leitet hier einen Zweck oder einen gewünschten Sachverhalt ein. Die Person steckt in abych, abys, aby, abychom oder abyste."],
  [/\b(?:bychom|byste|bych|bys|by)\b/u, "Der Konditional kombiniert eine l-Form mit bych, bys, by, bychom oder byste. Das kurze Hilfswort steht im selbstständigen Satz meist nach dem ersten Satzglied."],
  [/\b(?:ses|sis)\b/u, "Ses und sis verbinden in der zweiten Person Singular das Reflexivpronomen mit der kurzen Hilfsverbform. In der Vergangenheit steht etwa učil ses statt učil jsi se."],
  [/(?:^| )(?:budu|budeš|bude|budeme|budete|budou) [^ ]+(?:t|ct|st)(?: |$)/u, "Das Futur besteht hier aus einer Form von být und einem Infinitiv. Das Hilfsverb zeigt die Person, der Infinitiv trägt die Bedeutung."],
  [/(?:^| )(?:půjdu|půjdeš|půjde|půjdeme|půjdete|půjdou|pojedu|pojedeš|pojede|pojedeme|pojedete|pojedou)(?: |$)/u, "Jít und jet bilden ihr Futur mit einer besonderen Vorsilbe. Půjdu gehört zu jít, pojedu zu jet."],
  [/(?:^| )(?:jdu|jdeš|jde|jdeme|jdete|jdou|jedu|jedeš|jede|jedeme|jedete|jedou|chodím|chodíš|chodí|chodíme|chodíte|jezdím|jezdíš|jezdí|jezdíme|jezdíte)(?: |$)/u, "Jít und jet bezeichnen typischerweise eine Bewegung in eine Richtung. Chodit und jezdit passen unter anderem zu regelmäßigen Wegen. Die Endung zeigt, wer unterwegs ist."],
  [/\b(?:jsem|jsi|jsme|jste) (?:se |si )?[^ ]+(?:l|la|lo|li|ly)(?: |$)|(?:^| )[^ ]+(?:l|la|lo|li|ly) (?:jsem|jsi|jsme|jste)\b/u, "Die Vergangenheit kombiniert die l-Form mit jsem, jsi, jsme oder jste. Die l-Form richtet sich nach Genus und Zahl der handelnden Person oder Gruppe."],
  [/(?:^| )(?:se (?:uč[íě]|pt[áa]|cít[íi]|m[áa]|potk[áa]|vr[áa]t|jmen|líb[íi]|sejd|ozv|domluv|podív|rozhod)[^ ]*|(?:uč[íě]|pt[áa]|cít[íi]|m[áa]|potk[áa]|vr[áa]t|jmen|líb[íi]|sejd|ozv|domluv|podív|rozhod)[^ ]* se)(?: |$)/u, "Se gehört hier zum Verb und steht typischerweise nach dem ersten Satzglied. Ein vorangestelltes Zeitwort kann es daher vor das Verb rücken."],
  [/\b(?:si dám|si dáme|dám si|dáme si|vezmu si|si vezmu|přeju si|přeji si|si přeju|si přeji|si koupím|koupím si)\b/u, "Si ist hier ein kurzes Reflexivpronomen. Es bezieht sich auf das Subjekt und steht im Satz meist zusammen mit anderen kurzen Wörtern nach dem ersten Satzglied."],
  [/\b(?:do|z|ze) (?:prahy|brna|práce|školy|knihovny|kina|parku|centra|rakouska|itálie|koncertu)\b/u, "Do verlangt den Genitiv und gibt hier ein Ziel an. Z oder ze steht ebenfalls mit Genitiv und bezeichnet bei Ortsangaben die Herkunft."],
  [/\b(?:v|ve) (?:praze|brně|práci|škole|knihovně|kině|parku|centru|rakousku|itálii)\b/u, "Für einen Ort, an dem etwas stattfindet, steht v oder ve hier mit Lokativ. Vergleiche v Praze mit do Prahy für ein Ziel."],
  [/\b(?:k|ke) (?:doktorovi|kamarádovi|evě|kašně|rozhledně)\b/u, "K oder ke steht mit Dativ und gibt hier ein Ziel oder die Richtung zu einer Person an."],
  [/\b(?:s|se) (?:kamarádem|kamarády|kolegyní|studentem|mnou|tebou|ním|ní|námi|vámi|nimi|evou)\b/u, "S oder se bedeutet hier „mit“ und verlangt den Instrumental. Die Präposition wird zusammen mit der folgenden Form gelernt."],
  [/\bna (?:koncertě|nádraží)\b/u, "Na kann mit Lokativ einen Aufenthaltsort bezeichnen. Bei einem Ziel kann na den Akkusativ verlangen, wie in na koncert."],
  [/\b(?:před|za) (?:domem|kinem|nádražím)\b/u, "Před oder za steht hier mit Instrumental und beantwortet die Frage, wo sich jemand oder etwas befindet."],
  [/\b(?:protože|přestože|ačkoli)\b/u, "Die Konjunktion verbindet Haupt- und Nebensatz. Protože gibt einen Grund an, přestože und ačkoli räumen einen Einwand ein. Ein Nebensatz hat keine deutsche Verbendstellung."],
  [/\b(?:takže|proto|přesto)\b/u, "Takže und proto markieren eine Folge, přesto einen Gegensatz zur Erwartung. Der folgende Teilsatz behält die tschechische Satzstellung."],
  [/(?:^| )(?:kde|kam|odkud|kdy|proč|jak|kolik|kdo|co) /u, "Fragewörter geben an, wonach gefragt wird: etwa kde nach einem Ort, kam nach dem Ziel und odkud nach der Herkunft. In direkten Fragen leiten sie meist den Fragesatz ein."],
  [/\b(?:jestli|pokud|až|když)\b/u, "Jestli kann „ob“ einleiten, pokud eine Bedingung. Až verweist oft auf einen zukünftigen Zeitpunkt, když kann einen Zeitpunkt oder eine Bedingung ausdrücken."],
  [/\b(?:není|nejsem|nejsi|nejsme|nejste|nejsou|nemám|nemáš|nemá|nemáme|nemáte|nemají|nevím|nevíš|neumím|nerozumím|nechci)\b/u, "Die Verneinung steckt im Verb. Bei být lautet die dritte Person Singular in der Verneinung není, während die übrigen Formen etwa nejsem und nejsou lauten."]
];

function sentenceNotes(answer) {
  const clean = answer.normalize("NFC").toLocaleLowerCase("cs").replace(/[^\p{L}\p{N}\s]/gu, " ").trim();
  const notes = sentenceRules.filter(([pattern]) => pattern.test(clean)).map(([, note]) => note).slice(0, 3);
  if (notes.length) return notes;
  const words = clean.split(/\s+/);
  const personLabels = ["ich", "du", "er/sie/es", "wir", "ihr/Sie", "sie (Plural)"];
  for (const [verb, entry] of Object.entries(verbs)) {
    const form = words.find(word => entry.finite.includes(word) && word !== "je");
    if (!form) continue;
    const people = personLabels.filter((_, i) => entry.finite[i] === form).join(" oder ");
    const use = entry.future === "dok" ? "Das vollendete Verb drückt mit dieser Form ein zukünftiges Ergebnis aus." : "Die Verbform zeigt die Person. Ein eigenes Subjektpronomen wird deshalb oft weggelassen.";
    return [`${form} ist eine Form von ${verb} (${entry.de}) und passt hier zu ${people}. ${use}`];
  }
  if (answer.trim().endsWith("?")) return ["In einer Frage zeigt ein Fragewort oft an, welche Information gesucht wird. Bei einer Ja-Nein-Frage kann die Wortfolge wie in einer Aussage bleiben. Die Intonation macht sie zur Frage."];
  if (/,/.test(answer)) return ["Lies den Satz in Sinnabschnitten. Das Komma markiert hier eine Gliederung. Wortgruppen innerhalb eines Satzglieds gehören beim Nachsprechen zusammen."];
  return ["Die tschechische Wortstellung hängt davon ab, was im Gespräch betont werden soll. Der Mustersatz zeigt eine mögliche Reihenfolge. Lies zuerst das Anfangsglied und suche dann das Verb, das die Aussage trägt."];
}
