(() => {
"use strict";
const plus="+", minus="−";
const levels=[10,20,99];
function problems(grade,mode){
  const max=levels[grade], all=[];
  for(let a=0;a<=max;a++) for(let b=0;b<=max;b++){
    if(mode!=="sub" && a+b<=max && (grade<2 || (a>=10&&b>=2))) all.push({a,b,sign:plus,n:a+b});
    if(mode!=="add" && a>=b && (grade<2 || (a>=10&&b>=2))) all.push({a,b,sign:minus,n:a-b});
  }
  return all;
}
function shuffle(all,rng=Math.random){
  const a=all.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
function plan(p,grade){
  const {a,b,sign,n}=p, add=sign===plus, ones=a%10;
  if(grade===0) return {kind:"dots",step:[],hints:[
    add?"Count the gold dots first, then count on with the blue dots.":"Start by counting all the dots, including the crossed out ones.",
    add?"Gold is "+a+" and blue is "+b+". How many dots are there altogether?":"The crossed out dots are the "+b+" you take away. How many are left?",
    add?"There are "+n+" dots altogether.":"There are "+n+" dots left."]};
  if(grade===2 && b>=10){const at=Math.floor(a/10),bt=Math.floor(b/10),bo=b%10; const regroup=add?ones+bo>=10:ones<bo, available=!add&&regroup?ones+10:ones, onesResult=add?ones+bo:available-bo, tensResult=add?at+bt+(regroup?1:0):at-bt-(regroup?1:0);return {kind:"place",step:[],hints:[
    a+" has "+at+" tens and "+ones+" ones. "+b+" has "+bt+" tens and "+bo+" ones. Start with the ones.",
    add ? (regroup ? ones+" + "+bo+" makes "+onesResult+" ones. Trade 10 ones for 1 ten." : "Add the ones: "+ones+" + "+bo+" = "+onesResult+". Then add the tens.") : (regroup ? "Trade 1 ten for 10 ones. Now you have "+available+" ones. Take away "+bo+" ones, then subtract the tens." : "Take away "+bo+" from "+ones+" ones. Then subtract the tens."),
    tensResult+" tens and "+(onesResult%10)+" ones make "+n+". So "+a+" "+sign+" "+b+" = "+n+"."]};}
  const across=add ? (ones>0 && b>10-ones) : (ones>0 && b>ones);
  const first=across ? (add?10-ones:ones) : (b>=10?Math.floor(b/10)*10:b);
  const rest=b-first, mid=add?a+first:a-first, verb=add?"add":"take away";
  if(rest>0){
    return {kind:"line",step:[a,mid,n],hints:[
      across ? "Start at "+a+". First, "+verb+" "+first+" to land on "+mid+"." : "Start at "+a+". "+(add?"Add ":"Take away ")+first+" first. That gets you to "+mid+".",
      first+" and "+rest+" make "+b+". Now "+verb+" the remaining "+rest+" from "+mid+". Where do you land?",
      "You land on "+n+". So "+a+" "+sign+" "+b+" = "+n+"."]};
  }
  return {kind:"line",step:[a,n],hints:[
    "Start at "+a+". "+(add?"Move right to add.":"Move left to subtract."),
    "Move "+b+" "+(b===1?"step":"steps")+" "+(add?"right":"left")+". Where do you land?",
    "You land on "+n+". So "+a+" "+sign+" "+b+" = "+n+"."]};
}
const api={problems,shuffle,plan};
if(typeof module==="object") module.exports=api;
else window.ReidMath=api;
})();
