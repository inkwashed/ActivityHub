/* Local PNG generation. Native image/links only; no modal, sharing API or upload. */
(function(){
 var api,render,button,panel,preview,open,download,status,active=null,pngURL=null,revision=0,last='';
 var urls=window.URL||window.webkitURL;
 function say(en,ja){return document.documentElement.lang==='ja'?ja:en;}
 function signature(state){return JSON.stringify({items:state.items,background:state.background});}
 function revoke(url){if(url&&urls&&urls.revokeObjectURL)urls.revokeObjectURL(url);}
 function clear(){
  revision++;if(active){clearTimeout(active.timer);revoke(active.url);active.image.onload=active.image.onerror=null;active=null;}
  revoke(pngURL);pngURL=null;if(button)button.disabled=false;
  if(panel)panel.hidden=true;if(preview)preview.removeAttribute('src');if(open)open.removeAttribute('href');if(download)download.removeAttribute('href');
 }
 function pngBlob(data){var binary=window.atob(data.split(',')[1]),bytes=new Uint8Array(binary.length);for(var i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);return new window.Blob([bytes],{type:'image/png'});}
 function show(){
  clear();var token=revision,request;
  function fail(){if(token!==revision)return;clear();status.textContent=say('Could not create the image. Your creation is still here; please try again.','画像を作成できませんでした。作品はそのままです。もう一度お試しください。');}
  try{
   // Capture now, before asynchronous decoding. The renderer never changes state.
   var svg=render(JSON.parse(JSON.stringify(api.state))),image=new window.Image();request={image:image,url:null,timer:null};active=request;
   button.disabled=true;status.textContent=say('Preparing your image…','画像を作成しています…');
   image.onload=function(){
    if(token!==revision)return;
    try{
     clearTimeout(request.timer);revoke(request.url);request.url=null;active=null;
     var canvas=document.createElement('canvas');canvas.width=900;canvas.height=900;var context=canvas.getContext('2d');if(!context)throw Error('canvas');
     context.drawImage(image,0,0,900,900);var png=canvas.toDataURL('image/png');if(png.indexOf('data:image/png')!==0)throw Error('png');
     var link=png;try{if(urls&&urls.createObjectURL&&window.Blob){pngURL=urls.createObjectURL(pngBlob(png));link=pngURL;}}catch(error){}
     preview.src=png;open.href=link;download.href=link;panel.hidden=false;button.disabled=false;
     status.textContent=say('Your image is ready. Touch and hold it to save.','画像ができました。長押しして保存してください。');
     if(panel.scrollIntoView)panel.scrollIntoView();
    }catch(error){fail();}
   };
   image.onerror=fail;
   request.timer=setTimeout(fail,15000);
   if(urls&&urls.createObjectURL&&window.Blob){request.url=urls.createObjectURL(new window.Blob([svg],{type:'image/svg+xml;charset=utf-8'}));image.src=request.url;}
   else image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  }catch(error){fail();}
 }
 window.BasicPaperImage={
  connect:function(controller,renderer){api=controller;render=renderer;button=document.getElementById('basic-show-image');panel=document.getElementById('basic-image-panel');preview=document.getElementById('basic-image-preview');open=document.getElementById('basic-open-image');download=document.getElementById('basic-download-image');status=document.getElementById('basic-status');last=signature(api.state);button.onclick=show;document.getElementById('basic-hide-image').onclick=clear;window.addEventListener('pagehide',clear);},
  changed:function(state){if(!api)return;var next=signature(state);if(next!==last){last=next;clear();}}
 };
})();
