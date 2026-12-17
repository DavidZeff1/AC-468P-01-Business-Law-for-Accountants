// Page labels in the UWorld reader. Adjacent lectures can share a page.
const pageRefs={
  "1.1": "2-39 – 2-42",
  "2.1": "4-74 – 4-76",
  "2.2": "4-73 – 4-74",
  "2.3": "4-77 – 4-79",
  "2.4": "4-80 – 4-82",
  "2.5": "4-82 – 4-84",
  "2.6": "4-84 – 4-85",
  "2.7": "4-86 – 4-90",
  "2.8": "4-90 – 4-91",
  "3.1": "6-123 – 6-124",
  "3.2": "6-124 – 6-128",
  "3.3": "6-129 – 6-135",
  "3.4": "6-135 – 6-140",
  "3.5": "6-140 – 6-146",
  "3.6": "6-146 – 6-152",
  "3.7": "6-152 – 6-158",
  "3.8": "6-159 – 6-160",
  "3.9": "6-160 – 6-165",
  "3.10": "6-165 – 6-167",
  "3.11": "6-167 – 6-172",
  "3.12": "6-176 – 6-177",
  "3.13": "6-177 – 6-180",
  "3.14": "6-180 – 6-182",
  "3.15": "6-173 – 6-174",
  "3.16": "6-175 – 6-176",
  "4.1": "8-226 – 8-227",
  "4.2": "8-227 – 8-231",
  "4.3": "8-237 – 8-239",
  "4.4": "8-219 – 8-221",
  "4.5": "8-239 – 8-242",
  "4.6": "8-242",
  "4.7": "8-244 – 8-245",
  "4.8": "8-246",
  "4.9": "8-221 – 8-222",
  "4.10": "8-222 – 8-223",
  "4.11": "8-224 – 8-226",
  "4.12": "8-231 – 8-236",
  "4.13": "8-243 – 8-244",
  "5.1": "5-97 – 5-100",
  "5.2": "5-100 – 5-102",
  "5.3": "5-102 – 5-104",
  "5.4": "5-105 – 5-106",
  "5.5": "5-106 – 5-108",
  "5.6": "5-109 – 5-110",
  "5.7": "5-110 – 5-113",
  "5.8": "5-114 – 5-117",
  "5.9": "5-118 – 5-119",
  "6.1": "7-185 – 7-187",
  "6.2": "7-187 – 7-193",
  "6.3": "7-193 – 7-197",
  "6.4": "7-197 – 7-200",
  "6.5": "7-200 – 7-204",
  "6.6": "7-205 – 7-206",
  "6.7": "7-206 – 7-212",
  "6.8": "7-213 – 7-216",
  "7.1": "9-249 – 9-251",
  "7.2": "9-251 – 9-253",
  "7.3": "9-254 – 9-260",
  "7.4": "9-261 – 9-263",
  "7.5": "9-264 – 9-268",
  "7.6": "9-269 – 9-273",
  "7.7": "9-274 – 9-277"
};
for(const text of [notes1,notes2,notes3,notes4]){
  for(const block of text.trim().split(/^@/m).slice(1)){
    const [header,...rows]=block.trim().split("\n").filter(Boolean);
    const [id,decision,...forks]=header.split("|");
    const lesson=lookup(id);
    if(!lesson?.exam||lesson.deep)throw Error("Unexpected reading "+id);
    const concepts=[],checks=[];
    for(const row of rows){
      const [term,rule,scenario]=row.split("|");
      if(term==="+"||term==="-")checks.push({claim:rule,correct:term==="+",why:scenario});
      else concepts.push({term,rule,scenario});
    }
    lesson.deep={decision,branches:forks.map(x=>x.split("~")),concepts,checks};
  }
}

