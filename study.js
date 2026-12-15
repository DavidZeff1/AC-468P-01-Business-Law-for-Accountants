const lookup = id => lessons.find(item => item.id === id);
const inUnit = unit => lessons.filter(l => !Number(unit) || l.unit === Number(unit));
const initial = () => ({done:[], saved:[], checklist:[], missed:[], known:[], last:"", dark:false, exams:[]});
const storageKey = "ac468p:study:v1";
function loadProgress() {
  try { return {...initial(), ...JSON.parse(localStorage.getItem(storageKey))}; }
  catch { return initial(); }
}
const state = loadProgress();
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); }
  catch { document.querySelector("footer").textContent="Storage unavailable. Progress will last for this visit only."; }
}
function update(list,id,include) {
  state[list] = state[list].filter(value => value !== id);
  if (include) state[list].push(id);
  save();
}
function shuffle(items) {
  const a = [...items];
  for (let i=a.length-1; i>0; i--) {
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function makeQuestion(l,kind="case") {
  const id = l.id+"/"+kind;
  if (kind==="case") return {id,l,prompt:l.question,answer:l.key,choices:shuffle([l.key,l.wrong1,l.wrong2]),why:l.reason};
  const pool = l.unit===1 ? inUnit(2) : inUnit(l.unit).filter(x=>x!==l);
  const choices = shuffle([l,...shuffle(pool).slice(0,2)]);
  if (kind==="term") return {id,l,prompt:"Which term fits this definition? "+l.definition,answer:l.term,choices:choices.map(x=>x.term),why:l.term+" — "+l.definition};
  return {id,l,prompt:"Which statement best explains "+l.term+"?",answer:l.definition,choices:choices.map(x=>x.definition),why:l.definition};
}
function makeQuiz(mode,unit="all") {
  const group=mode==="lesson"?[]:inScope(unit);
  let list;
  if (mode==="missed") list=shuffle(missedFor(unit)).map(id=>{
    const [lesson,kind]=id.split("/");
    return makeQuestion(lookup(lesson),kind);
  });
  else if (mode==="lesson") list=["case","term"].map(kind=>makeQuestion(lookup(unit),kind));
  else if(mode==="exam") {
    // Include each assigned REG section on a mixed exam, then fill from other cases.
    const core=unit==="all"?[...new Set(group.map(l=>l.reg))].map(reg=>shuffle(inScope(reg))[0]):[];
    const rest=shuffle(group.filter(l=>!core.includes(l)));
    list=shuffle([...core,...rest].slice(0,20)).map(l=>makeQuestion(l));
  } else list=shuffle(group.flatMap(l=>["case","term","definition"].map(kind=>makeQuestion(l,kind)))).slice(0,10);
  return {mode,unit,list,index:0,picks:[]};
}
function grade(q,choice) {
  update("missed",q.id,choice!==q.answer);
}
function costShare(bill,deductible,rate,cap) {
  const first=Math.min(bill,deductible), coins=(bill-first)*rate/100;
  const patient=Math.min(first+coins,cap);
  return {first,coins,patient,plan:bill-patient};
}

const cornell = "https://www.law.cornell.edu/";
const wex = term=>cornell+"wex/"+term;
const usc = section=>cornell+"uscode/text/"+section;
const ucc = (chapter,section)=>cornell+"ucc/"+chapter+(section?"/"+chapter+"-"+section:"");
const bankruptcy = ["US Courts · Bankruptcy basics","https://www.uscourts.gov/court-programs/bankruptcy/bankruptcy-basics"];
const aca = ["IRS · Employer shared responsibility","https://www.irs.gov/affordable-care-act/employers/questions-and-answers-on-employer-shared-responsibility-provisions-under-the-affordable-care-act"];
const fcpa = ["DOJ · Foreign Corrupt Practices Act","https://www.justice.gov/criminal/criminal-fraud/foreign-corrupt-practices-act"];
const guide = ["SBA · Business structures","https://www.sba.gov/business-guide/launch-your-business/choose-business-structure"];
const tax = ["IRS · Employment taxes","https://www.irs.gov/businesses/small-businesses-self-employed/understanding-employment-taxes"];
const sources = [
  [],
  [["NASBA · Roles of state boards","https://nasba.org/exams/becomingacpa/organizations/"]],
  [["Cornell LII · Negligence",wex("negligence")],["Rhode Island Supreme Court · Third-party duty (PDF)","https://www.courts.ri.gov/Opinions/17-229.pdf#page=9"]],
  [["Cornell LII · Contract law",wex("contract")],["Model UCC · Sales",ucc(2)]],
  [aca,tax],
  [["Cornell LII · Authority",wex("authority")],["Cornell LII · Respondeat superior",wex("respondeat_superior")]],
  [["Model UCC · Secured transactions",ucc(9)]],
  [guide,["Cornell LII · Corporations",wex("corporation")]]
];
function readings(l) {
  const privacy=[["IRC §7525 · Tax advice",usc("26/7525")],["IRC §7216 · Return information",usc("26/7216")],["IRC §6713 · Civil penalties",usc("26/6713")]];
  const workers=[["IRS · Worker classification","https://www.irs.gov/taxtopics/tc762"],["DOL · Economic reality","https://www.dol.gov/agencies/whd/flsa/misclassification"]];
  const health=[["HealthCare.gov · Plan benefits","https://www.healthcare.gov/coverage/"],aca];
  const surety=[["Cornell LII · Surety",wex("surety")],["11 USC §509 · Codebtors",usc("11/509")]];
  const byId={
    "2.1":sources[3].slice(0,1),"2.5":[["Cornell LII · Fraud",wex("fraud")]],"2.7":privacy,"2.8":privacy,
    "3.4":[["Cornell LII · Mailbox rule",wex("mailbox_rule")],["UCC §2-207",ucc(2,207)]],
    "4.1":workers,"4.2":workers,"4.3":[fcpa],"4.4":health,"4.5":[bankruptcy],"4.6":[bankruptcy,["11 USC §727",usc("11/727")]],
    "4.7":health,"4.8":[bankruptcy,fcpa],"4.9":[["HealthCare.gov · Out-of-pocket limits","https://www.healthcare.gov/glossary/out-of-pocket-maximum-limit/"]],
    "4.10":[aca],"4.11":health,"4.12":[tax],"4.13":[tax],
    "6.1":surety,"6.2":surety,"6.7":[bankruptcy,["11 USC §362",usc("11/362")]],"6.8":[bankruptcy,["11 USC §726",usc("11/726")]],
    "7.4":[guide,["SBA · Closing a business","https://www.sba.gov/business-guide/manage-your-business/close-or-sell-your-business"]]
  };
  const sections={"3.5":209,"3.6":201,"3.9":601,"3.11":509,"3.13":706,"3.14":712,"3.16":716,"6.3":203,"6.4":310,"6.5":324,"6.6":610};
  const section=sections[l.id], chapter=l.unit===3?2:9;
  return byId[l.id] || (section?[["UCC §"+chapter+"-"+section,ucc(chapter,section)],...sources[l.unit]]:sources[l.unit]);
}
