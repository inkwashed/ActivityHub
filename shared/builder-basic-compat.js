/* Only helpers needed to load maintained catalogues in reduced activities. */
(function(){
 if(!Object.hasOwn)Object.hasOwn=function(object,key){return Object.prototype.hasOwnProperty.call(object,key);};
 if(!Object.fromEntries)Object.fromEntries=function(entries){var result={};entries.forEach(function(entry){Object.defineProperty(result,entry[0],{value:entry[1],enumerable:true,writable:true,configurable:true});});return result;};
 if(!String.prototype.replaceAll)Object.defineProperty(String.prototype,'replaceAll',{configurable:true,writable:true,value:function(search,replacement){if(typeof search!=='string')throw new TypeError('Basic catalogue expects a string');return String(this).split(search).join(replacement);}});
})();