const reviews={
  1:["A lender relied on a CPA’s report","A CPA from another state audits a shop. A bank relies on overstated inventory, loses money and requests the CPA’s files. Treat these as three separate questions."],
  2:["A purchasing manager exceeded a limit","The owner privately caps orders at $2,000. A supplier who has repeatedly seen larger orders approved accepts a $3,000 order. Later the manager causes a crash during a delivery."],
  3:["A bakery received the wrong ovens","A signed order calls for three commercial ovens at $2,000 each. The supplier delivers household ovens. The bakery needs prompt replacements at $2,300 each."],
  4:["A company defaulted on a loan","A new company buys a press with borrowed funds. The bank takes a lien and one founder personally guarantees the debt. The equipment eventually sells for less than the loan."]
};
// Each row connects a fact pattern to the REG reading sequence.
const sectionReview={
 "2.01":["May the CPA practice?","Check the license","Check mobility","Check the firm","A home-state license may allow a practice privilege. Verify the destination board’s rules and the firm’s authority to audit separately."],
 "4.01":["Can the bank recover?","Identify the claim","Test the duty","Prove the loss","Find out whether the CPA knew the bank would use the report. Under a narrow duty test a foreseeable lender may still be outside the protected group. Trace reliance and the cause of the loss."],
 "4.02":["May the CPA release files?","Classify the records","Check authority","Limit disclosure","A bank request alone does not authorize disclosure. Separate professional confidentiality from evidentiary privilege. Return information raises additional statutory questions."],
 "5.01":["Could the manager bind the owner?","Read instructions","Trace outward signals","Check ratification","The private cap limits actual authority. Past approvals known to the supplier could support apparent authority. If neither applies, look for informed adoption of the order."],
 "5.02":["Who answers for each act?","Classify the harm","Identify the parties","Allocate the loss","For the order, ask whether the supplier knew the principal’s identity. For the crash, examine employee status and the purpose of the trip. The driver may also owe damages personally."],
 "6.01":["Was there a binding deal?","Classify the deal","Find agreement","Check defenses","Ovens are goods. Apply Article 2. The writing should identify quantity and generally must be signed by the party against whom enforcement is sought unless an exception applies."],
 "6.02":["Did delivery satisfy the deal?","Compare delivery","Check for cure","Give prompt notice","The ovens differ from the order. A buyer can generally reject this single tender before acceptance with timely notice. Check the seller’s opportunity to cure and keep rejected goods safe."],
 "6.03":["How much can the bakery claim?","Identify the breach","Choose a remedy","Adjust the amount","Assume rightful rejection, no timely cure and reasonable good-faith cover. Three replacement ovens cost $900 more in total. Add qualifying incidental and consequential loss, subtract savings and avoid double recovery."],
 "7.01":["Where can the bank collect?","Check the lien","Rank creditors","Apply proceeds","For a $40,000 balance and $31,000 of net proceeds paid to the bank, $9,000 remains. Check the guarantee, available defenses and any bankruptcy stay before pursuing collection."],
 "9.01":["Which assets belong to the firm?","Identify the form","Verify formation","Separate debt and equity","Find the registered entity and the names on the note and title. If founders operated before filing, check who incurred the original obligations. A loan creates a repayment claim ahead of residual equity."],
 "9.02":["Must both owners pay?","Identify the signer","Check authority","Test liability","Assume a properly formed LLC signed the loan through an authorized manager. Membership alone generally does not make either founder liable. One founder’s separate guarantee changes that founder’s exposure."]
};
const takeaways={
 "1.1":"Separate state licensing, professional membership and civil liability.",
 "2.2":"Choose the legal claim before listing what must be proved.",
 "2.1":"Compare the promised service, due date, delivery and resulting loss.",
 "2.3":"Connect duty, breach, causation and actual harm.",
 "2.4":"Identify the report user, intended transaction and applicable duty test.",
 "2.5":"Distinguish carelessness, extreme departure from care and knowing or reckless deceit.",
 "2.6":"Assign each element and affirmative defense to the party who must prove it.",
 "2.7":"Separate the duty to keep information private from the right to resist compelled testimony.",
 "2.8":"Check the purpose, consent and exceptions before using tax return information.",
 "5.1":"Actual authority concerns the agent’s understanding. Apparent authority concerns the outsider’s.",
 "5.2":"Trace authority to words, conduct or legally recognized circumstances.",
 "5.3":"Mark the timeline of instructions, notice to third parties and later approval.",
 "5.4":"Trace loyalty, care and accounting toward the principal and reimbursement toward the agent.",
 "5.5":"Test the principal’s own fault separately from responsibility for an employee’s act.",
 "5.6":"Determine who controls how the work is done and whose purpose the trip served.",
 "5.7":"After actual authority ends, ask which outsiders still reasonably believe it continues.",
 "5.8":"Before deciding who signed personally, ask whether the principal and its identity were known.",
 "5.9":"Separate fees earned, expenses incurred, losses shifted and funds held for another.",
 "3.1":"Identify goods, services or the predominant purpose of a mixed deal.",
 "3.2":"Classify promises and performance. Distinguish transferring rights from delegating duties.",
 "3.3":"Find the offer and check whether it survived until acceptance.",
 "3.4":"Use the governing law to evaluate a changed reply, shipment and warranties.",
 "3.5":"Find the bargained-for exchange and check the rule for later changes.",
 "3.6":"Identify a writing category, sufficient evidence and any exception.",
 "3.7":"Identify the formation defect and who can avoid enforcement.",
 "3.8":"Check which event triggers the next duty and whether it occurred.",
 "3.9":"Select substantial performance, perfect tender or the installment standard.",
 "3.10":"Distinguish discharge by agreement or excuse from an unexcused breach.",
 "3.11":"Locate delivery and risk transfer separately from title.",
 "3.15":"Identify the injured party and the interest to be protected.",
 "3.16":"Choose the remedy that addresses the loss without duplicating recovery.",
 "3.12":"Estimate the promised position, then adjust for avoidable loss, extra costs and savings.",
 "3.13":"Locate the goods, then check withholding, stoppage, resale and price remedies.",
 "3.14":"Separate rejection, revocation and keeping defective goods before measuring the claim.",
 "6.1":"Identify the primary debtor, the creditor and the backer’s precise promise.",
 "6.2":"Distinguish relief before payment from reimbursement, contribution and subrogation afterward.",
 "6.3":"Test value, rights in the collateral and an enforceable security arrangement.",
 "6.4":"Choose the proper perfection method for this asset.",
 "6.5":"Put filing and perfection on a timeline, then test special priorities.",
 "6.6":"Check lawful recovery, notice and sale before allocating proceeds.",
 "6.7":"Identify the bankruptcy chapter, the stay and transfers the trustee may challenge.",
 "6.8":"Separate secured value, priority claims, general unsecured claims and discharge.",
 "7.1":"Compare control, personal exposure and financing needs before choosing an entity.",
 "7.2":"Keep business form, management arrangements and tax classification separate.",
 "7.3":"Locate the filing date and who signed before formation.",
 "7.4":"An owner’s departure may permit continuation. Dissolution leads toward winding up.",
 "7.5":"Separate capital balances, profit allocations, cash distributions and debt.",
 "7.6":"Internal voting power and outward authority to bind a partnership can differ.",
 "7.7":"Separate owners’ votes, board decisions, officer authority and exceptions to limited liability."
};

