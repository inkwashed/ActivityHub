/* Creation sharing is separate from the app-link QR and the Save image action. */
(() => {
 const $=id=>document.getElementById(id);
 const t=text=>window.ActivityHubI18n.t(text);
 const link=window.RestaurantMenuLink;

 function qrImage(url){
  const {modules}=ActivityQR.encode(url);
  const border=4,scale=8,canvas=document.createElement('canvas');
  canvas.width=canvas.height=(modules.length+2*border)*scale;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='#000';
  modules.forEach((row,y)=>row.forEach((dark,x)=>{
   if(dark)ctx.fillRect((x+border)*scale,(y+border)*scale,scale,scale);
  }));
  return canvas.toDataURL('image/png');
 }

 function connect({snapshot,received,key}){
  const opener=$('share-menu'),dialog=$('menu-share-dialog'),field=$('menu-share-url');
  const copy=$('menu-share-copy'),status=$('menu-share-status'),image=$('menu-share-qr');
  opener.onclick=()=>{
   const file=location.protocol==='file:';
   const base=file?'https://letseigo.com/apps/my-restaurant/':new URL('./',location.href).href;
   $('menu-share-local').hidden=!file&&!['localhost','127.0.0.1','[::1]'].includes(location.hostname);
   status.textContent='';
   field.value='';
   image.hidden=true;
   image.removeAttribute('src');
   try{field.value=base+link.encode(snapshot());}
   catch{status.textContent=t('Could not make a menu link.');}
   $('menu-share-link').hidden=!field.value;
   if(field.value){
    try{image.src=qrImage(field.value);image.hidden=false;}
    catch{status.textContent=t('QR unavailable. You can still copy the link.');}
   }
   dialog.showModal();
  };
  $('menu-share-close').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>opener.focus());
  field.onclick=()=>field.select();
  copy.onclick=async()=>{
   try{
    await navigator.clipboard.writeText(field.value);
    status.textContent=t('Link copied.');
   }catch{
    field.focus();
    field.select();
    status.textContent=t('Select and copy the link above.');
   }
  };

  $('received-menu-actions').hidden=!received;
  if(received){
   const saveDialog=$('received-menu-dialog'),saveOpener=$('received-menu-save');
   const feedback=$('received-menu-status');
   saveOpener.onclick=()=>{
    feedback.textContent='';
    saveDialog.showModal();
   };
   $('received-menu-cancel').onclick=()=>saveDialog.close();
   saveDialog.addEventListener('close',()=>saveOpener.focus());
   $('received-menu-confirm').onclick=()=>{
    if(!window.ActivityAutosave.write(key,1,snapshot())){
     feedback.textContent=t('Could not save a copy on this device.');
     return;
    }
    history.replaceState(null,'',location.pathname+location.search);
    location.reload();
   };
  }
  window.addEventListener('hashchange',()=>{
   if(received||location.hash.startsWith(link.prefix))location.reload();
  });
 }

 window.RestaurantMenuSharing={connect,read:()=>link.decode(location.hash)};
})();
