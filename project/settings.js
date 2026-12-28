// One place for every preference. Saved per browser; applied as data-attributes on <html>.
const SETTINGS_KEY='bw-settings';
const settingsDefaults={
  theme:'system', contrast:false, textSize:'normal', motion:'full',
  voiceRate:1, shortLessons:false, plainEnglish:false,
  labMode:'split', labSide:'right', labShare:50, labBrowserFallback:false,
  googleClientId:''
};
const settings=(()=>{
  let saved={};
  try{
    saved=JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}');
    const old=localStorage.getItem('bw-theme');
    if(!saved.theme&&old)saved.theme=old;
  }catch{}
  return {...settingsDefaults,...saved};
})();
function themeIsDark(){return settings.theme==='dark'||(settings.theme==='system'&&!matchMedia('(prefers-color-scheme: light)').matches);}
function applySettings(){
  const root=document.documentElement;
  root.dataset.theme=themeIsDark()?'dark':'light';
  root.dataset.contrast=settings.contrast?'high':'normal';
  root.dataset.text=settings.textSize;
  root.dataset.motion=settings.motion;
}
function saveSetting(key,value){
  settings[key]=value;
  try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings));}catch{}
  applySettings();
  document.dispatchEvent(new CustomEvent('bw-setting',{detail:{key,value}}));
}
function motionOff(){return settings.motion==='reduced'||matchMedia('(prefers-reduced-motion: reduce)').matches;}
applySettings();
export {settings,saveSetting,applySettings,themeIsDark,motionOff};
