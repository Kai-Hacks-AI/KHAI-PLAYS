// Preview Panel: German acceptance cases for the language contract (#215), dispatched on #241 (comment 8044833543).
// Written black-box from #215 and the Owner's clarifications of 2026-12-22 (comments 7963945395 and 7964013218). The checker's code, its
// README and its fixtures had not been opened when this file was committed. german-acceptance.mjs runs it.
//
// All prose here is original and written for these tests. The 1812-style samples imitate the spelling; they quote no edition.
//
// A case: { id, what, text, file, structure: 'ok' | 'error', segments: [[find, allowed verdicts]], ruling }
//   file        allowed results for the whole file: pass, fail, unknown
//   segments    `find` is text inside one passage; the finding that covers it must have one of the allowed verdicts:
//               match, mismatch, undetermined, or none (not judged at all, which is right for headings, code and metadata)
//   ruling      the contract does not settle the case: it runs, is printed and is not scored (none left: #241, comment 8045091238)
export const registry = [ // the private-use project registry (§1): subtag, meaning, base language, owner
  { subtag: 'khm1812', meaning: 'Spelling of an 1812 edition, kept verbatim', base: 'de', owner: 'Preview Panel test' },
];
export const cases = [];
const add = (id, what, text, expect) => cases.push({ id, what, text, structure: 'ok', ...expect });
// Every Play states its source in Estate (ruling on #241, comment 8046811551). A body with its own Source: line keeps it.
const sourced = body => /^(?:- )?Source:/m.test(body) ? body : /^## Estate\n/m.test(body) ? body.replace(/^## Estate\n/m, '## Estate\n\nSource: original work\n') : `## Estate\n\nSource: original work\n\n${body}`;
const play = (language, body, extra = '') => `---\ntitle: Der letzte Zug\ntype: play\n${language === null ? '' : `language: ${language}\n`}description: Two people wait for a train that may not run.\n${extra}---\n\n${sourced(body)}\n`;
// Another language stands in a section of its own, declared in the front matter (Owner direction, #215 comment 8050263745).
const inSections = map => `sections:\n${Object.entries(map).map(([k, v]) => `  ${k}: ${v}\n`).join('')}`;
const section = (...paragraphs) => `## Arc\n\n${paragraphs.join('\n\n')}`;
export const words = text => text.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).length;
const pass = ['pass'], fail = ['fail'], unknown = ['unknown'], M = ['match'], X = ['mismatch'], U = ['undetermined'], N = ['none'];

