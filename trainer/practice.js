"use strict";

const lekceVocabulary = [
  ["Wer ist das?", "Kdo je to?"],
  ["Guten Tag.", "Dobrý den."],
  ["Hallo. / Tschüss.", "Ahoj."],
  ["Auf Wiedersehen.", "Na shledanou."],
  ["Freut mich.", "Těší mě."],
  ["ich", "já"], ["du", "ty"], ["er", "on"], ["sie (Singular)", "ona"],
  ["es", "ono"], ["wir", "my"], ["ihr / Sie", "vy"],
  ["sie (Plural, maskulin belebt oder gemischt)", "oni"],
  ["sie (Plural, feminin oder maskulin unbelebt)", "ony"], ["sie (Plural, neutrum)", "ona"],
  ["Student", "student"], ["Studentin", "studentka"],
  ["Tschechien", "Česko"], ["Deutschland", "Německo"],
  ["Tscheche", "Čech"], ["Tschechin", "Češka"], ["Deutscher", "Němec"], ["Deutsche (Frau)", "Němka"],
  ["auf Tschechisch", "česky"], ["auf Deutsch", "německy"],
  ["Guten Morgen", "Dobré ráno"], ["Guten Abend", "Dobrý večer"], ["Gute Nacht", "Dobrou noc"],
  ["Bis dann", "Tak zatím"], ["Schönen Tag noch", "Hezký den"],
  ["Mach's gut", "Měj se hezky"], ["Machen Sie es gut", "Mějte se hezky"],
  ["ja", "ano"], ["nein", "ne"], ["danke", "děkuju / děkuji"],
  ["ich danke Ihnen", "děkuju vám / děkuji vám"], ["ich danke dir", "děkuju ti / děkuji ti"],
  ["bitte", "prosím"], ["ich bitte Sie", "prosím vás"], ["ich bitte dich", "prosím tě"],
  ["entschuldige", "promiň"], ["entschuldigen Sie", "promiňte"], ["Entschuldigung", "pardon"],
  ["Österreich", "Rakousko"], ["Österreicher", "Rakušan"], ["Österreicherin", "Rakušanka"],
  ["Frankreich", "Francie"], ["Franzose", "Francouz"], ["Französin", "Francouzka"], ["auf Französisch", "francouzsky"],
  ["England", "Anglie"], ["Engländer", "Angličan"], ["Engländerin", "Angličanka"], ["auf Englisch", "anglicky"],
  ["USA", "USA / Amerika"], ["Amerikaner", "Američan"], ["Amerikanerin", "Američanka"],
  ["Italien", "Itálie"], ["Italiener", "Ital"], ["Italienerin", "Italka"], ["auf Italienisch", "italsky"],
  ["Spanien", "Španělsko"], ["Spanier", "Španěl"], ["Spanierin", "Španělka"], ["auf Spanisch", "španělsky"],
  ["Russland", "Rusko"], ["Russe", "Rus"], ["Russin", "Ruska"], ["auf Russisch", "rusky"],
  ["Schweiz", "Švýcarsko"], ["Schweizer", "Švýcar"], ["Schweizerin", "Švýcarka"],
  ["Sportler", "sportovec"], ["Redakteur", "redaktor"], ["Redakteurin", "redaktorka"],
  ["Manager", "manažer"], ["Managerin", "manažerka"], ["Polizistin", "policistka"],
  ["Herr (Anrede)", "pan"], ["Frau (Anrede)", "paní"], ["Treffen", "setkání"],
  ["studieren", "studovat"], ["unterrichten", "učit"], ["anrufen", "volat"],
  ["Wirtschaft", "ekonomika"], ["Praktikum", "praktikum"], ["Pädagogik", "pedagogika"],
  ["Deutsch (die Sprache)", "němčina"], ["Literatur", "literatura"], ["Prag", "Praha"],
  ["in Tschechien", "v Česku"], ["in Prag", "v Praze"], ["in Deutschland", "v Německu"],
  ["in Berlin", "v Berlíně"], ["in Regensburg", "v Regensburgu"],
  ["viel / sehr", "moc"], ["schon", "už"], ["noch", "ještě"], ["alles", "všechno"],
  ["ganz / ziemlich", "docela"], ["gut", "dobře"], ["leider", "bohužel"], ["schade", "škoda"],
  ["hier", "tady"], ["zu Hause", "doma"], ["nach Hause", "domů"], ["Zeit", "čas"], ["Jahr", "rok"],
  ["Kino", "kino"], ["Golf", "golf"], ["Jazz", "jazz"], ["Tischtennis", "ping-pong"],
  ["Bier", "pivo"], ["Wein", "víno"], ["Auto", "auto"], ["gern", "rád / ráda"],
  ["wer", "kdo"], ["was", "co"], ["wo", "kde"], ["woher", "odkud"], ["wie", "jak"],
  ["lange", "dlouho"], ["einmal", "jednou"], ["und", "a"], ["auch", "taky"], ["aber", "ale"],
  ["deshalb", "proto"], ["etwa", "asi"], ["so / also", "tak"], ["ein wenig", "trochu"],
  ["sein", "být"], ["haben", "mít"], ["machen", "dělat"], ["sprechen", "mluvit"],
  ["wohnen", "bydlet"], ["verstehen", "rozumět"], ["etwas beherrschen", "umět"], ["lernen", "učit se"],
  ["kennen", "znát"], ["arbeiten", "pracovat"], ["geben", "dát"], ["müssen", "muset"], ["suchen", "hledat"]
];

