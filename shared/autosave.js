/* Local-only, versioned app snapshots. Adapters own validation and rendering. */
(() => {
 const sessions=[];
 const read=(key,version)=>{try{const data=JSON.parse(localStorage.getItem(key));return data?.version===version?data.value:null}catch{return null}};
 const write=(key,version,value)=>{if(window.ActivityWorkFiles?.isRestoring?.())return false;try{localStorage.setItem(key,JSON.stringify({version,value}));return true}catch{return false}};
 function connect(id,{version=1,capture,restore,canSave=()=>true,onRestoreError=()=>{},onSave=()=>{}}){
  const key=`letseigo.app.${id}`,saved=read(key,version);
  let restoreFailed=false;
  if(saved!==null){try{restore(saved)}catch(error){
   restoreFailed=true;console.error('[ActivityAutosave] Restore failed; existing saved creation is protected from overwriting.',error);onRestoreError();
  }}
  let timer;
  const flush=()=>{clearTimeout(timer);try{if(!window.AppStartup?.isFallingBack?.()&&!window.ActivityWorkFiles?.isRestoring?.()&&!restoreFailed&&canSave()){const value=capture();if(write(key,version,value))onSave(value);}}catch{}};
  const schedule=()=>{clearTimeout(timer);timer=setTimeout(flush,200)};
  sessions.push(flush);
  for(const event of ['click','input','change','pointerup','pointercancel','keyup'])document.addEventListener(event,schedule);
  return {flush};
 }
 window.ActivityAutosave={connect,read,write,flush:()=>sessions.forEach(flush=>flush())};
 window.addEventListener('pagehide',()=>sessions.forEach(flush=>flush()));
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')sessions.forEach(flush=>flush())});
})();