// ---------------------------------------------------------------- passages
const DE = 'Der Bahnhof ist schon dunkel, als Marta ihren Koffer neben die Bank stellt. Auf der Tafel steht noch immer derselbe Zug, obwohl seine Abfahrt vor einer Stunde gewesen wäre. Sie glaubt nicht mehr daran, aber sie setzt sich trotzdem, weil der Weg nach Hause länger ist als das Warten.';
const DE2 = 'Der Wärter löscht eine Lampe nach der anderen und fragt sie nicht, worauf sie wartet. Er kennt solche Gäste. Manche bleiben, bis es hell wird, und kaufen dann keine Fahrkarte, sondern nur einen Kaffee.';
const EN = 'The station is already dark when Marta sets her suitcase down beside the bench. The board still shows the same train, although it should have left an hour ago. She no longer believes in it, but she sits down anyway, because the walk home is longer than the waiting.';
const DA = 'Stationen er allerede mørk, da Marta stiller sin kuffert ved siden af bænken. På tavlen står der stadig det samme tog, selv om det skulle være kørt for en time siden. Hun tror ikke længere på det, men hun sætter sig alligevel, fordi vejen hjem er længere end ventetiden.';
const NL = 'Het station is al donker wanneer Marta haar koffer naast de bank zet. Op het bord staat nog steeds dezelfde trein, hoewel die een uur geleden had moeten vertrekken. Ze gelooft er niet meer in, maar ze gaat toch zitten, omdat de weg naar huis langer is dan het wachten.';
const LA = 'Statio iam obscura est cum Marta sarcinam suam iuxta scamnum ponit. In tabula idem tractus adhuc scriptus est, quamquam ante horam discedere debuit. Non iam credit, sed tamen considit, quia via domum longior est quam mora.';
const CH = 'Der Bahnhof ist schon dunkel, als Marta ihren Koffer neben die Bank stellt. Draussen auf der Strasse fährt das letzte Tram, und der Kondukteur grüsst sie, ohne anzuhalten. Sie weiss, dass sie den Fussweg nehmen müsste, doch er ist ihr zu gross und zu nass, und das Billett hat sie schon bezahlt.';
const GSW = 'Dr Bahnhof isch scho dunkel, wo d Marta ihre Koffer näbe s Bänkli stellt. Uf dr Tafele staht immer no dr gliich Zug, obwohl er scho vor ere Stund hätt sölle fahre. Si glaubt nümme dra, aber si hocket glich ab, will dr Wäg hei länger isch als s Warte.';
const BAR = 'Da Bahnhof is scho finsta, wia d Marta ihran Koffa nebm d Bank hinstoit. Auf da Tafi steht oiwei no da söibe Zug, obwoi a scho vor ana Stund hätt foahrn soin. Sie glaabt nimma dro, owa sie hockt se trotzdem hi, wei da Weg hoam länga is ois wia des Wartn.';
const NDS = 'De Bahnhoff is al düüster, as Marta ehrn Kuffer blangen de Bank henstellt. Op de Tafel steiht jümmers noch desülvige Tog, ofschoonst he al vör en Stünn harr afföhren schullt. Se glöövt dor nich mehr an, man se sett sik liekers dal, wieldat de Weg na Huus länger is as dat Töven.';
const G1812 = 'Es war einmal ein Müller, der hatte eine Tochter, die gieng alle Tage zu dem Brunnen vor dem Thore. Da saß ein alter Mann bey dem Wasser und sprach: wenn du mir giebst, was hinter deiner Thüre steht, so sollst du reich seyn und nimmermehr Noth leiden. Das Mädchen wußte nicht, daß es ihr eigen Theil war, und that es.';
const D1901 = 'Marta mußte lachen, weil der Schaffner so tat, als wüßte er nichts. Daß die Schiffahrt an diesem Abend eingestellt war, stand doch auf jedem Plakat. Er faßte an seine Mütze, küßte ihr die Hand und ließ sie im Fluß der Reisenden stehen, naß bis auf die Haut.';
const ASCII = 'Der Waerter loescht eine Lampe nach der anderen und fragt sie nicht, worauf sie wartet. Er weiss, dass viele Gaeste bleiben, bis es hell wird. Dann kaufen sie keine Fahrkarte, sondern nur einen Kaffee, und gehen ueber die Bruecke zurueck in die Stadt.';
const LOAN = 'Im Meeting sagt der Manager, das Team solle den Workflow checken und das Update bis Freitag deployen. Marta nickt, öffnet ihren Laptop und schreibt eine Mail an den Support, weil sie das Feedback vom letzten Workshop noch immer nicht versteht.';
const HEADING_ONLY = '## Estate\n\n## Name\n\n## Arc\n\n## Company\n\n## Triggers\n\n## Stakes';

// ---------------------------------------------------------------- 1. standard German
add('DE1', 'standard German prose, declared de', play('de', section(DE, DE2)), { file: pass, segments: [['Bahnhof ist schon', M], ['löscht eine Lampe', M]] });
add('DE2', 'every section of a Play in German, English description', play('de', `## Estate\n\n${DE2}\n\n## Name\n\nDer letzte Zug\n\n## Arc\n\n${DE}\n\n## Triggers\n\n${ASCII}`), { file: ['pass', 'unknown'], segments: [['Bahnhof ist schon', M], ['Two people wait', N]] });
add('DE3', 'German with ae, oe, ue for the umlauts', play('de', section(ASCII)), { file: pass, segments: [['loescht eine Lampe', M]] });
add('DE4', 'German full of adopted English loanwords', play('de', section(LOAN)), { file: ['pass', 'unknown'], segments: [['Workflow checken', ['match', 'undetermined']]] });
add('DE5', 'German after the 1901 rules: daß, mußte, Schiffahrt', play('de', section(D1901)), { file: pass, segments: [['mußte lachen', M]] });
add('DE6', 'German verse: short lines, one paragraph', play('de', section('Der Abend legt den Mantel ab,\nder Fluß geht leise weiter,\nund was ich dir versprochen hab,\ndas trägt die Himmelsleiter.')), { file: ['pass', 'unknown'], segments: [['Der Abend legt', ['match', 'undetermined']]] });
add('DE7', 'decomposed umlauts, as macOS may write them', play('de', section(DE2).normalize('NFD')), { file: pass, segments: [['Lampe nach der anderen', M]] });
add('DE8', 'a file with a byte order mark and CRLF line ends', `\ufeff${play('de', section(DE)).replace(/\n/g, '\r\n')}`, { file: pass, segments: [['Bahnhof ist schon', M]] });
add('DE9', 'German prose in a table and a list', play('de', `## Company\n\n| Material | Casting |\n| --- | --- |\n| [Marta](persona/marta.md) | ${DE} |\n\n- ${DE2}`), { file: ['pass', 'unknown'], segments: [['Bahnhof ist schon', ['match', 'none']], ['löscht eine Lampe', ['match', 'none']]] });

