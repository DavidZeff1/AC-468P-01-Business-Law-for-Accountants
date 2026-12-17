// The chapter and lesson numbers shown to students follow assignment order.
// The original UWorld keys remain unchanged for deep links and saved progress.
for(const [index,source] of [chapter1,chapter2,chapter3,chapter4].entries()){
  const group=source.trim().split(/^@/m).slice(1);
  for(const [n,block] of group.entries()){
    const [meta,opening,...rows]=block.trim().split("\n");
    const [id,question]=meta.split("|");
    const lesson=lookup(id);
    const [prompt,answer]=rows.pop().slice(1).split("|");
    const sections=rows.map(row=>row.split("|"));
    if(lesson!==blocks[index].items[n]||lesson.story||!answer)throw Error("Unexpected chapter entry "+id);
    lesson.numberLabel=(index+1)+"."+(n+1);
    lesson.story={question,opening,sections,prompt,answer};
  }
}
function storyWords(l){
  if(!l.story)return [];
  const {question,opening,sections,prompt,answer}=l.story;
  return [question,opening,...sections.flat(),prompt,answer];
}
const chapterNames=["","The accountant’s responsibility","Acting for a business","Making and enforcing a deal","Financing and owning a business"];
function introduction(){
  page("What is business law?",`
    <div class="eyebrow">Chapter 0 · Start here</div>
    <div class="prose">
    <p>Imagine a bakery buys an oven for $6,000 on credit. In accounting, you record equipment going up by $6,000 and a payable going up by $6,000. Now suppose the owner says, “I never agreed to buy it. My employee placed the order.”</p>
    <p>Before you can decide whether the bakery owes the money, you need to know who had power to make that promise. That is where business law begins. It tells us which rights people have, what duties they owe one another and what can happen if a duty is broken.</p>
    <h2>Meet Juniper Bakery</h2>
    <p>Leo owns Juniper. Nina orders supplies. Ana may invest. Maya, an accountant, is asked to examine Juniper’s numbers so a bank can decide whether to lend. We’ll follow these people through the course. Sometimes we’ll change one fact and work out why the answer changes.</p>
    <div class="chain"><span class="node">Nina orders the oven</span>${icon("arrow")}<span class="node">The supplier delivers it</span>${icon("arrow")}<span class="node">Juniper gets the bill</span></div>
    <h2>Try your first case</h2>
    <p>Leo privately tells Nina she can spend up to $2,000. But Leo has repeatedly approved $6,000 orders from the same supplier and has never mentioned the limit to it. Nina orders another $6,000 oven.</p>
    <details class="panel trap"><summary>Could Nina break Leo’s instructions and still bind the bakery? ${icon("down")}</summary>
    <p>Yes, potentially. Nina knew the limit. The supplier saw a history of approvals. If Leo’s own conduct reasonably led the supplier to trust Nina with this purchase, Juniper may owe the supplier while Nina must answer to Leo. Those are two different relationships.</p>
    <p>Now give the supplier a copy of the $2,000 limit before the order. It can no longer rely in the same way on past approvals. The price and the oven stayed the same. What the supplier knew changed.</p></details>
    <h2>How to read a legal problem</h2>
    <p>Start by naming the two people in the dispute and the outcome each wants. Then find the source of the duty. A <strong>contract</strong> comes from a legally enforceable agreement. A <strong>statute</strong> is a law passed by a legislature. Courts also develop rules through decisions in earlier disputes, called <strong>common law</strong>. A regulator can issue rules within the authority it has been given.</p>
    <p>Next, test each part of the rule against a fact. If a detail is missing, explain which answer depends on it. Finally, identify the <strong>remedy</strong>, the result a court can provide. Being paid for a loss, having property returned and getting released from an agreement are different outcomes.</p>
    <h2>Where the four chapters fit</h2>
    <p>Each chapter prepares you for the Canvas quiz and exam with the same number. The REG labels point back to the UWorld readings. This introduction is optional and does not count toward your 49 lessons.</p>
    </div>
    <div class="panel pad journey">${gradedBlocks.map((b,i)=>link(keyLink(b.items[0]),`<b>${b.exam}</b><span><strong>${chapterNames[b.exam]}</strong><small>${["Can Maya sign the report, and who can rely on it?","When can Nina make Juniper responsible?","What happens when the wrong ovens arrive?","Who gets paid if Juniper runs out of money?"][i]}</small></span>${icon("next")}`,"recall")).join("")}</div>
    <div class="actions">${link(keyLink(assigned[0]),"Begin lesson 1.1"+icon("arrow"),"primary")}${link("#guide","How to pass","ghost")}</div>`);
}
function narrative(l){
  const s=l.story;
  return `<section class="prose" id="explanation">
    <h2>${s.question}</h2><p class="scene">${s.opening}</p>
    ${s.sections.map(([title,body])=>`<h3>${title}</h3><p>${body}</p>`).join("")}
    <aside class="predict"><div class="eyebrow">${icon("pen",16)} Think it through</div>
    <p>${s.prompt}</p><details><summary>Show the reasoning ${icon("down",16)}</summary><p>${s.answer}</p></details></aside>
  </section>`;
}
function nextStory(l,next){
  if(!l.story)return "";
  const firstOfBlock=blockOf(l).items[0];
  if(!next||next.exam!==l.exam)return `<div class="continuity"><strong>End of chapter ${l.exam}</strong><p>You’ve reached the last lesson for Quiz ${l.exam} and Exam ${l.exam}. Review the chapter before going to Canvas.</p>
    ${link("#map/"+l.scope,"Review chapter "+l.exam+icon("arrow"),"inline back")} · ${link(keyLink(firstOfBlock),"Revisit the beginning","inline back")}</div>`;
  return `<div class="continuity"><small>Up next · Lesson ${next.numberLabel}</small>${link(keyLink(next),next.story.question+icon("arrow"),"inline back")}</div>`;
}
