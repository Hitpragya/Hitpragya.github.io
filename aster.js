import {startVoiceDemo} from "./voice-demo.js";
const area=document.querySelector(".aster-site");
let timer,reset;
function stop(){
 clearTimeout(timer);
 reset?.();
 reset=null;
}
startVoiceDemo((step,finish,cancel)=>{
 reset=cancel;
 let index=0;
 function advance(){
  if(index===3){reset=null;finish();return}
  step(index++);
  timer=setTimeout(advance,1200);
 }
 advance();
},stop);
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
const field=area.querySelector("input");
field.oninput=()=>{
 const q=field.value.trim().toLowerCase();
 let count=0;
 for(const group of area.querySelectorAll("details")){
   const category=group.querySelector("summary").textContent.toLowerCase();
   let hits=0;
   for(const item of group.querySelectorAll("li")){
     item.hidden=!(category+" "+item.textContent.toLowerCase()).includes(q);
     if(!item.hidden)hits++;
   }
   group.hidden=!hits;
   group.open=!!q&&hits>0;
   count+=hits;
 }
 area.querySelector("#finder output").textContent=count?count+" examples":"No matches. Try voice or study.";
};
field.oninput();
const video=area.querySelector("video");
video.src="/assets/aster-finder.mp4";