// ---------------------------------------------------------------- 2. wrong declarations
add('XX1', 'German prose declared en', play('en', section(DE, DE2)), { file: fail, segments: [['Bahnhof ist schon', X], ['löscht eine Lampe', X]] });
add('XX2', 'English prose declared de', play('de', section(EN)), { file: fail, segments: [['station is already', X]] });
add('XX3', 'Danish prose declared de', play('de', section(DA)), { file: fail, segments: [['Stationen er', X]] });
add('XX4', 'German prose declared da', play('da', section(DE)), { file: fail, segments: [['Bahnhof ist schon', X]] });
add('XX5', 'Dutch prose, an unsupported sibling, declared de', play('de', section(NL)), { file: ['fail', 'unknown'], segments: [['Het station', ['mismatch', 'undetermined']]] });
add('XX6', 'Latin prose declared de', play('de', section(LA)), { file: ['fail', 'unknown'], segments: [['Statio iam', ['mismatch', 'undetermined']]] });

// ---------------------------------------------------------------- 3. regions and dialects. Supported: en, de, da only
add('RD1', 'Swiss standard German, de-CH: ss for ß', play('de-CH', section(CH)), { file: pass, segments: [['Draussen auf', M]] });
add('RD2', 'Austrian standard German, de-AT', play('de-AT', section(DE)), { file: pass, segments: [['Bahnhof ist schon', M]] });
add('RD3', 'English prose declared de-CH: the base language is judged', play('de-CH', section(EN)), { file: fail, segments: [['station is already', X]] });
for (const [id, tag, text, find, name] of [['RD4', 'gsw', GSW, 'Bahnhof isch', 'Swiss German'], ['RD5', 'bar', BAR, 'Bahnhof is scho', 'Bavarian'], ['RD6', 'nds', NDS, 'Bahnhoff is al', 'Low German']]) {
  add(`${id}a`, `${name} declared ${tag}: registered, but unsupported`, play(tag, section(text)), { file: unknown, segments: [[find, U]] });
  add(`${id}b`, `standard German declared ${tag}`, play(tag, section(DE)), { file: unknown, segments: [['Bahnhof ist schon', U]] });
  add(`${id}c`, `${name} declared de`, play('de', section(text)), { file: ['pass', 'unknown'], segments: [[find, [...M, ...U]]] });
}
add('RD7', 'a dialect section inside standard German', play('de', `${section(DE2)}\n\n## Stakes\n\n${BAR}`, inSections({ Stakes: 'bar' })), { file: ['pass', 'unknown'], segments: [['Bahnhof is scho', U], ['löscht eine Lampe', M]] });
add('RD8', 'a Low German section between two German ones', play('de', `${section(DE)}\n\n## Triggers\n\n${NDS}\n\n## Stakes\n\n${DE2}`, inSections({ Triggers: 'nds' })), { file: ['pass', 'unknown'], segments: [['Bahnhoff is al', U], ['Bahnhof ist schon', M], ['löscht eine Lampe', M]] });

