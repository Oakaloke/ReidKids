(() => {
"use strict";
const el=id=>document.getElementById(id), api=window.ReidMath;
const grade=el("grade"), mode=el("mode"), bank=el("bank"), question=el("question"), answer=el("answer"), equation=el("equation"), shownAnswer=el("shown-answer"), feedback=el("feedback"), help=el("help"), hint=el("hint"), visual=el("visual"), next=el("next"), check=el("check"), score=el("score"), lesson=el("lesson");
const examples=[
 [{a:3,b:2,sign:"+",n:5},{a:5,b:2,sign:"−",n:3}],
 [{a:8,b:5,sign:"+",n:13},{a:13,b:5,sign:"−",n:8}],
 [{a:28,b:17,sign:"+",n:45},{a:22,b:8,sign:"−",n:14}]
];
let deck=[], cursor=0, current, hintIndex=0, done=false, solved=0;
function draw(target,p,plan,depth){
  target.replaceChildren();
  if(plan.kind==="dots"){
    if(!p.a&&!p.b){target.textContent="No dots: start at zero.";return;}
    for(let i=0;i<(p.sign==="+"?p.a+p.b:p.a);i++){
      let dot=document.createElement("span");
      dot.className="dot"+(p.sign==="+"&&i>=p.a?" blue":p.sign==="−"&&i>=p.a-p.b?" crossed":"");
      target.append(dot);
    }
  }else if(plan.kind==="place"){
    for(const x of [p.a,p.b]){
      const chip=document.createElement("span");chip.className="tile";chip.textContent=x+" = "+Math.floor(x/10)+" tens + "+(x%10)+" ones";target.append(chip);
    }
  }else {
    const visible=plan.step.slice(0,depth>=3?plan.step.length:1+(plan.step.length===3&&depth>=1?1:0));
    if(depth<3)visible.push("?");
    if(p.sign==="−")visible.reverse();
    visible.forEach((x,i)=>{
      if(i){const arrow=document.createElement("span");arrow.textContent=p.sign==="+"?"→":"←";target.append(arrow);}
      const tile=document.createElement("span");tile.className="tile";tile.textContent=x;target.append(tile);
    });
  }
}
function tenFrames(p){
 const wrap=document.createElement("div");wrap.className="frames";
 const total=p.sign==="+"?p.n:p.a;
 for(let start=0;start<Math.max(1,total);start+=10){
  const grid=document.createElement("div");grid.className="ten-frame";
  for(let i=start;i<start+10;i++){
   const cell=document.createElement("span");
   cell.className="frame-cell"+(i>=total?"":p.sign==="−"&&i>=p.n?" taken":p.sign==="+"&&i>=p.a?" added":" filled");grid.append(cell);
  }
  wrap.append(grid);
 }
 const desc=p.sign==="+"?"Ten frames: "+p.a+" gold and "+p.b+" blue counters make "+p.n+".":"Ten frames: "+p.b+" of "+p.a+" counters are crossed out, leaving "+p.n+".";
 wrap.setAttribute("role","img");wrap.setAttribute("aria-label",desc);
 return wrap;
}
function showLesson(){
  const g=Number(grade.value), m=mode.value;
  const picks=m==="mix"?examples[g]:[examples[g][m==="sub"?1:0]];
  lesson.replaceChildren();
  for(const p of picks){
    const article=document.createElement("article"), h=document.createElement("h3"), v=document.createElement("div"), ol=document.createElement("ol");
    h.textContent=p.a+" "+p.sign+" "+p.b+" = "+p.n;
    v.className="visual";v.setAttribute("aria-hidden","true");
    const plan=api.plan(p,g);draw(v,p,plan,3);
    for(const t of plan.hints){const li=document.createElement("li");li.textContent=t;ol.append(li);}
    article.append(h,v,ol);if(g===1)article.append(tenFrames(p));lesson.append(article);
  }
}
function refill(){
  const all=api.problems(Number(grade.value),mode.value);
  deck=api.shuffle(all);cursor=0;
  if(current&&deck.length>1&&deck[0].a===current.a&&deck[0].b===current.b&&deck[0].sign===current.sign) [deck[0],deck[1]]=[deck[1],deck[0]];
  bank.textContent=all.length.toLocaleString()+" problems in this set. No repeats until you’ve seen them all.";
}
function showEquation(value="?",state=""){
  equation.textContent=current.a+" "+current.sign+" "+current.b+" =";
  shownAnswer.textContent=value;
  shownAnswer.className=state;
  question.setAttribute("aria-label",current.a+(current.sign==="+"?" plus ":" minus ")+current.b+(value==="?"?" equals what?":"; you answered "+value+"."));
}
function newQuestion(focus=false){
  if(cursor>=deck.length)refill();
  current=deck[cursor++];hintIndex=0;done=false;
  showEquation();
  answer.value="";answer.readOnly=false;check.disabled=false;
  feedback.textContent="";feedback.className="feedback";
  hint.textContent="";help.disabled=false;help.textContent="Help Me";visual.replaceChildren();
  if(Number(grade.value)===0)draw(visual,current,api.plan(current,0),0);
  if(focus) answer.focus();
}
function reset(){deck=[];cursor=0;solved=0;score.textContent="0 solved";showLesson();newQuestion();}
grade.addEventListener("change",reset);mode.addEventListener("change",reset);
next.addEventListener("click",()=>newQuestion(true));
help.addEventListener("click",()=>{
 const p=api.plan(current,Number(grade.value));
 hint.textContent=p.hints[hintIndex];hintIndex++;
 draw(visual,current,p,hintIndex);
 help.disabled=hintIndex>=p.hints.length;help.textContent=help.disabled?"All hints shown":"Next Hint";
});
el("practice").addEventListener("submit",event=>{
 event.preventDefault();if(done){newQuestion(true);return;}
 const value=answer.value.trim();
 if(!/^\d{1,3}$/.test(value)){showEquation();feedback.className="feedback retry";feedback.textContent="Enter a number first.";answer.focus();return;}
 if(Number(value)!==current.n){
   showEquation(value,"retry");feedback.textContent="Not quite. Try again!";feedback.className="feedback retry";answer.focus();answer.select();return;
 }
 showEquation(value,"correct");done=true;solved++;score.textContent=solved+" solved";feedback.textContent="You got it!";
 feedback.className="feedback correct";answer.readOnly=true;check.disabled=true;help.disabled=true;next.focus();
});
reset();
})();
