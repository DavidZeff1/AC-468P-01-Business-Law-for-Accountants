// Run with node test.js. A lightweight DOM stub checks template output and events,
// not CSS layout, browser speech voices or access to third-party sites.
const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const events = {}, elements = {}, stored = new Map();
function element(selector) {
  return elements[selector] ||= {
    innerHTML:"", textContent:"", querySelector:element, setAttribute(){},
    focus(){},scrollIntoView(){},addEventListener(){},classList:{toggle(){}}
  };
}
const context=vm.createContext({
  assert, console, URL,
  localStorage:{setItem:(k,v)=>stored.set(k,v), getItem:k=>stored.get(k)||null},
  location:{hash:""},matchMedia:()=>({matches:false}),
  document:{documentElement:{dataset:{}},querySelector:element,
    querySelectorAll:()=>[...element("#main").innerHTML.matchAll(/<input type="number".*?value="([0-9]+)"/g)].map(m=>({valueAsNumber:Number(m[1]),validity:{valid:true}})),
    addEventListener:(name,fn)=>events[name]=fn},
  window:{scrollTo(){},addEventListener:(name,fn)=>events[name]=fn},
  checkTask(task,checked){events.change({target:{dataset:{task},checked}})},
  click(act,index=0){
    events.click({target:{closest:s=>s==="button[data-act]"?{dataset:{act,index}}:null}});
  }
});
const html=fs.readFileSync("index.html","utf8");
for(const [,src] of html.matchAll(/<script defer src="([^"]+)"/g)){
  vm.runInContext(fs.readFileSync(src,"utf8"),context,{filename:src});
}
vm.runInContext(`
  assert.equal(lessons.length,62);
  assert.equal(lessons.reduce((s,l)=>s+l.seconds,0),73948);
  assert.deepEqual(outline.units.map((_,i)=>inUnit(i+1).length),[1,8,16,13,9,8,7]);
  assert.equal(new Set(lessons.map(l=>l.term)).size,62);
  assert.equal((main.innerHTML.match(/class="lessonrow"/g)||[]).length,62);
  assert.match(outlineRows("privity"),/lesson-2-4/);
  assert.match(outlineRows("unmatched search"),/No lessons/);
  const visit=hash=>{location.hash=hash;render();assert.doesNotMatch(main.innerHTML,/undefined|NaN/);};
  const respond=correct=>{
    const q=quiz.list[quiz.index];
    click("answer",q.choices.findIndex(c=>(c===q.answer)===correct));
    click("next");
  };
  assert.equal(nextAssessment().id,"quiz1");
  assert(main.innerHTML.includes("#start"));
  visit("#start");
  assert(main.innerHTML.includes("What is business law?")&&main.innerHTML.includes("#lesson-1-1"));
  assert.equal(state.last,"");
  assert.equal(new Set(assigned.map(l=>l.numberLabel)).size,49);
  visit("#guide");
  assert.equal((main.innerHTML.match(/data-task=/g)||[]).length,8);
  assert.equal(assessments.reduce((s,a)=>s+a.weight,0),100);
  assert.deepEqual(assessments.map(a=>a.url.split("/").pop()),["1316136","1316135","1316142","1316138","1316140","1316139","1316141","1316137"]);
  for(const a of assessments){
    assert(main.innerHTML.includes(a.url));
    assert.equal(nextAssessment().id,a.id);
    checkTask(a.id,true);
  }
  assert.equal(nextAssessment(),undefined);
  for(const a of assessments)checkTask(a.id,false);
  for(const b of gradedBlocks){
    visit("#course/"+b.scope);
    assert(openUnits.has(b.exam));
    assert(main.innerHTML.includes("Graded in Canvas"));
  }
  visit("#grades");
  assert.equal((main.innerHTML.match(/score out of 100/g)||[]).length,8);
  assert.equal(gradePlan([],60).need,60);
  assert.equal(gradePlan([0,0],60).need,80);
  assert.equal(gradePlan([100,100],80).need,73.34);
  assert.equal(gradePlan([null,100],70).remaining,82.5);
  assert.equal(gradePlan([80,70,80,70,80,70,80,70],70).earned,73);
  assert.equal(gradePlan([101],70),null);
  assert.equal(gradePlan([-1],70),null);
  assert.equal(gradePlan([NaN],70),null);
  assert.match(gradeMessage(gradePlan([0,0],90),90),/out of reach/);
  assert.equal(letter(gradePlan(Array(8).fill(59.99),60).earned),"F");
  assert.deepEqual([60,70,80,90].map(letter),["D","C","B","A"]);
  visit("#course");
  assert.equal(assigned.length,49);
  assert.equal(extra.length,13);
  assert.equal(new Set([...assigned,...extra]).size,62);
  assert.equal(assigned.reduce((s,l)=>s+l.scheduledSeconds,0),62969);
  assert.equal(assigned.filter(l=>l.listed!==l.time).length,4);
  assert.deepEqual(blocks.map(b=>b.items.length),[9,9,16,15,13]);
  assert.deepEqual(blocks.map(b=>Object.keys(b.sections).join(",")),["2.01,4.01,4.02","5.01,5.02","6.01,6.02,6.03","7.01,9.01,9.02","8.01"]);
  assert.deepEqual(inScope("6.03").map(l=>l.id),["3.15","3.16","3.12","3.13","3.14"]);
  assert.equal(inScope("4.01")[0].id,"2.2");
  assert.equal((main.innerHTML.match(/data-task=/g)||[]).length,19);
  checkTask("quiz1",true);
  checkTask("uw4.01",true);
  assert.deepEqual(loadProgress().checklist,["quiz1","uw4.01"]);
  checkTask("quiz1",false);
  assert.deepEqual(loadProgress().checklist,["uw4.01"]);
  assert(!assigned.some(l=>l.reg==="8.01"));
  for(const b of blocks){
    visit("#exam/"+b.scope);
    assert.equal(quiz.list.length,20);
    assert.equal(new Set(quiz.list.map(q=>q.id)).size,20);
    assert.equal(new Set(quiz.list.map(q=>q.l.id)).size,b.items.length);
    if(b.exam){
      visit("#map/"+b.scope);
      for(const l of b.items)assert(main.innerHTML.includes(takeaways[l.id]));
      for(const reg of Object.keys(b.sections))assert(main.innerHTML.includes("#quiz/"+reg));
    }
    assert(quiz.list.every(q=>q.l.scope===b.scope));
    visit("#cards/"+b.scope);
    assert.equal(deck.items.length,glossaryTerms(b.scope).length);
    assert.equal(new Set(deck.items.map(c=>c.id)).size,deck.items.length);
    for(const c of deck.items)assert(c.term&&c.definition&&b.items.includes(c.l));
  }
  for(const scope of scopeTitles.keys()){
    visit("#quiz/"+scope);
    assert(quiz.list.every(q=>inScope(scope).includes(q.l)));
    visit("#glossary/"+scope);
    assert.equal((main.innerHTML.match(/class="entry"/g)||[]).length,glossaryTerms(scope).length);
  }
  visit("#lesson-2-8");
  assert(main.innerHTML.includes("#lesson-5-1"));
  visit("#lesson-5-9");
  assert(main.innerHTML.includes("#lesson-3-1"));
  visit("#lesson-3-14");
  assert(main.innerHTML.includes("#lesson-6-1"));
  visit("#lesson-2-3");
  assert(main.innerHTML.includes("35:41 assigned · 23:25 in UWorld"));
  visit("#lesson-4-1");
  assert.equal(loadProgress().last,"2.3");
  click("complete");
  visit("#course");
  assert(main.innerHTML.includes("0 of 49"));
  const supplemental=makeQuestion(extra[0]);
  grade(supplemental,extra[0].wrong1);
  assert.equal(makeQuiz("missed","all").list.length,0);
  assert.equal(makeQuiz("missed","extra").list.length,1);
  grade(supplemental,supplemental.answer);
  for(const l of lessons){
    assert(l.steps.every(pair=>pair.length===2&&pair.every(Boolean)));
    assert(l.solution&&l.example&&l.reason&&l.definition);
    for(const [label,url] of readings(l))assert(label&&new URL(url).protocol==="https:");
    for(const kind of ["term","definition","case"]){
      const q=makeQuestion(l,kind);
      assert(q.choices.every(Boolean)&&q.choices.includes(q.answer));
      assert.equal(new Set(q.choices).size,3);
    }
    visit(keyLink(l));
    assert.equal(current.id,l.id);
    assert(main.innerHTML.includes(l.solution));
    assert(!$("#session").innerHTML.includes(l.reason));
    if(l.exam){
      assert(l.story.sections.length>=3&&l.story.sections.every(pair=>pair.length===2&&pair.every(Boolean)));
      assert(storyWords(l).join(" ").split(" ").length>=150);
      assert(storyWords(l).every(sentence=>spokenLesson(l).includes(sentence)&&main.innerHTML.includes(sentence)));
      assert(main.innerHTML.indexOf(l.story.question)<main.innerHTML.indexOf(l.deep.decision));
      assert(outlineRows(l.story.question).includes(keyLink(l)));
      assert(pageRefs[l.id] && main.innerHTML.includes(pageRefs[l.id]));
      assert(main.innerHTML.includes(l.deep.decision) && main.innerHTML.includes(takeaways[l.id]));
      assert([2,3].includes(l.deep.branches.length));
      for(const parts of l.deep.branches)assert(parts.length===2&&parts.every(Boolean));
      assert(l.deep.concepts.length>=5);
      for(const c of l.deep.concepts)assert(c.term&&c.rule&&c.scenario&&spokenLesson(l).includes(c.rule));
      assert.equal(l.deep.checks.length,2);
      assert.equal(new Set(l.deep.checks.map(c=>c.correct)).size,2);
      assert(quiz.list.length>=10 && quiz.list.length<=20);
      assert.equal(new Set(quiz.list.map(q=>q.prompt)).size,quiz.list.length);
      for(const q of quiz.list){
        assert(q.prompt && q.why && q.choices.includes(q.answer));
        assert(q.choices.length>=2 && new Set(q.choices).size===q.choices.length);
        assert(![q.prompt,q.why,q.answer].join(" ").includes("undefined"));
        grade(q,q.choices.find(c=>c!==q.answer));
        const retry=makeQuiz("missed",l.scope).list[0];
        assert.equal(retry.id,q.id);
        assert.equal(retry.answer,q.answer);
        grade(retry,retry.answer);
      }
    }
    for(const q of quiz.list)respond(true);
    assert(done(l));
    assert($("#session").innerHTML.includes(quiz.list.length+" of "+quiz.list.length+" correct"));
    if(labs[l.id])assert.doesNotMatch($(".lab output").innerHTML,/NaN/);
  }
  assert.equal(loadProgress().done.length,62);
  assert.equal(costShare(1000,200,20,300).patient,300);
  assert.equal(costShare(100,200,20,900).plan,0);
  assert.equal(costShare(200,0,20,900).patient,40);
  assert.equal(labs["3.12"][2]([1000,1300,60,20])[0][1],340);
  assert.equal(labs["6.6"][2]([9000,500,10000])[0][1],1500);
  assert.equal(labs["6.8"][2]([12000,10000,20000])[0][1],4000);
  assert.equal(labs["7.5"][2]([120000,75000,30000])[2][1],15000);
  click("save");visit("#saved");assert(main.innerHTML.includes("4.15"));
  visit("#exam");
  assert.equal(new Set(quiz.list.map(q=>q.l.reg)).size,11);
  assert.equal(new Set(quiz.list.map(q=>q.id)).size,20);
  for(let i=0;i<20;i++){
    assert.equal(state.missed.length,0);
    assert(!$("#session").innerHTML.includes(quiz.list[i].why));
    respond(i!==0);
  }
  assert.equal(loadProgress().exams[0].score,19);
  assert.deepEqual(loadProgress().checklist,["uw4.01"]);
  assert.equal(state.missed.length,1);
  visit("#missed");respond(true);
  assert.equal(loadProgress().missed.length,0);
  visit("#practice");visit("#quiz");assert.equal(quiz.list.length,10);
  visit("#cards");click("flip");click("know");
  assert.equal(loadProgress().known.length,1);
  click("unknown");assert.equal(deck.items.length,glossaryTerms("all").length-1);
  visit("#glossary");assert(main.innerHTML.includes("Subrogation"));
  visit("#course");assert(main.innerHTML.includes("100%"));
  console.log("Passed: guide, grade calculator, 8 Canvas links, 4 exam scopes, 11 assigned sections, 49 scheduled and 13 supplemental lessons, " + questionCount("all") + " assigned practice prompts, " + glossaryTerms("all").length + " glossary entries, 5 calculators, quiz grading, missed review, bookmarks, flashcards and progress.");
`,context);

