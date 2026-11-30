// Ituma buri muhigo ugira ibyitegererezo 3 BITANDUKANYE kuri buri bwoko (Mobilization / Monitoring).
// Icyitegererezo 1 ni icyakuwe muri docx (kidahindutse); 2 na 3 ni uburyo butandukanye bwo gukora igikorwa.
// Ntibihimba imibare cyangwa ibyabaye: ni imfashanyigisho, nk'uko ibyari bisanzwe biri.
// Gukoresha: node expand-samples.js   (ushobora kuyisubiramo nta kibazo)
const fs = require("fs");
const vm = require("vm");

const dataSandbox = { window: {} };
vm.runInNewContext(fs.readFileSync("./data.js", "utf8"), dataSandbox);
const goals = new Map(dataSandbox.window.REPORT_DATA.goals.map((goal) => [String(goal.refNo), goal]));

const sampleSandbox = { window: {} };
vm.runInNewContext(fs.readFileSync("./samples.js", "utf8"), sampleSandbox);
const samples = sampleSandbox.window.SAMPLE_REPORTS;

const noEnd = (text) => String(text || "").trim().replace(/[\s.;,:]+$/, "");
const lowerFirst = (text) => (/^[A-ZÀ-Ý][a-zà-ÿ]/.test(text) ? text[0].toLowerCase() + text.slice(1) : text);

const LABELS = {
  Mobilization: ["Inama y’abaturage", "Gusura ingo", "Abayobozi n’abahuza"],
  Monitoring: ["Isuzuma rusange", "Kugenzura aho bikorerwa", "Ibiganiro n’abagenerwabikorwa"]
};

const MOBILIZATION = [
  null, // 1 = icyakuwe muri docx
  ({ title, phrase, base }) => ({
    priorKnowledge: "Mbere yo gutanga ubutumwa, abagenerwabikorwa babazwa umwe ku wundi icyo bazi ku muhigo wo " + phrase + ", aho babimenyeye n’ibyo batarasobanukirwa. Ibisubizo byandikwa uko babitanze, nta gihimbano, kugira ngo ubutumwa bujyane n’ibyo buri rugo rukeneye kumenya.",
    messageGiven: base + ". Abakozi basura ingo z’abagenerwabikorwa bakazisobanurira intego y’umuhigo wa «" + title + "», ibisabwa kugira ngo bitabire igikorwa n’aho bashobora kubona ubufasha. Ubutumwa butangwa mu mvugo yoroshye kandi bugahuzwa n’imimerere y’urugo ruganirijwe.",
    messageReception: "Mu rugo rwose rwasuwe handikwa ibibazo n’ibitekerezo byatanzwe n’aho basabye ibisobanuro birenzeho. Uko bakiriye ubutumwa bwandikwa hashingiwe ku byo bavuze koko; ntihandikwa ko bose babwishimiye mu gihe batabwivugiye.",
    expectedActions: "Abasuwe basabwa kumenya ibisabwa mu muhigo wa «" + title + "», gutanga amakuru y’ukuri ku bijyanye n’urugo rwabo, no kugana umuyobozi w’umudugudu cyangwa umukozi ubishinzwe igihe bakeneye ubufasha.",
    participationBarriers: "Hakusanywa imbogamizi buri rugo rwavuze, zishobora kuba zijyanye n’ubushobozi, igihe, intera, ibikoresho cyangwa amakuru make. Handikwa gusa izavuzwe n’urugo, kandi buri mbogamizi ihuzwa n’urugo yaturutseho kugira ngo ikurikiranwe.",
    mobilizationAgreement: "Buri rugo rwasuwe rwemeranya n’umukozi intambwe rwiyemeje gutera ku muhigo wa «" + title + "» n’umuntu uzarukurikirana. Ibyemeranyijweho byandikwa hamwe n’itariki ntarengwa, bikazasubirwamo mu ruzinduko rwo gusubira gusura (follow-up)."
  }),
  ({ title, phrase, base }) => ({
    priorKnowledge: "Abayobozi b’inzego z’ibanze, abahuza n’abahagarariye amatsinda y’abagenerwabikorwa babazwa uko babona ubumenyi bw’abaturage ku muhigo wo " + phrase + ": ibyo basanzwe bazi, ibitumvikana neza n’aho amakuru atagera. Ibisubizo bishingira ku byo bavuze, nta mibare ihimbano.",
    messageGiven: base + ". Hahurizwa hamwe abayobozi b’imidugudu, abahuza n’abahagarariye amatsinda, bagasobanurirwa intego y’umuhigo wa «" + title + "» n’uruhare rwa buri wese kugira ngo na bo bazabisobanurire abaturage bayobora. Hatangwa kandi amakuru ku bisabwa n’aho serivisi iboneka.",
    messageReception: "Abitabiriye basabwe kugaragaza uko babonye ubutumwa, ibyo bashobora gukora n’ibibazo bakeneye ko bikemurwa mbere yo kubigeza ku baturage. Ibitekerezo byandikwa uko byatanzwe, hamwe n’uwabitanze.",
    expectedActions: "Abayobozi n’abahuza basabwa gukwirakwiza ubutumwa mu baturage bayobora, gukangurira abagenerwabikorwa kwitabira igikorwa cy’umuhigo wa «" + title + "», no kugeza ku Murenge amakuru y’uko bigenda.",
    participationBarriers: "Abitabiriye basabwa kuvuga imbogamizi bahura na zo mu gukwirakwiza ubutumwa, nko kubura igihe, ibikoresho cyangwa amakuru yuzuye. Handikwa gusa izavuzwe mu nama; izatekerejwe ntizandikwa.",
    mobilizationAgreement: "Hemeranywa uko ubutumwa buzakwirakwizwa mu midugudu, uzabikora n’itariki izagenwa yo kugaragaza aho bigeze. Uko byashyizwe mu bikorwa bizagenzurwa mu ruzinduko rukurikira."
  })
];