const lekceSentences = [
  ["Ich bin Robert.", "Já jsem Robert.", "Jsem Robert."],
  ["Das ist Petr.", "Je to Petr.", "To je Petr."],
  ["Ich bin Deutscher.", "Jsem Němec."],
  ["Ich bin Deutsche.", "Jsem Němka."],
  ["Bist du Student?", "Jsi student?"],
  ["Wir sind in Prag.", "Jsme v Praze."],
  ["Hast du ein Auto?", "Máš auto?"],
  ["Wir haben ein Problem.", "Máme problém."],
  ["Ich soll arbeiten.", "Mám pracovat."],
  ["Sprichst du Tschechisch?", "Mluvíš česky?"],
  ["Ich spreche ein wenig Tschechisch.", "Mluvím trochu česky."],
  ["Wo wohnen Sie?", "Kde bydlíte?"],
  ["Haben Sie Zeit?", "Máte čas?"],
  ["Wie geht es Ihnen?", "Jak se máte?"],
  ["Wie geht es dir?", "Jak se máš?"],
  ["Ich wohne in Brünn.", "Bydlím v Brně."],
  ["Ich habe keine Zeit.", "Nemám čas."],
  ["Sie ist keine Studentin.", "Není studentka.", "Ona není studentka."],
  ["Wie lange lernst du Tschechisch?", "Jak dlouho se učíš česky?"],
  ["Woher kommen Sie?", "Odkud jste?"],
  ["Bitte noch einmal.", "Ještě jednou, prosím.", "Prosím, ještě jednou."],
  ["Es geht mir ganz gut.", "Mám se docela dobře."],
  ["Was nehmen Sie? (beim Essen oder Trinken)", "Co si dáte?"],
  ["Ich nehme ein Bier.", "Dám si pivo."],
  ["Entschuldigung, das verstehe ich nicht.", "Pardon, tomu nerozumím.", "Pardon, nerozumím tomu."],
  ["Tschechisch unterrichte ich in Prag.", "Česky učím v Praze."],
  ["Filip hat heute Zeit.", "Filip má dnes čas.", "Dnes má Filip čas.", "Dnes má čas Filip.", "Čas má dnes Filip."],
  ["Hat Filip heute Zeit?", "Má Filip dnes čas?", "Má dnes Filip čas?"],
  ["Ich arbeite nicht in Berlin.", "Nepracuju v Berlíně.", "Nepracuji v Berlíně."],
  ["Frau Svobodová, sind Sie hier?", "Paní Svobodová, jste tady?"],
  ["Herr Svoboda, ist Julia zu Hause?", "Pane Svoboda, je Julia doma?"],
  ["Er studiert Wirtschaft in Prag.", "Studuje ekonomiku v Praze.", "V Praze studuje ekonomiku."],
  ["Sprechen Sie Deutsch?", "Mluvíte německy?"],
  ["Wollen wir ein Bier trinken?", "Dáme si pivo?"]
];