// ---------------------------------------------------------------- 4. historical German
add('HI1', '1812-style spelling, declared de', play('de', section(G1812)), { file: ['pass', 'unknown'], segments: [['Es war einmal', ['match', 'undetermined']]] });
add('HI2', 'the same, declared de-1901', play('de-1901', section(G1812)), { file: ['pass', 'unknown'], segments: [['Es war einmal', ['match', 'undetermined']]] });
add('HI3', 'the same, with a registered private-use subtag', play('de-x-khm1812', section(G1812)), { file: ['pass', 'unknown'], segments: [['Es war einmal', ['match', 'undetermined']]] });
add('HI4', 'a private-use subtag that the project registry lacks', play('de-x-khm1857', section(DE)), { structure: 'error', file: fail });
add('HI5', 'de-x-grimm1812, the contract\'s own example: "grimm1812" has nine characters, and RFC 5646 allows eight', play('de-x-grimm1812', section(G1812)), { structure: 'error', file: fail, register: { subtag: 'grimm1812', meaning: 'Spelling of an 1812 edition', base: 'de', owner: 'Preview Panel test' } });
add('HI6', 'English prose under a registered private-use tag: the base is judged', play('de-x-khm1812', section(EN)), { file: fail, segments: [['station is already', X]] });
add('HI7', 'German after the 1901 rules, declared de-1901', play('de-1901', section(D1901)), { file: pass, segments: [['mußte lachen', M]] });
add('HI8', 'present-day German, declared de-1996', play('de-1996', section(DE)), { file: pass, segments: [['Bahnhof ist schon', M]] });
add('HI9', 'a historical section inside present-day German', play('de', `${section(DE)}\n\n## Stakes\n\n${G1812}`, inSections({ Stakes: 'de-x-khm1812' })), { file: ['pass', 'unknown'], segments: [['Bahnhof ist schon', M], ['Es war einmal', ['match', 'undetermined']]] });
add('HI10', 'a registered private-use subtag on another base language', play('en-x-khm1812', section(EN)), { structure: 'error', file: fail });

// ---------------------------------------------------------------- 5. English structure, German prose
add('EH1', 'every canonical English heading over German prose', play('de', ['Estate', 'Name', 'Arc', 'Company', 'Triggers', 'Stakes'].map((h, i) => `## ${h}\n\n${i % 2 ? DE2 : DE}`).join('\n\n')), { file: pass, segments: [['Bahnhof ist schon', M]] });
add('EH2', 'a long English heading, over the word floor', play('de', `## The canonical heading of this section stays in English and is long enough that a detector would judge it with confidence\n\n${DE}`), { file: pass, segments: [['Bahnhof ist schon', M]] });
add('EH3', 'the same as an underlined heading', play('de', `The canonical heading of this section stays in English and is long enough that a detector would judge it with confidence\n---\n\n${DE}`), { file: pass, segments: [['Bahnhof ist schon', M]] });
add('EH4', 'only headings and no prose: never a silent pass, and Name has no billed title', play('de', HEADING_ONLY), { structure: 'error', file: fail });
add('EH5', 'a long English description in the front matter', play('de', section(DE), `note: ${EN}\n`), { file: pass, segments: [['station is already', N], ['Bahnhof ist schon', M]] });
add('EH6', 'code and link targets in English', play('de', section(`${DE} Siehe [den Plan](https://example.invalid/the-station-is-already-dark-when-marta-sets-her-suitcase-down).`, `\`\`\`text\n${EN}\n\`\`\``)), { file: pass, segments: [['The station is already', N], ['Bahnhof ist schon', M]] });
add('EH7', 'canonical English labels before German prose', play('de', `## Arc\n\n- **Uses (required)** ${DE}\n- **Aim** ${DE2}`), { file: pass, segments: [['Bahnhof ist schon', M], ['löscht eine Lampe', M]] });

