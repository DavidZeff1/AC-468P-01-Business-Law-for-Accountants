// Spring 2027. These are Canvas overview pages. No attempt is started from the guide.
const canvasBase="https://una.instructure.com/courses/107133";
const canvasIds=[[1316136,1316135],[1316142,1316138],[1316140,1316139],[1316141,1316137]];
const gradedBlocks=blocks.filter(b=>b.exam);
const assessments=gradedBlocks.flatMap(b=>["quiz","exam"].map((kind,i)=>({
  kind,block:b,id:kind+b.exam,title:(i?"Exam ":"Quiz ")+b.exam,
  url:canvasBase+"/assignments/"+canvasIds[b.exam-1][i],
  weight:i?17.5:7.5,minutes:i?90:60
})));
const external=(url,title,cls="inline")=>`<a class="${cls}" href="${url}" target="_blank" rel="noopener noreferrer">${title}${icon("up",15)}</a>`;
const canvasLink=(path,title)=>external(canvasBase+path,title);
const nextAssessment=()=>assessments.find(a=>!state.checklist.includes(a.id));
const regList=b=>Object.keys(b.sections).join(", ");

function gradedPair(b){
  return `<div class="graded-pair">${assessments.filter(a=>a.block===b).map(a=>
    `<div class="assessment">${external(a.url,a.title,"inline assessment-link")}
    <small>${a.minutes} min · ${a.weight}%</small>
    ${tick(a.id,"Done","Completed "+a.title+" in Canvas")}</div>`).join(icon("arrow",18))}</div>`;
}
function nextStep(){
  const next=nextAssessment();
  if(!next)return `<h3>All 8 items checked</h3><p>Confirm your submissions and scores in ${canvasLink("/grades","Canvas Grades")}.</p>`;
  const b=next.block;
  const remaining=b.items.filter(l=>!done(l));
  const review=next.kind==="exam"||!remaining.length;
  const target=review?"#practice/"+b.scope:keyLink(remaining[0]);
  return `<div class="eyebrow">Next on your checklist</div>
    <h3>${next.title} · ${b.title}</h3>
    <p>${review?"Review the same sections before starting your one attempt.":"Study "+count(b.items.length,"lesson")+" for Quiz "+b.exam+" and Exam "+b.exam+"."} REG ${regList(b)}.</p>
    ${link(target,(review?"Review this material":"Study this block")+icon("arrow",16),"inline")}
    ${external(next.url,"Open "+next.title+" in Canvas")}`;
}

function passGuide(){
  main.innerHTML=`<div class="wrap guide">
    <div class="row">${returnLink()}<span class="eyebrow">Spring 2027</span></div>
    <h1>How to pass AC-468P</h1>
    <p class="lead">Complete four quiz and exam pairs in Canvas and earn <strong>60% overall</strong> to pass. Each pair covers the same REG sections and contributes <strong>25%</strong> of your final grade.</p>
    <div class="guide-grid">
    <section>
      <h2>What to study, in order</h2>
      <p>Start with the first row. Study the sections once, take the quiz, review what you missed, then take the matching exam. Canvas lists each assessment as a prerequisite for the next.</p>
      <div class="roadmap panel">
      ${gradedBlocks.map(b=>`<div class="road-row">
        <div class="road-topic"><span class="tile tone${b.exam}">${b.exam}</span>
        <div><h3>${b.title}</h3><strong>REG ${regList(b)}</strong>
        <small>${b.items.length} lessons · ${duration(b.items)}</small>
        <div class="road-links">${link("#course/"+b.scope,"Study lessons"+icon("next",14),"inline")}
        ${link("#map/"+b.scope,"Study map"+icon("next",14),"inline")}
        ${link("#practice/"+b.scope,"Practice"+icon("next",14),"inline")}</div></div></div>
        ${gradedPair(b)}</div>`).join("")}
      </div>
      <p class="note">Quiz and exam links open the official Canvas overview in a new tab. Check “Done” after submitting in Canvas. These checkboxes only update your personal checklist here.</p>
      <p class="note">REG 8 is crossed out in the course guide. The four pairs cover the assigned material, with no separate cumulative final listed.</p>
      <h2>Where to do the work</h2>
      <ol class="platforms panel pad">
        <li>${external(uw,"UWorld")}<p>Watch the assigned lectures. The 11 UWorld assignments are optional and ungraded.</p></li>
        <li>${link("#practice","Study site"+icon("arrow",15),"inline")}<p>Use the lesson notes, flashcards and mock exams to prepare. Practice scores stay separate from your official grade.</p></li>
        <li>${canvasLink("/modules","Canvas Modules")}<p>Submit all eight graded assessments here, in order. Check the results in ${canvasLink("/grades","Canvas Grades")}.</p></li>
      </ol>
    </section>
    <aside>
      <div class="panel pad rules"><h3>Before you start</h3>
      <p><strong>One attempt</strong> per assessment. Each has 20 questions. Books and notes are allowed. Work independently.</p>
      <div class="timer"><span>Quiz</span><strong>60 min</strong><span>Exam</span><strong>90 min</strong></div>
      <p>The syllabus gives a 100-minute maximum. All four Canvas exams show a 90-minute timer. Plan for 90.</p></div>
      <div class="panel pad"><h3>How grading works</h3>
      <div class="weight-bar"><span>30%</span><span>70%</span></div>
      <div class="row"><span>4 quizzes</span><strong>7.5% each</strong></div>
      <div class="row"><span>4 exams</span><strong>17.5% each</strong></div>
      <p>For example, an 80% quiz average and a 70% exam average give you <strong>73% overall (C)</strong>.</p>
      ${link("#grades","Grade calculator"+icon("arrow",16),"primary")}
      <p>${scaleText}</p>
      <p>UNA accepts a D. Some state accountancy boards may require a C or higher. Aim for 80% to give yourself room.</p></div>
      <div class="panel pad"><h3>Course deadlines</h3>
      <p><strong>April 29, 2027</strong><br>Finish by this date for a regular spring grade. Unfinished work receives an automatic Incomplete.</p>
      <p><strong>December 2, 2027</strong><br>Deadline if you receive an Incomplete. Email the instructor after finishing so your grade can be updated.</p>
      <div class="refs">${canvasLink("","Course home")}${canvasLink("/external_tools/16766","Syllabus")}${canvasLink("/modules/items/2718750","Course guide")}</div></div>
    </aside></div></div>`;
}