const conditionalSentences = [
  ["Ich (m.) würde arbeiten.", "Pracoval bych."],
  ["Ich (f.) könnte kommen.", "Mohla bych přijít."],
  ["Ich (m.) sollte arbeiten.", "Měl bych pracovat."],
  ["Ich (f.) wäre zu Hause.", "Byla bych doma."],
  ["Ich (m.) hätte gern einen Kaffee.", "Chtěl bych kávu."],
  ["Wir (gemischt) müssten gehen.", "Museli bychom jít."],
  ["Wir (Frauen) würden lernen.", "Učily bychom se."],
  ["Du (m.) würdest lernen.", "Učil by ses."],
  ["Du (f.) würdest dir etwas wünschen.", "Přála by sis něco."],
  ["Heute würdest du (m.) lernen.", "Dnes by ses učil."],
  ["Wenn wir (gemischt) Zeit hätten, würden wir rausgehen.", "Kdybychom měli čas, šli bychom ven."],
  ["Wenn du (f.) lernen würdest …", "Kdyby ses učila …"],
  ["Ich spreche langsam, damit du (m.) mich verstehst.", "Mluvím pomalu, abys mi rozuměl."],
  ["Damit du (f.) dir etwas wünschst …", "Aby sis něco přála …"],
  ["Könnten Sie (eine Frau) kommen?", "Mohla byste přijít?"],
  ["Ich (m.) würde heute nicht gehen.", "Dnes bych nešel.", "Nešel bych dnes."]
];

const caseDrills = [
  ["Jedu ___ Prahy.", "Ich fahre nach Prag.", "do", "do + Genitiv. Das Ziel ist hier do Prahy."],
  ["Bydlím v ___. (Brno)", "Ich wohne in Brünn.", "Brně", "v + Lokativ für den Ort. Brno → v Brně."],
  ["Jdu ze ___. (škola)", "Ich komme aus der Schule.", "školy", "z/ze + Genitiv für die Herkunft."],
  ["Jdu ___ doktorovi.", "Ich gehe zum Arzt.", "k", "k/ke + Dativ, oft für Personen.", "ke"],
  ["Jdu ke ___. (kamarád)", "Ich gehe zu einem Freund.", "kamarádovi", "ke + Dativ. kamarád → kamarádovi."],
  ["Jsem u ___. (kamarád)", "Ich bin bei einem Freund.", "kamaráda", "u + Genitiv bezeichnet hier den Aufenthaltsort."],
  ["Mám kávu bez ___. (cukr)", "Ich habe Kaffee ohne Zucker.", "cukru", "bez + Genitiv."],
  ["To je pro ___. (ty)", "Das ist für dich.", "tebe", "pro + Akkusativ. Nach der Präposition steht die volle Form tebe."],
  ["Jdeme přes ___. (most)", "Wir gehen über die Brücke.", "most", "přes + Akkusativ. Bei most sieht der Akkusativ wie der Nominativ aus."],
  ["Mluvíme o ___. (práce)", "Wir sprechen über die Arbeit.", "práci", "o + Lokativ beim Thema eines Gesprächs."],
  ["Jdu tam s ___. (kamarád)", "Ich gehe mit einem Freund dorthin.", "kamarádem", "s/se + Instrumental, wenn es „mit“ heißt."],
  ["Čekám před ___. (dům)", "Ich warte vor dem Haus.", "domem", "před + Instrumental für den Ort."],
  ["Jsem na ___. (koncert)", "Ich bin auf einem Konzert.", "koncertě", "na + Lokativ für den Aufenthaltsort.", "koncertu"],
  ["Jdu na ___. (koncert)", "Ich gehe auf ein Konzert.", "koncert", "na + Akkusativ für das Ziel."],
  ["Po ___ jdu domů. (práce)", "Nach der Arbeit gehe ich nach Hause.", "práci", "po + Lokativ in dieser Zeitangabe."],
  ["Jdu ___ kamaráda.", "Ich gehe von einem Freund weg.", "od", "od + Genitiv für den Ausgangspunkt bei einer Person."],
  ["Kvůli ___ zůstanu doma. (déšť)", "Wegen des Regens bleibe ich zu Hause.", "dešti", "kvůli + Dativ."],
  ["Čekám na ___. (autobus)", "Ich warte auf den Bus.", "autobus", "čekat na + Akkusativ."]
];