const MONITORING = [
  null,
  ({ title, base, parties }) => ({
    expected: "Gusura aho igikorwa cy’umuhigo wa «" + title + "» gikorerwa no kureba ko ibikorwa byateganyijwe bihari kandi bikorwa uko byagenwe, hakurikijwe intego n’ibipimo by’umwaka biri muri dosiye y’imihigo.",
    performed: "Hasuwe aho igikorwa gikorerwa: " + base + ". Hagaragazwa aho byakorewe, igihe, abo byabonetseho n’ibyiboneye mu buryo butaziguye, hakiyongeraho ifoto nk’ikimenyetso. Simbuza iyi nteruro amakuru y’ibyabonetse koko, harimo imibare n’amatariki byemejwe.",
    findings: "Andika ibyiboneye aho igikorwa gikorerwa: ibyuzuye, ibituzuye, ireme ryabyo n’ibibazo wabonye, ubihuze n’amafoto yafashwe. Ntiwandike icyo utabonye cyangwa utashoboye kwemeza.",
    discrepancy: "Gereranya ibyari biteganyijwe n’ibyiboneye aho bikorerwa. Niba hari itandukaniro, vuga aho ryagaragaye n’impamvu wabwiwe n’ababishinzwe; niba ntaryo, andika ko ibyabonetse bihuye n’ibyari biteganyijwe.",
    impact: "Suzuma icyo ibyabonetse aho bikorerwa bimaze ku bagenerwabikorwa no ku ntego y’umuhigo wa «" + title + "». Tandukanya ibigaragara ubu n’ibitegerejwe mu gihe kizaza.",
    correctiveAction: "Ku kibazo cyose cyabonetse aho bikorerwa handikwa igikorwa cyo kugikosora, ushinzwe kugikora (" + parties + "), igihe ntarengwa n’uko kizagenzurwa. Niba nta kibazo cyabonetse, handikwa ko igikorwa gikomeza kugenzurwa buri gihe."
  }),
  ({ title, base, parties }) => ({
    expected: "Kumenya uko abagenerwabikorwa n’abayobozi b’inzego z’ibanze babona ishyirwa mu bikorwa ry’umuhigo wa «" + title + "», n’ibyo bateganya gukora mu gihe gikurikira.",
    performed: "Hakozwe ibiganiro n’abagenerwabikorwa n’abayobozi bireba ku gikorwa gikurikira: " + base + ". Hagaragazwa abaganiriye, itariki n’aho ibiganiro byabereye, hamwe n’ibibazo byabajijwe. Simbuza iyi nteruro ibyavuzwe koko.",
    findings: "Andika ibyo abaganiriye bavuze ku muhigo wa «" + title + "»: ibyo bishimiye, ibyo batarageraho n’ibibazo bagaragaje. Buri gitekerezo cyandikwa gifite uwagitanze, nta gihimbano.",
    discrepancy: "Reba niba ibyo abaganiriye bavuga bihura n’ibigaragara mu nyandiko no mu byiboneye. Itandukaniro ryose ryandikwa uko ryavuzwe, hamwe n’impamvu yatanzwe n’ababishinzwe.",
    impact: "Suzuma icyo ibyavuzwe bigaragaza ku ngaruka z’umuhigo wa «" + title + "» ku bagenerwabikorwa. Tandukanya ibyavuzwe n’ibyemejwe n’ibimenyetso.",
    correctiveAction: "Ibibazo byavuzwe mu biganiro bihabwa ingamba, ushinzwe kuzishyira mu bikorwa (" + parties + ") n’igihe ntarengwa. Abaganiriye bamenyeshwa icyakozwe ku bitekerezo byabo."
  })
];
const GENERATORS = { Mobilization: MOBILIZATION, Monitoring: MONITORING };

let created = 0;
for (const ref of Object.keys(samples)) {
  const goal = goals.get(ref);
  if (!goal) throw new Error("Umuhigo " + ref + " ntuboneka muri data.js");
  for (const type of Object.keys(samples[ref])) {
    const existing = samples[ref][type].map((item) => { const copy = { ...item }; delete copy.label; return copy; });
    const first = existing[0];
    const bases = [...new Set(existing.map((item) => noEnd(item.baseActivity)).filter(Boolean))];
    const parties = noEnd(first.involvedParties) || "Umurenge";
    const result = [first];
    for (let k = 1; k < 3; k++) {
      const make = GENERATORS[type][k];
      const generated = make({ title: goal.title, phrase: lowerFirst(noEnd(goal.title)), base: bases[k % bases.length] || noEnd(goal.title), parties });
      result.push({
        baseActivity: bases[k % bases.length] ? bases[k % bases.length] + "." : first.baseActivity,
        involvedParties: first.involvedParties,
        ...generated,
        ...(first.specificIndicators ? { specificIndicators: first.specificIndicators } : {})
      });
      created += 1;
    }
    result.forEach((item, index) => { item.label = LABELS[type][index]; });
    samples[ref][type] = result;
  }
}

const header = "/* Icyitegererezo cy'amaraporo y'imihigo (Mobilization / Monitoring): ibyitegererezo 3 bitandukanye kuri buri muhigo. Icya 1 cyakuwe muri «Raporo_z_imihigo_Mobilization_Monitoring.docx»; 2 na 3 bikorwa na expand-samples.js. */\n";
fs.writeFileSync("./samples.js", header + "window.SAMPLE_REPORTS = " + JSON.stringify(samples) + ";\n");
console.log("Ibyitegererezo bishya byongeyeho:", created);
