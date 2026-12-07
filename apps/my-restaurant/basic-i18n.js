/* Reduced-mode bridge to the shared dictionaries; no modern language/runtime dependency. */
(function(){
 var dictionary={},language='en';
 var preferences=navigator.languages||[navigator.language||'en'];for(var i=0;i<preferences.length;i++){var candidate=String(preferences[i]).slice(0,2);if(candidate==='ja'||candidate==='en'){language=candidate;break;}}
 try{var saved=localStorage.getItem('letseigo.language');if(saved==='ja'||saved==='en')language=saved;}catch(e){}
 function t(s){return language==='ja'&&dictionary[s]?dictionary[s]:s;}
 function apply(){document.documentElement.lang=language;var nodes=document.querySelectorAll('[data-i18n]');for(var i=0;i<nodes.length;i++)nodes[i].textContent=t(nodes[i].getAttribute('data-i18n'));['aria-label','title','alt'].forEach(function(attr){var nodes=document.querySelectorAll('[data-i18n-'+attr+']');for(var i=0;i<nodes.length;i++)nodes[i].setAttribute(attr,t(nodes[i].getAttribute('data-i18n-'+attr)));});var buttons=document.querySelectorAll('[data-language]');for(var i=0;i<buttons.length;i++)buttons[i].setAttribute('aria-pressed',buttons[i].getAttribute('data-language')===language?'true':'false');}
 window.ActivityHubI18n={t:t,apply:apply,register:function(values){for(var key in values)if(Object.prototype.hasOwnProperty.call(values,key))dictionary[key]=values[key];},setLanguage:function(value,persist){if(value!=='en'&&value!=='ja')return;language=value;apply();if(persist!==false)try{localStorage.setItem('letseigo.language',language);}catch(e){}var event;try{event=new Event('activityhub:languagechange');}catch(e){event=document.createEvent('Event');event.initEvent('activityhub:languagechange',false,false);}document.dispatchEvent(event);}};
 document.addEventListener('DOMContentLoaded',function(){var buttons=document.querySelectorAll('[data-language]');for(var i=0;i<buttons.length;i++)buttons[i].onclick=function(){window.ActivityHubI18n.setLanguage(this.getAttribute('data-language'));};apply();});
})();