const motionDrills = [
  ["Právě ___ domů pěšky.", "Ich gehe gerade zu Fuß nach Hause.", "jdu", "jít → jdu. Eine gerichtete Bewegung zu Fuß."],
  ["Každý den ___ do práce pěšky.", "Ich gehe jeden Tag zu Fuß zur Arbeit.", "chodím", "chodit → chodím. Eine Gewohnheit zu Fuß."],
  ["Právě ___ vlakem do Prahy.", "Ich fahre gerade mit dem Zug nach Prag.", "jedu", "jet → jedu. Eine gerichtete Fahrt."],
  ["Každý týden ___ vlakem do Prahy.", "Ich fahre jede Woche mit dem Zug nach Prag.", "jezdím", "jezdit → jezdím. Eine regelmäßige Fahrt."],
  ["Zítra ___ pěšky domů. (jít, Futur)", "Morgen werde ich zu Fuß nach Hause gehen.", "půjdu", "jít hat die einfache Zukunftsform půjdu."],
  ["Zítra ___ do Prahy vlakem. (jet, Futur)", "Morgen werde ich mit dem Zug nach Prag fahren.", "pojedu", "jet hat die einfache Zukunftsform pojedu."],
  ["Včera jsem ___ domů pěšky. (ona)", "Gestern bin ich (weiblich) nach Hause gegangen.", "šla", "jít → šel, šla, šlo. Im Singular Feminin steht šla."],
  ["Včera jsme ___ vlakem do Prahy. (gemischte Gruppe)", "Gestern sind wir mit dem Zug nach Prag gefahren.", "jeli", "jet → jel, im gemischten Plural jeli."],
  ["Každý rok ___ do Rakouska autem. (my)", "Jedes Jahr fahren wir mit dem Auto nach Österreich.", "jezdíme", "jezdit → jezdíme. Das Subjekt ist my."],
  ["Teď ___ do školy pěšky. (oni)", "Sie gehen gerade zu Fuß zur Schule.", "jdou", "jít → jdou in der dritten Person Plural."],
  ["Příští rok ___ do školy pěšky každý den. (ty)", "Nächstes Jahr wirst du jeden Tag zur Schule laufen.", "budeš chodit", "Regelmäßige Bewegung: chodit bildet das Futur mit budeš."],
  ["Zítra ___ v šest. (přijít, já)", "Morgen komme ich um sechs an.", "přijdu", "přijít ist vollendet. Přijdu hat Zukunftsbedeutung."]
];

const lessons = {
  L1: "Lekce 01 · Kdo je to?",
  K: "Konditional · Speaking Academy",
  C: "Fälle und Präpositionen · Zusatzübungen",
  M: "Bewegungsverben · Zusatzübungen"
};

