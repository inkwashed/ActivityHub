/* Native section anchors, expanded details and a clean full-mode retry. */
(function(){
 function reveal(fragment){
  if(!fragment||fragment.charAt(0)!=='#')return;
  var id;try{id=decodeURIComponent(fragment.slice(1));}catch(error){return;}
  var target=document.getElementById(id);if(!target)return;
  var ancestor=target,expanded=false;
  var extra=target.getAttribute('data-basic-expand'),panel=extra&&document.getElementById(extra);
  if(panel&&!panel.open){panel.open=true;expanded=true;}
  while(ancestor&&ancestor!==document){if(ancestor.tagName==='DETAILS'&&!ancestor.open){ancestor.open=true;expanded=true;}ancestor=ancestor.parentNode;}
  // Native navigation owns ordinary scrolling; expanded ancestors need a retry.
  if(expanded&&target.scrollIntoView)target.scrollIntoView();
 }
 Array.prototype.forEach.call(document.querySelectorAll('.basic-tabs a'),function(link){link.addEventListener('click',function(){reveal(link.hash);});});
 window.addEventListener('hashchange',function(){reveal(location.hash);});
 Array.prototype.forEach.call(document.querySelectorAll('[data-basic-full]'),function(link){
  var href=link.getAttribute('href'),parts=href.split('#'),query=parts[0].split('?');
  if(query.length<2)return;
  var keep=query[1].split('&').filter(function(part){return part.split('=')[0]!=='basic';});
  link.setAttribute('href',query[0]+(keep.length?'?'+keep.join('&'):'')+(parts.length>1?'#'+parts.slice(1).join('#'):''));
 });
 reveal(location.hash);
})();
