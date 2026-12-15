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
    respond(true); respond(true);
    assert(done(l));
    assert.match($("#session").innerHTML,/2 of 2 correct/);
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
  click("save");visit("#saved");assert(main.innerHTML.includes("7.7"));
  visit("#exam");
  assert.equal(new Set(quiz.list.map(q=>q.l.unit)).size,7);
  assert.equal(new Set(quiz.list.map(q=>q.id)).size,20);
  for(let i=0;i<20;i++){
    assert.equal(state.missed.length,0);
    assert(!$("#session").innerHTML.includes(quiz.list[i].why));
    respond(i!==0);
  }
  assert.equal(loadProgress().exams[0].score,19);
  assert.equal(state.missed.length,1);
  visit("#missed");respond(true);
  assert.equal(loadProgress().missed.length,0);
  visit("#practice");visit("#quiz");assert.equal(quiz.list.length,10);
  visit("#cards");click("flip");click("know");
  assert.equal(loadProgress().known.length,1);
  click("unknown");assert.equal(deck.items.length,61);
  visit("#glossary");assert(main.innerHTML.includes("Subrogation"));
  visit("#course");assert(main.innerHTML.includes("100%"));
  console.log("Passed: 62 lessons, 186 question variants, 5 calculators, quiz grading, missed review, bookmarks, flashcards and progress.");
`,context);