const caseRules = [
  ["Nominativ", "kdo? co?", "Petr je doma.", "Petr ist zu Hause."],
  ["Genitiv", "do, z/ze, od, bez, u, podle", "Jedu do Prahy.", "Ich fahre nach Prag."],
  ["Dativ", "k/ke, kvůli", "Jdu k doktorovi.", "Ich gehe zum Arzt."],
  ["Akkusativ", "pro, přes; na bei Zielen", "Jdu na koncert.", "Ich gehe auf ein Konzert."],
  ["Vokativ", "direkte Anrede", "Ahoj, Petře!", "Hallo, Petr!"],
  ["Lokativ", "v/ve, o; na beim Ort", "Jsem na koncertě.", "Ich bin auf einem Konzert."],
  ["Instrumental", "s/se („mit“); před, za beim Ort", "Jdu s kamarádem.", "Ich gehe mit einem Freund."]
];

// Czech forms learners can confuse in a sentence. Prefer these over generic fillers.
const confusionGroups = [
  "se si ses sis", "mi ti mu jí nám vám jim", "mě tě ho ji nás vás je",
  "jsem jsi jsme jste jsou", "bych bys by bychom byste", "kdybych kdybys kdyby kdybychom kdybyste",
  "abych abys aby abychom abyste", "budu budeš bude budeme budete budou",
  "já ty on ona my vy oni ony", "ten ta to ty", "tento tato toto", "můj moje mého mému",
  "v ve do z na u od k ke o s bez", "kde kam odkud", "doma domů", "tady sem odsud", "tam odtamtud",
  "včera dnes zítra", "ráno dopoledne odpoledne večer", "před po během", "dřív později",
  "proto protože přesto takže", "když kdyby až jestli", "někdo někde někam něco", "nikdo nikde nikam nic",
  "jdu jedu chodím jezdím", "jdeš jedeš chodíš jezdíš", "jdeme jedeme chodíme jezdíme",
  "šli jeli chodili jezdili", "šel šla šlo šli šly", "jel jela jelo jeli jely",
  "půjdu pojedu přijdu přijedu", "přijít přijet odejít odjet", "být byl byla byli byly",
  "mám máš má máme máte mají", "chci chceš chce chceme chcete chtějí",
  "můžu můžeš může můžeme můžete můžou", "muset moct chtít umět", "mohl mohla mohlo mohli mohly",
  "chtěl chtěla chtělo chtěli chtěly", "potřebuju potřebuješ potřebujeme potřebujete", "dělám děláš dělá děláme děláte dělají",
  "mluvím mluvíš mluví mluvíme mluvíte", "vím víš ví víme víte vědí",
  "rozumím rozumíš rozumí rozumíme rozumíte", "pracoval pracovala pracovalo pracovali pracovaly",
  "psát napsat dopsat", "číst přečíst dočíst", "koupit kupovat prodat", "čekat počkat",
  "praha praze prahy prahu", "brno brně brna brnem", "práce práci prací", "škola školy škole školu",
  "kamarád kamaráda kamarádovi kamarádem", "pokoj pokoje pokoji pokojem", "vlak vlaku vlakem",
  "jeden jedna jedno", "dva dvě dvou", "první druhý třetí"
].map(forms => forms.split(" "));

const confusionIndex = new Map();
for (const group of confusionGroups) {
  for (const word of group) {
    confusionIndex.set(word, [...(confusionIndex.get(word) || []), ...group.filter(other => other !== word)]);
  }
}

function sentenceDistractors(words) {
  const used = new Set(words);
  const variants = [...used].map(word => confusionIndex.get(word) || []);
  // Draw from different words before giving the same word a second alternative.
  const pools = variants.map(pool => pool.filter(word => !used.has(word)));
  const relevant = [];
  for (let i = 0; i < Math.max(0, ...pools.map(pool => pool.length)); i++) {
    for (const pool of pools) if (pool[i]) relevant.push(pool[i]);
  }
  const fallback = ["se", "si", "je", "do", "na", "by", "tam", "včera"];
  const count = Math.min(4, Math.max(2, Math.ceil(words.length / 3)));
  return [...new Set([...relevant, ...fallback])].filter(word => !used.has(word)).slice(0, count);
}
