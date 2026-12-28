// Turns the course's dense paragraphs into readable structure, without changing the wording.
const escapeHTML=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function splitSentences(text){
  const guarded=String(text||'').replace(/\b(e\.g|i\.e|vs|etc|Fig|Sec|Eq|No)\./g,'$1\u0001');
  return (guarded.match(/[^.!?]+(?:[.!?](?!\s+(?:[A-Z(“"\d−])|\s*$)[^.!?]*)*(?:[.!?]+|$)/g)||[guarded])
    .map(s=>s.replace(/\u0001/g,'.').trim()).filter(Boolean);
}
// Bit strings, equations and symbols are set in the mono face so they can be scanned.
function markMaths(text){
  return escapeHTML(text).replace(
    /(?<![\w&#;])((?:[01]{3,}(?:\.[01]+)?)|(?:[A-Za-z]{1,4}[₀-₉ᵢ₊⁺]*\s?=\s?[A-Za-z0-9′’'₀-₉ᵢ⁺()]+(?:\s?[+·⊕−×]\s?[A-Za-z0-9′’'₀-₉ᵢ()]+)+)|(?:\d+\s?[+−×÷]\s?\d+(?:\s?[+−×÷=]\s?[−]?\d+)+)|(?:2\^\([^)]*\)))(?![\w])/g,
    '<code>$1</code>');
}
function bulletList(text){
  const parts=splitSentences(text);
  return parts.length<2?'<p>'+markMaths(text)+'</p>':'<ul class="points">'+parts.map(s=>'<li>'+markMaths(s)+'</li>').join('')+'</ul>';
}
function stepList(text){
  return '<ol class="steps">'+splitSentences(text).map(s=>'<li>'+markMaths(s)+'</li>').join('')+'</ol>';
}
let speakingButton=null;
function stopSpeaking(){
  if('speechSynthesis' in window)speechSynthesis.cancel();
  if(speakingButton){speakingButton.textContent='Listen';speakingButton=null;}
}
// Read-aloud uses the browser's built-in voices, so nothing is sent anywhere.
function speakToggle(button,text){
  if(!('speechSynthesis' in window)){button.textContent='No voice available';return;}
  const same=speakingButton===button;
  stopSpeaking();
  if(same)return;
  const said=new SpeechSynthesisUtterance(text.replace(/⊕/g,' x or ').replace(/′|’(?=\s|$)/g,' not ').replace(/·/g,' and ').replace(/−/g,' minus ').replace(/→/g,' gives '));
  said.rate=Number(settings.voiceRate)||1;
  said.onend=said.onerror=()=>{if(speakingButton===button)stopSpeaking();};
  speakingButton=button;button.textContent='Stop';
  speechSynthesis.speak(said);
}
export {escapeHTML,splitSentences,markMaths,bulletList,stepList,speakToggle,stopSpeaking};