const scaleText="A ≥ 90% · B ≥ 80% · C ≥ 70% · D ≥ 60% · F below 60%";
const letter=n=>n>=90?"A":n>=80?"B":n>=70?"C":n>=60?"D":"F";
// Integer hundredths of a score and tenths of a weight avoid rounding up a grade boundary.
function gradePlan(scores,target){
  let units=0,weight=0;
  for(const [i,a] of assessments.entries()){
    const s=scores[i];
    if(s==null||s==="")continue;
    if(!Number.isFinite(s)||s<0||s>100)return null;
    units+=Math.round(100*s)*a.weight*10;
    weight+=a.weight*10;
  }
  const earned=units/100000;
  const remaining=1000-weight;
  return {earned,average:weight?units/(100*weight):null,remaining:remaining/10,
    need:remaining?Math.max(0,Math.ceil((target*100000-units)/remaining)/100):null};
}
function gradeMessage(data,target){
  if(!data)return "Use scores from 0 to 100 with up to two decimal places.";
  const {earned,average,remaining,need}=data;
  if(!remaining)return `<b>${earned}% · ${letter(earned)}</b> Estimated final grade. ${earned>=target?"You meet":"You fall short of"} your ${target}% target.`;
  const intro=average===null?"No scores entered yet.":`Your weighted average on entered scores is ${average.toFixed(2)}%. The remaining work counts for ${remaining}%.`;
  if(need>100)return intro+` <b>${target}% is out of reach with these scores.</b>`;
  if(need===0)return intro+` <b>You have enough points for ${target}%.</b> Complete all remaining assessments.`;
  return intro+` <b>Aim for a weighted average of ${need}% on the remaining work to reach ${target}%.</b>`;
}
function gradePage(){
  page("Grade calculator",`${link("#guide",icon("back",15)+"How to pass","inline back")}
    <p>Enter the percentages from ${canvasLink("/grades","Canvas Grades")}. Leave unfinished assessments blank. A zero counts as a score.</p>
    <section class="panel pad planner">
      <label class="row"><strong>Target grade</strong><select id="target">
        <option value="60">D · 60% (pass)</option><option value="70">C · 70%</option><option value="80" selected>B · 80%</option><option value="90">A · 90%</option>
      </select></label>
      <output id="estimate" aria-live="polite">${gradeMessage(gradePlan([],80),80)}</output>
      <div class="scores">${assessments.map(a=>`<label>${a.title} <small>· ${a.weight}% weight</small><input type="number" min="0" max="100" step="0.01" inputmode="decimal" placeholder="Score / 100" aria-label="${a.title} score out of 100"></label>`).join("")}</div>
      ${btn("clearGrades","Clear scores")}
      <p class="note">This estimate uses 30% quizzes and 70% exams. Scores stay on this page and disappear when you leave. Only Canvas records your official grades.</p>
    </section>`);
  $(".planner").oninput=refreshEstimate;
}
function refreshEstimate(){
  const target=Number($("#target").value);
  const scores=[...document.querySelectorAll(".scores input")].map(field=>
    field.validity.valid?(field.value===""?null:field.valueAsNumber):NaN);
  $("#estimate").innerHTML=gradeMessage(gradePlan(scores,target),target);
}
