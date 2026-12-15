// The library's IDs are stable bookmark and progress keys. The teaching order
// and displayed REG numbers come from the course assignment schedule instead.
const blocks = [
  {exam:1,title:"Licensing and legal duties",icon:"scales",sections:{
    "2.01":["1.1"],
    "4.01":["2.2","2.1","2.3","2.4","2.5","2.6"],
    "4.02":["2.7","2.8"]
  }},
  {exam:2,title:"Agency",icon:"people",sections:{
    "5.01":["5.1","5.2","5.3"],
    "5.02":["5.4","5.5","5.6","5.7","5.8","5.9"]
  }},
  {exam:3,title:"Contracts",icon:"paper",sections:{
    "6.01":["3.1","3.2","3.3","3.4","3.5","3.6","3.7"],
    "6.02":["3.8","3.9","3.10","3.11"],
    "6.03":["3.15","3.16","3.12","3.13","3.14"]
  }},
  {exam:4,title:"Debtor-creditor relationships and business structure",icon:"case",sections:{
    "7.01":["6.1","6.2","6.3","6.4","6.5","6.6","6.7","6.8"],
    "9.01":["7.1","7.2","7.3","7.4","7.5"],
    "9.02":["7.6","7.7"]
  }},
  {exam:0,title:"Federal laws and regulations",icon:"building",sections:{
    "8.01":lessons.filter(l=>l.unit===4).map(l=>l.id)
  }}
];
const listedTimes={"2.3":"35:41","3.2":"29:43","3.4":"14:26","6.1":"10:53"};
const scopeTitles=new Map([["all","All assigned lessons"]]);
for(const block of blocks){
  block.scope=block.exam?"exam"+block.exam:"extra";
  block.label=block.exam?"Exam "+block.exam:"Supplement";
  scopeTitles.set(block.scope,block.label+" · "+block.title);
  block.items=Object.entries(block.sections).flatMap(([reg,ids])=>{
    const items=ids.map((id,i)=>{
      const lesson=lessons.find(l=>l.id===id);
      if(!lesson||lesson.reg)throw Error("Missing or repeated lesson "+id);
      const listed=listedTimes[id]||lesson.time;
      const [min,sec]=listed.split(":").map(Number);
      return Object.assign(lesson,{reg,number:i+1,listed,scheduledSeconds:min*60+sec,
        scope:block.scope,exam:block.exam,sectionLabel:"REG "+reg+" · "+(i+1)});
    });
    if(block.exam)scopeTitles.set(reg,"REG "+reg+" · "+items[0].group);
    return items;
  });
}
const assigned=blocks.filter(b=>b.exam).flatMap(b=>b.items);
const extra=blocks.find(b=>!b.exam).items;
function inScope(scope="all"){
  if(scope==="all")return assigned;
  if(scope==="extra")return extra;
  return assigned.filter(l=>l.scope===scope||l.reg===scope);
}
const blockOf=l=>blocks.find(b=>b.scope===l.scope);
const missedFor=scope=>{
  const pool=new Set(inScope(scope).map(l=>l.id));
  return state.missed.filter(id=>pool.has(id.split("/")[0]));
};
