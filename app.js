const icons={
  scales:"M12 3v18M7 21h10M3 7l9-2 9 2M5 7l-4 9h8L5 7m14 0-4 9h8l-4-9M1 16q4 6 8 0m6 0q4 6 8 0",
  book:"M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15",
  pen:"M15 5l4 4M4 20l5-1L21 7q1-1 0-2l-2-2q-1-1-2 0L5 15z",
  cards:"M5 16l-2-1L6 3l14 3-.5 2M7 10h15v11H7z",
  clock:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
  grid:"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  arrow:"M4 12h16m-6-6 6 6-6 6", back:"M20 12H4m6-6-6 6 6 6", up:"M6 18 18 6M6 6h12v12",
  next:"M9 6l6 6-6 6",down:"M6 9l6 6 6-6", moon:"M21 14A9 9 0 0 1 10 3a9.3 9.3 0 1 0 11 11Z",
  sun:"M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1 1m14 14 1 1M4 20l1-1M19 5l1-1",
  search:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6",
  check:"M5 12l5 5L20 6",mark:"M5 3h14v18l-7-5-7 5z",
  exam:"M9 4H5v17h14V4h-4M9 2h6v5H9zM8 12h8m-8 4h5",
  review:"M3 5v6h6M3 11a9 9 0 1 1 2 7M12 7v6l3 2",
  building:"M2 8l10-5 10 5H2Zm3 3v7m5-7v7m4-7v7m5-7v7M2 21h20",
  paper:"M6 3h8l5 5v13H5V3h1m8 0v6h5M9 13h6m-6 4h4",
  people:"M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8m2 3q4 1 4 6",
  coin:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M15 8h-4a2 2 0 1 0 0 4h2a2 2 0 1 1 0 4H9m3-10v12",
  case:"M3 7h18v13H3zM8 7V4h8v3M3 12q9 4 18 0m-9 1v3",
  badge:"M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0M7 14l-1 8 6-3 6 3-1-8M9 9l2 2 4-4",
  sound:"M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q6 7 0 14",
  stop:"M5 5h14v14H5z",play:"M7 4v16l12-8Z",list:"M8 6h13M8 12h13M8 18h13M3 6h.2M3 12h.2M3 18h.2",
  close:"M6 6l12 12m0-12L6 18",flip:"M3 10a9 9 0 0 1 16-4l2 3m0-6v6h-6M21 14a9 9 0 0 1-16 4l-2-3m0 6v-6h6"
};
const icon=(name,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
const $=s=>document.querySelector(s);
const main=$("#main");
const unitIcons=["badge","scales","paper","building","people","coin","case"];
const done=l=>state.done.includes(l.id);
const keyLink=l=>"#lesson-"+l.id.replace(".","-");
const count=(n,word)=>n+" "+word+(n===1?"":"s");
const uw="https://lp.uworld.com/app/student/v81/lecture-library/74130";
const progress=(n,total)=>`<progress value="${n}" max="${total}" aria-label="${n} of ${total} complete"></progress>`;
const duration=arr=>{
  const seconds=arr.reduce((s,x)=>s+x.seconds,0);
  const m=Math.floor(seconds/60);
  return m>=60?Math.floor(m/60)+"h "+m%60+"m":Math.ceil(seconds/60)+"m";
};
const link=(href,body,cls="")=>`<a href="${href}" class="${cls}">${body}</a>`;
const btn=(act,body,cls="ghost",attrs="")=>`<button data-act="${act}" class="${cls}" ${attrs}>${body}</button>`;
const label=(name,body)=>`<span class="inline">${icon(name,16)}${body}</span>`;
const openUnits=new Set([1]);
let current,quiz,deck,filter=0,route,voice;
function header(){
  document.documentElement.dataset.theme=state.dark?"dark":"light";
  const nav=[["course","book","Course"],["practice","pen","Practice"],["cards","cards","Flashcards"],["glossary","list","Glossary"]];
  const active=current?"course":["exam","missed","quiz"].includes(route)?"practice":route;
  $("header").innerHTML=`<div class="wrap bar">
    ${link("#course",icon("scales",28)+"AC-468P","brand")}
    <nav aria-label="Main">${nav.map(([url,i,title])=>link("#"+url,icon(i,17)+title,active===url?"active":"")).join("")}</nav>
    <div class="tools">${btn("theme",icon(state.dark?"sun":"moon",19),"round",'aria-label="Toggle dark mode"')}
    <a class="uw" target="_blank" rel="noopener noreferrer" href="${uw}">UWorld ${icon("up",15)}</a></div></div>`;
}
function search(what){
  return `<label class="search">${icon("search",17)}<input type="search" placeholder="Search ${what}" aria-label="Search ${what}"></label>`;
}
function lessonRow(l){
  return link(keyLink(l),`<span class="bubble ${done(l)?"passed":""}">${icon(done(l)?"check":"play",14)}</span><small>${l.id}</small><span>${l.title}</span>${state.saved.includes(l.id)?icon("mark",14):""}<time>${l.time}</time>`,"lessonrow");
}
function outlineRows(query=""){
  const q=query.trim().toLowerCase();
  return outline.units.map((title,index)=>{
    const unit=index+1,all=inUnit(unit);
    const matches=all.filter(l=>[l.id,l.title,l.group,title,l.term,l.definition,...l.steps.flat()].join(" ").toLowerCase().includes(q));
    if(!matches.length)return "";
    const n=all.filter(done).length;
    const expanded=q?true:openUnits.has(unit);
    return `<details class="unit panel" data-unit="${unit}" ${expanded?"open":""}>
    <summary><span class="tile tone${unit}">${icon(unitIcons[index],23)}</span>
    <span class="unitname"><small>Unit ${String(unit).padStart(2,"0")}</small><strong>${title}</strong></span>
    <span class="meta">${count(matches.length,"lesson")} <span>·</span> ${duration(matches)}</span>
    <span class="mini">${n}/${all.length}${progress(n,all.length)}</span>${icon("down")}</summary>
    <div class="rows">${matches.map((l,i)=> (all[0].group!==all[all.length-1].group && matches[i-1]?.group!==l.group?`<h4>${l.group}</h4>`:"")+lessonRow(l)).join("")}</div></details>`;
  }).join("")||'<p class="panel pad">No lessons found. Try a term such as “authority”.</p>';
}
function home(){
  const n=state.done.length, pct=Math.round(n*100/lessons.length);
  const last=lookup(state.last);
  const start=last&&!done(last)?last:lessons.slice(lessons.indexOf(last)+1).find(l=>!done(l))||lessons.find(l=>!done(l))||lessons[0];
  const shortcuts=[["cards","cards","Flashcards"],["exam","exam","Mock exam"],["missed","review","Review mistakes",state.missed.length],["saved","mark","Saved lessons",state.saved.length]];
  main.innerHTML=`<section class="hero"><div class="wrap">
    <div class="eyebrow"><i></i> AC-468P-01 <b>·</b> Learning hub</div>
    <h1>Business Law<br><em>for Accountants</em></h1>
    <div class="stats">${label("grid","7 units")}${label("book","62 lessons")}${label("clock",duration(lessons)+" of lectures")}</div>
    ${link(keyLink(start),(n===62?"Review course":last||n?"Resume learning":"Start learning")+icon("arrow"),"primary")}
    <img src="court.svg" alt="" fetchpriority="high"></div></section>
    <div class="wrap dashboard">
      <section><div class="row heading"><h2>Course outline</h2>${search("lessons")}</div>
      <div id="outline">${outlineRows()}</div></section>
      <aside><div class="panel pad"><div class="row"><h3>Your progress</h3><strong class="percent">${pct}%</strong></div>
      ${progress(n,lessons.length)}<span class="muted">${n} of 62 lessons completed</span></div>
      <div class="panel shortcuts"><h3>Study tools</h3>${shortcuts.map(([url,i,title,num])=>link("#"+url,`${icon(i,19)}${title}${num!==undefined?`<small>${num}</small>`:""}${icon("next",16)}`)).join("")}</div>
      </aside></div>`;
  $(".search input").oninput=e=>$("#outline").innerHTML=outlineRows(e.target.value);
  $("#outline").addEventListener("toggle",e=>{
    if($(".search input").value.trim()||!e.target.isConnected)return;
    const u=Number(e.target.dataset.unit);
    if(e.target.open)openUnits.add(u);else openUnits.delete(u);
  },true);
}
function returnLink(){return link("#course",icon("back",16)+"Course outline","inline back")}
function saveButton(l){
  const saved=state.saved.includes(l.id);
  return btn("save",icon("mark",17)+(saved?"Saved":"Save"),saved?"ghost selected":"ghost",`aria-pressed="${saved}"`);
}
function lesson(l){
  state.last=l.id;save();
  const index=lessons.indexOf(l);
  const previous=lessons[index-1],next=lessons[index+1];
  const listen="speechSynthesis" in window?btn("speak",icon("sound")+"Listen"):"";
  main.innerHTML=`<div class="wrap reading">
    <div class="row">${returnLink()}<div class="inline">${listen}<span id="saveBtn">${saveButton(l)}</span></div></div>
    <div class="reader">
    <aside class="panel sidebar"><details open><summary>Unit ${l.unit} · ${l.chapter}${icon("down")}</summary>
    ${inUnit(l.unit).map(x=>link(keyLink(x),`<small>${x.id}</small>${x.title}${done(x)?icon("check",15):""}`,x===l?"here":"")).join("")}
    </details></aside>
    <article>
    <div class="eyebrow">Lesson ${l.id} <b>·</b> ${label("clock",l.time+" lecture")}</div>
    <h1>${l.title}</h1>
    <section class="definition"><h3>${l.term}</h3><p>${l.definition}</p></section>
    <h2>How it works</h2>
    <div class="map">${l.steps.map(([title],i)=>`<a href="#step${i+1}"><small>0${i+1}</small>${title}</a>`).join(icon("arrow"))}</div>
    ${l.steps.map(([title,detail],i)=>`<div id="step${i+1}" class="step"><b>${i+1}</b><div><h3>${title}</h3><p>${detail}</p></div></div>`).join("")}
    <section class="panel pad case"><div class="eyebrow">${icon("case")} Worked example</div><p>${l.example}</p>
    <details><summary>See the reasoning ${icon("down")}</summary><p>${l.solution}</p></details></section>
    ${labs[l.id]?calculator(l.id):""}
    <div class="refs">${readings(l).map(([name,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${name} ${icon("up",14)}</a>`).join("")}</div>
    <div class="panel pad" id="session"></div>
    <div class="row complete">${btn("complete",icon("check")+(done(l)?"Completed":"Mark complete"),done(l)?"ghost selected":"ghost",'aria-pressed="'+done(l)+'"')}
    ${next?link(keyLink(next),"Next lesson "+next.id+icon("arrow"),"primary"):link("#course","Finish course"+icon("arrow"),"primary")}</div>
    ${previous?link(keyLink(previous),icon("back",16)+"Previous lesson · "+previous.id,"inline back"):""}
    <p id="voiceNote" role="status"></p></article></div></div>`;
  if(matchMedia("(max-width:850px)").matches)$(".sidebar details").open=false;
  if(labs[l.id]){ $(".lab").oninput=calculate;calculate(); }
  quiz=makeQuiz("lesson",l.id);
  renderQuiz();
}
function speak(){
  const button=$('[data-act="speak"]');
  if(voice){stopVoice();button.innerHTML=icon("sound")+"Listen";return}
  const l=current;
  voice=new SpeechSynthesisUtterance([l.title,l.term,l.definition,...l.steps.flat(),"Worked example",l.example,l.solution].join(". "));
  voice.lang="en-US";
  const active=voice;
  voice.onend=voice.onerror=e=>{
    if(voice!==active)return;
    if(e.type==="error")$("#voiceNote").textContent="Voice unavailable. Check your browser’s speech settings.";
    button.innerHTML=icon("sound")+"Listen";voice=null;
  };
  button.innerHTML=icon("stop")+"Stop";
  speechSynthesis.speak(voice);
}
function stopVoice(){if(voice){voice=null;speechSynthesis.cancel()}}
const money=n=>n.toLocaleString("en-US",{style:"currency",currency:"USD"});
const labs={
  "3.12":[["Contract price","Replacement","Extra costs","Savings"],[1000,1300,60,20],([a,b,c,d])=>[["Net damages",Math.max(0,b-a+c-d)]],"Subtract the original price from the replacement cost. Add reasonable extras and subtract savings. This simplified model floors recovery at zero."],
  "4.9":[["Allowed bill","Deductible left","Coinsurance %","Limit left"],[1000,200,20,300],a=>{
    const {first,coins,patient,plan}=costShare(...a);
    return [["Deductible before cap",first],["Coinsurance before cap",coins],["Patient pays",patient],["Plan pays",plan]];
  },"Apply the deductible first, then the percentage to the balance. Cap the total at the remaining out-of-pocket limit."],
  "6.6":[["Sale price","Costs","Secured debt"],[15000,1000,11000],([a,b,c])=>[[a-b-c>=0?"Surplus":"Potential deficiency",Math.abs(a-b-c)]],"Subtract costs and debt from proceeds. Assume no junior claims."],
  "6.8":[["Funds available","Claim A","Claim B"],[12000,10000,20000],([a,b,c])=>{
    const rate=b+c?Math.min(1,a/(b+c)):0;
    return [["A receives",b*rate],["B receives",c*rate],["Remaining",Math.max(0,a-b-c)]];
  },"Multiply each claim by the same recovery rate, up to full payment."],
  "7.5":[["Assets","Debt","Preferred claim"],[120000,75000,30000],([a,b,c])=>[["Creditors",Math.min(a,b)],["Preferred",Math.min(Math.max(a-b,0),c)],["Common",Math.max(a-b-c,0)]],"Pay debt first, then the nonparticipating preference. Common gets the remaining value."]
};
function calculator(id){
  const [labels,values,,hint]=labs[id];
  return `<section class="lab panel pad"><h3>Try different numbers</h3><p>${hint}</p><div>${labels.map((name,i)=>`<label>${name}<input type="number" step="any" required min="0" max="${name.includes("%")?100:1e12}" value="${values[i]}"></label>`).join("")}</div><output></output></section>`;
}
function calculate(){
  const fields=[...document.querySelectorAll(".lab input")];
  $(".lab output").innerHTML=fields.every(x=>x.validity.valid)?labs[current.id][2](fields.map(x=>x.valueAsNumber)).map(([name,value])=>`<span>${name} <b>${money(value)}</b></span>`).join(""):"Enter valid nonnegative values. Percentages cannot exceed 100.";
}
function page(title,content){
  main.innerHTML=`<div class="wrap sub">${returnLink()}<h1>${title}</h1>${content}</div>`;
}
function picker(){
  return `<label class="inline">Scope <select id="scope" aria-label="Choose a unit">${["All units",...outline.units].map((s,i)=>`<option value="${i}" ${i==filter?"selected":""}>${i?i+". ":""}${s}</option>`).join("")}</select></label>`;
}
function practice(){
  const n=inUnit(filter).length;
  const tools=[
    ["quiz","pen","Quick practice",Math.min(n*3,10)+" questions with instant feedback"],
    ["exam","exam","Mock exam",count(Math.min(n,20),"case")+" with feedback at the end"],
    ["cards","cards","Flashcards",count(n,"term")+" to recall and check"],
    ["missed","review","Review mistakes",count(state.missed.length,"question")+" across all units"]
  ];
  page("Practice",picker()+`<div class="modes">${tools.map(([url,i,t,detail])=>link("#"+url,`${icon(i,25)}<h3>${t}</h3>${detail}`,"panel pad")).join("")}</div>
  ${state.exams.length?"<h2>Recent exams</h2>"+state.exams.map(x=>`<div class="panel pad row">${x.date} · ${x.unit?"Unit "+x.unit:"All units"}<strong>${x.score} / ${x.total}</strong></div>`).join(""):""}`);
}
const modeTitles={exam:"Mock exam",lesson:"Lesson check",missed:"Review mistakes",quiz:"Quick practice"};
function run(mode){
  quiz=makeQuiz(mode,filter);
  page(modeTitles[mode],`<div class="quizbar">${mode==="missed"?"All units":picker()}${link("#practice","Practice menu","inline")}</div><section class="panel pad" id="session"></section>`);
  renderQuiz();
}
function renderQuiz(){
  const {list,index,picks,mode}=quiz;
  const panel=$("#session");
  if(!list.length){
    panel.innerHTML=`<h3>No missed questions</h3><p>Questions you miss will appear here until you answer them correctly.</p>${link("#quiz","Practice now","primary")}`;return;
  }
  const exam=mode==="exam",q=list[index],pick=picks[index];
  const answered=pick!==undefined;
  if(!q){
    const score=list.filter((x,i)=>x.answer===picks[i]).length;
    const perfect=score===list.length;
    if(exam){
      state.exams.unshift({score,total:list.length,unit:filter,date:new Date().toLocaleDateString()});
      state.exams.length=Math.min(5,state.exams.length);save();
    }
    if(current&&perfect&&!done(current))toggleDone();
    panel.innerHTML=`<div class="eyebrow">${modeTitles[mode]}</div><h2>${score} of ${list.length} correct</h2>
    <p>${current&&perfect?"Lesson completed.":perfect?"You answered every question correctly.":"Missed questions are saved for review."}</p>
    <div class="actions">${btn("retry","Try again","ghost")}${!perfect&&mode!=="missed"?link("#missed","Review mistakes","primary"):""}</div>
    ${list.map((x,i)=>`<details class="result"><summary>${icon(x.answer===picks[i]?"check":"close")}${i+1}. ${x.l.title} ${icon("down")}</summary>
    <p>${x.prompt}</p><p>Your answer — ${picks[i]}</p><strong>Correct answer — ${x.answer}</strong><p>${x.why}</p>${link(keyLink(x.l),"Lesson "+x.l.id,"inline")}</details>`).join("")}`;
    return;
  }
  panel.innerHTML=`<div class="row"><span class="eyebrow">${mode==="lesson"?"Lesson check":exam?"Exam in progress":"Practice question"}</span><small>${index+1} / ${list.length}</small></div>
  ${progress(index+Number(answered),list.length)}
  <h3 class="question">${q.prompt}</h3>
  ${q.choices.map((text,i)=>{
    const style=answered&&!exam&&text===q.answer?"correct":text===pick?(exam?"selected":"incorrect"):"";
    return btn("answer",`<b>${"ABC"[i]}</b><span>${text}</span>`,"answer "+style,`data-index="${i}" ${answered&&!exam?"disabled":""}`);
  }).join("")}
  <div role="status">${answered&&!exam?`<div class="feedback ${pick===q.answer?"yes":"no"}"><b>${pick===q.answer?"Correct":"Correct answer — "+q.answer}</b><p>${q.why}</p></div>`:""}</div>
  ${answered?btn("next",(index+1===list.length?(exam?"Submit exam":"See results"):"Next question")+icon("arrow"),"primary"):""}`;
}
function toggleDone(){
  update("done",current.id,!done(current));
  const button=$('[data-act="complete"]');
  button.innerHTML=icon("check")+(done(current)?"Completed":"Mark complete");
  button.setAttribute("aria-pressed",String(done(current)));
  button.classList.toggle("selected",done(current));
  $(".here").innerHTML=`<small>${current.id}</small>${current.title}${done(current)?icon("check",15):""}`;
}
function cards(unknown=false){
  const all=inUnit(filter);
  deck={items:shuffle(all.filter(l=>!unknown||!state.known.includes(l.id))),index:0,flipped:false};
  page("Flashcards",`<div class="quizbar">${picker()}${btn("unknown","Study remaining")}</div><div id="deck"></div>`);
  showCard();
}
function showCard(){
  const {items,index,flipped}=deck,l=items[index],all=inUnit(filter);
  const n=all.filter(x=>state.known.includes(x.id)).length;
  $("#deck").innerHTML=l?`<div class="row"><small>Card ${index+1} of ${items.length}</small><small>${n} of ${all.length} known</small></div>
  ${btn("flip",`<small>${flipped?"Definition":"Recall the meaning"}</small><span>${flipped?l.definition:l.term}</span>${label("flip","Flip card")}`,"flash panel")}
  <div class="row">${btn("again","Study again","ghost",flipped?"":"disabled")}${link(keyLink(l),"Lesson "+l.id,"inline")}${btn("know","I know it","primary",flipped?"":"disabled")}</div>`:
  `<div class="panel pad"><h3>${n} of ${all.length} terms known</h3><p>${n===all.length?"You marked every term in this set as known.":"Try another round with just the remaining terms."}</p>
  <div class="actions">${btn("shuffle","Shuffle all") }${n<all.length?btn("unknown","Study remaining","primary"):""}</div></div>`;
}
function library(saved){
  function results(query=""){
    const matches=lessons.filter(l=>(!saved||state.saved.includes(l.id))&&[l.term,l.title,l.definition].join(" ").toLowerCase().includes(query.toLowerCase().trim()));
    if(!matches.length)return `<p class="pad">${saved&&!state.saved.length?"Use Save inside any lesson to keep it here.":"No results. Try a different term."}</p>`;
    if(saved)return matches.map(lessonRow).join("");
    return matches.sort((a,b)=>a.term.localeCompare(b.term)).map(l=>`<section class="entry"><h3>${l.term}</h3><p>${l.definition}</p>${link(keyLink(l),"Lesson "+l.id+" · "+l.title+icon("arrow",15),"inline")}</section>`).join("");
  }
  page(saved?"Saved lessons":"Glossary",search(saved?"saved lessons":"62 terms")+`<div class="panel" id="results">${results()}</div>`);
  $(".search input").oninput=e=>$("#results").innerHTML=results(e.target.value);
}
function render(){
  stopVoice();
  route=location.hash.slice(1)||"course";
  current=route.startsWith("lesson-")?lookup(route.slice(7).replace("-",".")):null;
  if(current){openUnits.add(current.unit);lesson(current)}
  else if(route==="practice")practice();
  else if(["quiz","exam","missed"].includes(route))run(route);
  else if(route==="cards")cards();
  else if(["saved","glossary"].includes(route))library(route==="saved");
  else {route="course";home()}
  header();
  document.title=(current?.title||main.querySelector("h1").textContent.replace("Lawfor","Law for"))+" · AC-468P";
  window.scrollTo(0,0);
  main.focus({preventScroll:true});
}
document.addEventListener("click",e=>{
  const step=e.target.closest(".map a, .skip");
  if(step){e.preventDefault();$(step.hash).scrollIntoView();if(step.hash==="#main")main.focus();return}
  const button=e.target.closest("button[data-act]");
  if(!button)return;
  const act=button.dataset.act;
  if(act==="theme"){state.dark=!state.dark;save();header()}
  if(act==="save"){update("saved",current.id,!state.saved.includes(current.id));$("#saveBtn").innerHTML=saveButton(current)}
  if(act==="speak")speak();
  if(act==="complete")toggleDone();
  if(act==="answer"){
    const q=quiz.list[quiz.index];
    const choice=q.choices[Number(button.dataset.index)];
    if(quiz.mode!=="exam")grade(q,choice);
    quiz.picks[quiz.index]=choice;renderQuiz();
    $('[data-act="next"]').focus({preventScroll:true});
    $('[data-act="next"]').scrollIntoView({block:"nearest"});
  }
  if(act==="next"||act==="retry"){
    if(act==="next"){
      quiz.index++;
      if(quiz.mode==="exam"&&quiz.index===quiz.list.length)quiz.list.forEach((q,i)=>grade(q,quiz.picks[i]));
    }else quiz=makeQuiz(quiz.mode,quiz.unit);
    renderQuiz();$("#session").scrollIntoView({block:"start"});
  }
  if(act==="flip"){deck.flipped=!deck.flipped;showCard()}
  if(act==="know"||act==="again"){update("known",deck.items[deck.index].id,act==="know");deck.index++;deck.flipped=false;showCard()}
  if(act==="unknown"||act==="shuffle")cards(act==="unknown");
});
document.addEventListener("change",e=>{
  if(e.target.id==="scope"){filter=Number(e.target.value);render()}
});
window.addEventListener("hashchange",render);
render();