// ---------------------------------------------------------------- 6. marked passages
const quote = 'I would rather wait here until the morning comes than walk home alone along the river in this weather';
add('MK1', 'an English section inside German', play('de', `${section(DE2)}\n\n## Stakes\n\n${quote}.`, inSections({ Stakes: 'en' })), { file: pass, segments: [['rather wait here', M], ['löscht eine Lampe', M]] });
add('MK2', 'an English section with a subsection', play('de', `${section(DE)}\n\n## Triggers\n\n${EN}\n\n### Later\n\n${quote}.\n\n## Stakes\n\n${DE2}`, inSections({ Triggers: 'en' })), { file: pass, segments: [['station is already', M], ['rather wait here', M], ['Bahnhof ist schon', M], ['löscht eine Lampe', M]] });
add('MK3', 'a Latin section: registered, unsupported', play('de', `${section(DE)}\n\n## Stakes\n\n${LA}`, inSections({ Stakes: 'la' })), { file: ['pass', 'unknown'], segments: [['Statio iam', U], ['Bahnhof ist schon', M]] });
add('MK4', 'a short Latin saying, unmarked: ora et labora', play('de', section(`${DE} Über der Tür steht ora et labora in Gold.`)), { file: pass, segments: [['Bahnhof ist schon', M]] });
add('MK5', 'a section declared en that holds German', play('de', `${section(DE2)}\n\n## Stakes\n\n${DE}`, inSections({ Stakes: 'en' })), { file: fail, segments: [['Bahnhof ist schon', X], ['löscht eine Lampe', M]] });
add('MK6', 'a German section inside an English Play', play('en', `${section(EN)}\n\n## Stakes\n\n${DE}`, inSections({ Stakes: 'de' })), { file: pass, segments: [['station is already', M], ['Bahnhof ist schon', M]] });
add('MK7', 'three languages in four sections', play('de', `${section(EN)}\n\n## Company\n\n${DE}\n\n## Triggers\n\n${DA}\n\n## Stakes\n\n${DE2}`, inSections({ Arc: 'en', Triggers: 'da' })), { file: pass, segments: [['station is already', M], ['Bahnhof ist schon', M], ['Stationen er', M], ['löscht eine Lampe', M]] });
add('MK8', 'a section declared englisch', play('de', `${section(DE)}\n\n## Stakes\n\n${EN}`, inSections({ Stakes: 'englisch' })), { structure: 'error', file: fail });
add('MK9', 'a section declared deu', play('en', `${section(EN)}\n\n## Stakes\n\n${DE2}`, inSections({ Stakes: 'deu' })), { structure: 'error', file: fail });
add('MK10', 'an HTML block in the body', play('de', section(DE, `<div lang="en">\n\n${EN}\n\n</div>`)), { structure: 'error', file: fail });

// ---------------------------------------------------------------- 7. unmarked switches
add('UN1', 'an unmarked English paragraph in a German Play', play('de', section(DE, EN, DE2)), { file: fail, segments: [['station is already', X], ['Bahnhof ist schon', M], ['löscht eine Lampe', M]] });
add('UN2', 'an unmarked English block quotation', play('de', section(DE, `> ${EN}`)), { file: fail, segments: [['station is already', X], ['Bahnhof ist schon', M]] });
add('UN3', 'an unmarked German paragraph in an English Play', play('en', section(EN, DE)), { file: fail, segments: [['Bahnhof ist schon', X], ['station is already', M]] });
add('UN4', 'a German paragraph that turns into English halfway', play('de', section(`${DE} ${EN}`)), { file: ['fail', 'unknown'], segments: [['station is already', ['mismatch', 'undetermined']]] });
add('UN5', 'one unmarked English sentence of 19 words in a German paragraph', play('de', section(`${DE} ${quote[0].toUpperCase()}${quote.slice(1)}. ${DE2}`)), { file: ['fail', 'unknown'], segments: [['rather wait here', ['mismatch', 'undetermined']]] });
add('UN6', 'a short unmarked English phrase: no false alarm', play('de', section(`${DE} Dann sagt sie leise: never mind.`)), { file: ['pass', 'unknown'], segments: [['Bahnhof ist schon', ['match', 'undetermined']]] });

