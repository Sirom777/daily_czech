"use strict";

// Present forms in person order, or simple future forms for perfective verbs.
const verbRows = [
  ["být","sein","jsem jsi je jsme jste jsou","byl"],
  ["mít","haben, sollen","mám máš má máme máte mají","měl"],
  ["dělat","machen","dělám děláš dělá děláme děláte dělají","dělal"],
  ["chtít","wollen, möchten","chci chceš chce chceme chcete chtějí","chtěl"],
  ["moct","können, dürfen","můžu můžeš může můžeme můžete můžou","mohl"],
  ["muset","müssen","musím musíš musí musíme musíte musejí","musel"],
  ["potřebovat","brauchen","potřebuji potřebuješ potřebuje potřebujeme potřebujete potřebují","potřeboval"],
  ["vědět","wissen","vím víš ví víme víte vědí","věděl"],
  ["znát","kennen","znám znáš zná známe znáte znají","znal"],
  ["umět","etwas beherrschen","umím umíš umí umíme umíte umějí","uměl"],
  ["rozumět","verstehen","rozumím rozumíš rozumí rozumíme rozumíte rozumějí","rozuměl"],
  ["myslet","denken","myslím myslíš myslí myslíme myslíte myslí","myslel"],
  ["říct","sagen","řeknu řekneš řekne řekneme řeknete řeknou","řekl","dok"],
  ["mluvit","sprechen","mluvím mluvíš mluví mluvíme mluvíte mluví","mluvil"],
  ["ptát se","fragen","ptám ptáš ptá ptáme ptáte ptají","ptal"],
  ["jít","gehen (in eine Richtung)","jdu jdeš jde jdeme jdete jdou","šel","půjdu půjdeš půjde půjdeme půjdete půjdou","šl"],
  ["jet","fahren (in eine Richtung)","jedu jedeš jede jedeme jedete jedou","jel","pojedu pojedeš pojede pojedeme pojedete pojedou"],
  ["chodit","gehen (regelmäßig)","chodím chodíš chodí chodíme chodíte chodí","chodil"],
  ["jezdit","fahren (regelmäßig)","jezdím jezdíš jezdí jezdíme jezdíte jezdí","jezdil"],
  ["přijít","kommen, ankommen","přijdu přijdeš přijde přijdeme přijdete přijdou","přišel","dok","přišl"],
  ["dát","geben","dám dáš dá dáme dáte dají","dal","dok"],
  ["vzít","nehmen","vezmu vezmeš vezme vezmeme vezmete vezmou","vzal","dok"],
  ["dostat","bekommen","dostanu dostaneš dostane dostaneme dostanete dostanou","dostal","dok"],
  ["hledat","suchen","hledám hledáš hledá hledáme hledáte hledají","hledal"],
  ["najít","finden","najdu najdeš najde najdeme najdete najdou","našel","dok","našl"],
  ["čekat","warten","čekám čekáš čeká čekáme čekáte čekají","čekal"],
  ["vidět","sehen","vidím vidíš vidí vidíme vidíte vidí","viděl"],
  ["slyšet","hören","slyším slyšíš slyší slyšíme slyšíte slyší","slyšel"],
  ["cítit se","sich fühlen","cítím cítíš cítí cítíme cítíte cítí","cítil"],
  ["líbit se","gefallen","líbím líbíš líbí líbíme líbíte líbí","líbil"],
  ["pracovat","arbeiten","pracuji pracuješ pracuje pracujeme pracujete pracují","pracoval"],
  ["bydlet","wohnen","bydlím bydlíš bydlí bydlíme bydlíte bydlí","bydlel"],
  ["zkusit","versuchen","zkusím zkusíš zkusí zkusíme zkusíte zkusí","zkusil","dok"],
  ["začít","anfangen","začnu začneš začne začneme začnete začnou","začal","dok"],
  ["učit se","lernen","učím učíš učí učíme učíte učí","učil"],
  ["jíst","essen","jím jíš jí jíme jíte jedí","jedl"],
  ["přát si","sich wünschen","přeji přeješ přeje přejeme přejete přejí","přál"],
  ["volat","rufen, anrufen","volám voláš volá voláme voláte volají","volal"],
  ["studovat","studieren","studuji studuješ studuje studujeme studujete studují","studoval"],
  ["učit","unterrichten","učím učíš učí učíme učíte učí","učil"],
];
const verbs = Object.fromEntries(verbRows.map(([name, de, finite, past, future = "", stem = past]) => [
  name, {de, finite: finite.split(" "), past, future, stem,
    clitic: name.split(" ")[1] || "", infinitive: name.split(" ")[0]}
]));