function examMap(b){
  const [title,story]=reviews[b.exam];
  const regs=Object.keys(b.sections);
  const tabbar=gradedBlocks.map(other=>link("#map/"+other.scope,other.label,other===b?"primary":"ghost")).join("");
  page("Quiz "+b.exam+" &amp; Exam "+b.exam+" study map",`
    <div class="actions tabs">${tabbar}${btn("print","Print summary")}</div>
    <section class="definition story"><div class="eyebrow">${icon(b.icon)} ${b.title}</div><h2>${title}</h2><p>${story}</p></section>
    <div class="chain overview">${regs.map((reg,i)=>`<a href="#reg-${reg.replace(".","-")}" class="node"><small>REG ${reg}</small>${sectionReview[reg][0]}</a>`).join(icon("arrow"))}</div>
    ${regs.map((reg,i)=>{
      const [question,a,c,d,result]=sectionReview[reg];
      return `<section class="panel pad review" id="reg-${reg.replace(".","-")}">
        <div class="eyebrow">Step ${i+1} · REG ${reg}</div><h2>${question}</h2>
        <div class="chain">${[a,c,d].map(x=>`<strong class="node">${x}</strong>`).join(icon("arrow"))}</div>
        <p>${result}</p>
        <h3>What to remember</h3>
        ${inScope(reg).map(l=>link(keyLink(l),`<b>${l.number}</b><span><strong>${l.title}</strong><small>${takeaways[l.id]}</small></span>${icon("next",16)}`,"recall")).join("")}
        ${link("#quiz/"+reg,"Practice REG "+reg+icon("arrow",16),"inline back")}</section>`;
    }).join("")}
    <div class="actions">${link("#exam/"+b.scope,"Take a 20-question mock exam"+icon("arrow"),"primary")}${link("#course/"+b.scope,"View assigned lessons","ghost")}</div>
    <p class="muted">Practice here is ungraded. Complete Quiz ${b.exam} and Exam ${b.exam} in Canvas. ${link("#guide","How to pass","inline back")}</p>`);
}
function studyNavigation(l){
  return `<div class="study-nav">
    ${external(uw,icon("book",16)+"UWorld · "+(pageRefs[l.id].includes(" – ")?"pp. ":"p. ")+pageRefs[l.id],"inline back")}
    ${link("#map/"+l.scope,icon("grid",16)+"Exam "+l.exam+" study map","inline back")}</div>
    <div class="study-nav jumps">${[["explanation","Read the lesson"],["tree","Decision diagram"],["rules","Rules & examples"],["case","Worked case"],["recap","Recap"],["session","Practice"]].map(([to,name])=>`<a href="#${to}">${name}</a>`).join("")}</div>`;
}
function decisionTree(l){
  return `<figure class="decision" id="tree"><figcaption>${l.deep.decision}</figcaption>
    <div class="fork">${l.deep.branches.map(([test,outcome])=>`<div class="branch"><div><strong>${test}</strong><span>${outcome}</span></div></div>`).join("")}</div></figure>`;
}
function comparison(l){
  return `<section id="rules"><h2>Rules &amp; examples</h2>
    <table class="concept-table panel"><thead><tr><th>Concept</th><th>How to apply it</th></tr></thead>
    <tbody>${l.deep.concepts.map(({term,rule,scenario})=>`<tr><th scope="row">${term}</th><td>${rule}
    <details><summary>See example ${icon("down",16)}</summary><p>${scenario} <b>${term}</b></p></details></td></tr>`).join("")}</tbody></table></section>`;
}
function recap(l){
  return `<section id="recap"><h2>Check your understanding</h2>
  <p class="muted">Decide whether each statement is true or false, then open it to check your reasoning.</p>
  ${shuffle(l.deep.checks).map(({claim,correct,why})=>`<details class="panel trap"><summary>${claim}${icon("down")}</summary><p><b>${correct?"True.":"False."}</b> ${why}</p></details>`).join("")}
  <div class="definition takeaway"><div class="eyebrow">Remember this</div><p>${takeaways[l.id]}</p>
    ${link("#map/"+l.scope,"See how this fits into Exam "+l.exam+icon("arrow",16),"inline back")}</div></section>`;
}
function spokenLesson(l){
  const deep=l.deep;
  return [l.title,...storyWords(l),l.term,l.definition,...(deep?[deep.decision,...deep.branches.map(([a,b])=>a+". "+b)]:[]),
    ...l.steps.flat(),...(deep?deep.concepts.flatMap(c=>[c.term,c.rule,"Example. "+c.scenario,c.term]):[]),
    "Worked example",l.example,l.solution,...(deep?[takeaways[l.id]]:[])];
}
function glossaryTerms(scope){
  return inScope(scope).flatMap(l=>[{l,id:l.id,term:l.term,definition:l.definition},
    ...(l.deep?.concepts||[]).filter(c=>c.term.toLowerCase()!==l.term.toLowerCase()).map(c=>({l,id:l.id+"/"+c.term,term:c.term,definition:c.rule}))]);
}