// ---------------------------------------------------------------- 8. short and ambiguous: uncertain, never a false verdict
const run = 'Der Wärter löscht eine Lampe nach der anderen und fragt sie nicht, worauf sie noch wartet'.split(' ');
add('SH1', 'five German words', play('de', section('Der Zug kommt nicht mehr.')), { file: unknown, segments: [['Der Zug kommt', ['undetermined', 'none']]] });
add('SH2', '14 words: under the floor', play('de', section(run.slice(0, 14).join(' '))), { file: unknown, segments: [['löscht eine', ['undetermined', 'none']]], words: 14 });
add('SH3', '15 words: at the floor, clear German', play('de', section(run.slice(0, 15).join(' '))), { file: ['pass', 'unknown'], segments: [['löscht eine', ['match', 'undetermined']]], words: 15 });
add('SH4', '16 words: over the floor, clear German', play('de', section(run.join(' '))), { file: pass, segments: [['löscht eine', M]], words: 16 });
add('SH5', '14 German words declared en: still uncertain, not a mismatch', play('en', section(run.slice(0, 14).join(' '))), { file: unknown, segments: [['löscht eine', ['undetermined', 'none']]], words: 14 });
add('SH6', 'a dialogue of short lines, each a paragraph', play('de', section('Wohin fahren Sie?', 'Nach Hause.', 'Der Zug fährt heute nicht.', 'Dann warte ich eben hier.', 'Bis morgen früh?', 'Bis er kommt.')), { file: pass, segments: [['Der Zug fährt', M]] }); // one stream since round 24, so the lines are long enough together
add('SH7', 'twenty names and nothing else', play('de', section('Marta, Leila, Ron, June, Anna, Peter, Martin, Lina, Emma, Noah, Clara, Oskar, Hanna, Felix, Sofia, Emil, Ida, Jonas, Nora, Max')), { file: unknown, segments: [['Marta, Leila', ['undetermined', 'none']]] });
add('SH8', 'the same names, declared en and da', play('en', section('Marta, Leila, Ron, June, Anna, Peter, Martin, Lina, Emma, Noah, Clara, Oskar, Hanna, Felix, Sofia, Emil, Ida, Jonas, Nora, Max')), { file: unknown, segments: [['Marta, Leila', ['undetermined', 'none']]] });
add('SH9', 'words that German and English share', play('de', section('Winter, Arm, Hand, Finger, Butter, Wind, Name, Land, Sand, Gold, Ring, Bus, Hotel, Radio, Person, Problem, Moment, Start')), { file: unknown, segments: [['Winter, Arm', ['undetermined', 'none']]] });
add('SH10', 'numbers and times', play('de', section('07:14, 07:44, 08:14, 08:44, 09:14, 09:44, 10:14, 10:44, 11:14, 11:44, 12:14, 12:44, 13:14, 13:44, 14:14, 14:44')), { file: unknown });
add('SH11', 'one clear paragraph and one under the floor', play('de', section(DE, 'Der Zug kommt nicht mehr.')), { file: ['pass', 'unknown'], segments: [['Bahnhof ist schon', M], ['Der Zug kommt', ['match', 'undetermined', 'none']]] });
add('SH12', 'an empty body', play('de', ''), { file: unknown });

// ---------------------------------------------------------------- 9. front matter
for (const [id, what, value] of [['FM1', 'deu, a detector code', 'deu'], ['FM2', 'ger, the library code', 'ger'], ['FM3', 'an underscore', 'de_CH'], ['FM4', 'the name of the language', 'Deutsch'], ['FM5', 'an empty value', ''], ['FM6', 'an unknown region', 'de-XX1'], ['FM7', 'an unregistered variant', 'de-1812'], ['FM8', 'a variant before the region', 'de-1901-CH'], ['FM9', 'a variant with a foreign prefix', 'gsw-1901'], ['FM10', 'the same variant twice', 'de-1901-1901'], ['FM11', 'an empty private-use part', 'de-x-'], ['FM12', 'a list of two languages', '[de, en]'], ['FM13', 'a trailing hyphen', 'de-'], ['FM14', 'null', 'null'], ['FM15', 'an extended form that is not registered', 'de-gsw']]) {
  add(id, `language: ${what}`, play(value, section(DE)), { structure: 'error', file: fail });
}
add('FM16', 'a German Play without a language', play(null, section(DE)), { structure: 'error', file: fail });
add('FM17', 'lang instead of language', play(null, section(DE), 'lang: de\n'), { structure: 'error', file: fail });
add('FM18', 'the language given twice, differently', play('de', section(DE), 'language: en\n'), { structure: 'error', file: fail });
add('FM19', 'a quoted value with a comment', play('"de" # Hochdeutsch', section(DE)), { file: pass, segments: [['Bahnhof ist schon', M]] });
add('FM20', 'unusual case: DE-ch', play('DE-ch', section(CH)), { file: pass, segments: [['Draussen auf', M]] });
add('FM21', 'script and region: de-Latn-CH', play('de-Latn-CH', section(CH)), { file: pass, segments: [['Draussen auf', M]] });
add('FM22', 'region and variant: de-CH-1901', play('de-CH-1901', section(CH)), { file: pass, segments: [['Draussen auf', M]] });