const people = ["já · ich", "ty · du", "on / ona / ono", "my · wir", "vy · ihr / Sie (Plural)", "oni / ony / ona", "Vy · Sie (eine Person)"];
const modes = {
  present: "Gegenwart", past: "Vergangenheit", future: "Zukunft",
  conditional: "Konditional · würde", kdyby: "kdyby · wenn", aby: "aby · damit / dass"
};
const genderChoices = {
  singular: [["m","Maskulin · -l"],["f","Feminin · -la"],["n","Neutrum · -lo"]],
  plural: [["i","Maskulin belebt / gemischt · -li"],["y","Feminin / maskulin unbelebt · -ly"],["a","Neutrum · -la"]]
};
const conditionalAux = ["bych","bys","by","bychom","byste","by"];
const pastAux = ["jsem","jsi","","jsme","jste",""];
const futureAux = ["budu","budeš","bude","budeme","budete","budou"];

function conjugate(name, person, gender, mode, neg = false) {
  const v = verbs[name];
  const p = person === 6 ? 4 : person;
  const negative = word => neg ? "ne" + word : word;
  const join = (...parts) => parts.filter(Boolean).join(" ");
  const participle = gender === "m" ? v.past : v.stem + ({f:"a",n:"o",i:"i",y:"y",a:"a"}[gender]);
  const reflexiveS = v.clitic && v.clitic + "s";
  const lForm = negative(participle);

  if (mode === "present") {
    if (v.future === "dok") return "";
    const finite = v.finite[p];
    return join(neg && name === "být" && p === 2 ? "není" : negative(finite), v.clitic);
  }
  if (mode === "future") {
    if (v.future === "dok") return join(negative(v.finite[p]), v.clitic);
    if (v.future) return join(negative(v.future.split(" ")[p]), v.clitic);
    return join(negative(futureAux[p]), v.clitic, name === "být" ? "" : v.infinitive);
  }
  if (mode === "past") return p === 1 && reflexiveS
    ? join(lForm, reflexiveS) : join(lForm, pastAux[p], v.clitic);
  const aux = p === 1 && reflexiveS ? "by" : conditionalAux[p];
  const clitic = p === 1 && reflexiveS ? reflexiveS : v.clitic;
  if (mode === "conditional") return join(lForm, aux, clitic);
  return join((mode === "kdyby" ? "kdy" : "a") + aux, clitic, lForm);
}

const grammarNotes = {
  present: "Die Verbendung zeigt meist die Person. Personalpronomen stehen oft zur Betonung. Bei být lautet die verneinte dritte Person Singular není.",
  past: "Die l-Form richtet sich nach Genus und Zahl. In der 3. Person entfällt das Hilfsverb. Bei ty + se/si heißt es ses/sis, zum Beispiel Učil ses.",
  future: "Unvollendete Verben bilden das Futur meist mit budu + Infinitiv. Být hat budu ohne Infinitiv. Jít und jet haben půjdu und pojedu. Vollendete Verben wie přijít haben einfache Zukunftsformen.",
  conditional: "Die l-Form steht mit bych, bys, by, bychom, byste oder by. Im Satz stehen diese kurzen Formen meist nach dem ersten Satzglied. Bei ty + se/si heißt es by ses/by sis. Mohl bych = ich könnte, chtěl bych = ich möchte, měl bych pracovat = ich sollte arbeiten.",
  kdyby: "Kdyby bedeutet „wenn“ bei einer angenommenen Bedingung. Die Person steckt in kdybych, kdybys, kdyby, kdybychom, kdybyste, kdyby. Beispiel: Kdybych měl čas, šel bych ven. Wenn ich Zeit hätte, würde ich rausgehen.",
  aby: "Aby leitet oft einen Zweck oder einen gewünschten Sachverhalt ein. Beispiel: Mluvím pomalu, abys mi rozuměl. Ich spreche langsam, damit du mich verstehst. Bei ty + se/si steht aby ses / aby sis."
};