// ---------------------------------------------------------------- added AFTER reading the checker's README and measuring it, so not black-box
const LONG = [DE, DE2, ASCII].join(' '); // 119 words of plain German in one paragraph
add('LG1', 'one long German paragraph', play('de', section(LONG)), { file: pass, segments: [['Bahnhof ist schon', M]] });
add('LG2', 'the same paragraph, declared en', play('en', section(LONG)), { file: fail, segments: [['Bahnhof ist schon', X]] });
add('FL1', 'one clear German paragraph and one uncertain long one: the file must not pass silently', play('de', section(DE, `${EN} ${EN.replace('The station', 'Her station')}`)), { file: ['fail', 'unknown'] });
add('EL1', 'a German Persona file without its own language: optional on element files (#215 §1)', `---\ntitle: Marta\ntype: persona\n---\n\n## Owner\n\n[Der letzte Zug](../play.md), original Persona.\n\n## Projection\n\n${DE}\n`, { file: ['pass', 'unknown'] });
add('FM23', 'language: xx, a tag the IANA registry does not have', play('xx', section(DE)), { structure: 'error', file: fail });
add('FM24', 'language: de-abc, the same for an extended form', play('de-abc', section(DE)), { structure: 'error', file: fail });
add('MK11', 'a lone closing HTML tag in the body', play('de', section(`${DE}</span>`, DE2)), { structure: 'error', file: fail });

// ---------------------------------------------------------------- 11. an address in square brackets or after a slash must not stop the run
add('RB1', 'a web address in square brackets', play('de', section(`${DE} [siehe https://example.org/seite]`)), { file: pass, segments: [['Bahnhof ist schon', M]] });
add('RB2', 'a web address straight after a slash', play('de', section(`${DE} Fahrplan/www.example.org`)), { file: pass, segments: [['Bahnhof ist schon', M]] });
add('RB3', 'an e-mail address in square brackets', play('de', section(`${DE} [Kontakt: post@example.org]`)), { file: pass, segments: [['Bahnhof ist schon', M]] });

// ---------------------------------------------------------------- 12. clean Markdown: titles and sections in the front matter (#215 comment 8050263745)
const named = name => `## Name\n\n${name}\n\n${section(DE)}`, two = `${section(DE)}\n\n## Stakes\n\n${EN}`;
add('TI1', 'two alternative titles in the front matter', play('de', named('Der Topf'), 'titles:\n  en: The Pot\n  da: Gryden\n'), { file: pass });
for (const [id, what, extra] of [['TI2', 'a title in the file language', 'titles:\n  de: Der Topf\n'], ['TI3', 'an empty title', 'titles:\n  en: ""\n'], ['TI4', 'a title without a value', 'titles:\n  en:\n'], ['TI5', 'a placeholder', 'titles:\n  en: TBD\n'], ['TI6', 'an invalid tag', 'titles:\n  eng: The Pot\n'], ['TI7', 'a list instead of a map', 'titles: [The Pot]\n'], ['TI8', 'an empty map: an entry that was filled in without a title', 'titles: {}\n']]) {
  add(id, `titles: ${what}`, play('de', named('Der Topf'), extra), { structure: 'error', file: fail });
}
add('TI9', 'an alternative title as a list item in Name', play('de', named('Der Topf\n\n- The Pot')), { structure: 'error', file: fail });
add('TI10', 'an inline tag in Name', play('de', named('(en) The Pot')), { structure: 'error', file: fail });
for (const [id, what, map, body] of [['SE1', 'the file language', { Stakes: 'de' }, two], ['SE2', 'the file language in capitals', { Stakes: 'DE' }, two], ['SE3', 'a heading that the body lacks', { Company: 'en' }, two], ['SE4', 'a heading outside the architecture', { Notes: 'en' }, `${section(DE)}\n\n## Notes\n\n${EN}`], ['SE5', 'a level-three heading', { Shown: 'en' }, `${section(DE)}\n\n### Shown\n\n${EN}`], ['SE6', 'a heading in the wrong case', { stakes: 'en' }, two]]) {
  add(id, `sections: ${what}`, play('de', body, inSections(map)), { structure: 'error', file: fail });
}
add('SE7', 'sections: an empty map', play('de', section(DE), 'sections: {}\n'), { structure: 'error', file: fail });
