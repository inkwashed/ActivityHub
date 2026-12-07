/* Shape Builder paper patterns and POST frame geometry, shared with My Restaurant. */
var PaperDesign = (function(){
 var inks={red:'#d95453',orange:'#e99544',yellow:'#efc855',green:'#75a481',brown:'#996747',blue:'#6b9fc6',purple:'#a08aba',pink:'#e5a3b4',black:'#52605e',white:'#ffffff'};
 var colors={};
 Object.keys(inks).forEach(function(name){
  colors[name]='#'+inks[name].slice(1).match(/../g).map(function(pair){
   return ('0'+Math.round(parseInt(pair,16)*.3+255*.7).toString(16)).slice(-2);
  }).join('');
 });
 colors.white='#fffdf5';
 var patterns={none:'Plain',dots:'Polka dots',stripes:'Stripes',zigzag:'Zigzag',hearts:'Hearts',stars:'Stars'};
 var motifs={dots:'<circle cx="2" cy="2" r=".6"/><circle cx="6" cy="6" r=".6"/>',stripes:'<path d="m-2 2 4-4M0 8 8 0m-2 10 4-4" fill="none" stroke="currentColor" stroke-width="1.2"/>',zigzag:'<path d="m-2 2 2 2 2-2 2 2 2-2 2 2 2-2m-12 4 2 2 2-2 2 2 2-2 2 2 2-2" fill="none" stroke="currentColor" stroke-width=".5"/>',hearts:'<path d="M4 6C-1 3 2 0 4 2 6 0 9 3 4 6Z"/>',stars:'<path d="m4 1 .9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2L1 3.1l2.1-.3Z"/>'};

 function valid(choices,key){return Object.prototype.hasOwnProperty.call(choices,key);}
 function background(value,prefix,box,scale,radius){
  var color=valid(colors,value.color)?value.color:'white';
  var pattern=valid(patterns,value.pattern)?value.pattern:'none';
  var id=prefix+'-pattern',tile=8*(scale||1);
  var rect='x="'+box.left+'" y="'+box.top+'" width="'+box.width+'" height="'+box.height+'"';
  if(radius)rect+=' rx="'+radius+'"';
  var base='<rect '+rect+' fill="'+colors[color]+'"/>';
  if(pattern==='none')return base;
  var ink=color==='white'?'#aaa79f':inks[color];
  return base+'<defs><pattern id="'+id+'" width="'+tile+'" height="'+tile+'" patternUnits="userSpaceOnUse"'+
    (scale&&scale!==1?' viewBox="0 0 8 8"':'')+'><g fill="'+ink+'" color="'+ink+'" opacity=".28">'+motifs[pattern]+
    '</g></pattern></defs><rect '+rect+' fill="url(#'+id+')"/>';
 }
 var frames={classic:'Classic',dotted:'Dotted',dashed:'Dashed',thick:'Thick',wavy:'Wavy',none:'No frame'};
 function wavePath(w,h){
  var inset=18,radius=0,amplitude=3,loop=16;
  var edges=[
   [inset+radius,inset,w-inset-radius,inset,w-inset,inset,w-inset,inset+radius],
   [w-inset,inset+radius,w-inset,h-inset-radius,w-inset,h-inset,w-inset-radius,h-inset],
   [w-inset-radius,h-inset,inset+radius,h-inset,inset,h-inset,inset,h-inset-radius],
   [inset,h-inset-radius,inset,inset+radius,inset,inset,inset+radius,inset]
  ];
  var path='M '+(inset+radius)+' '+inset;
  edges.forEach(function(edge){
   var x1=edge[0],y1=edge[1],x2=edge[2],y2=edge[3],cx=edge[4],cy=edge[5],nextX=edge[6],nextY=edge[7];
   var length=Math.sqrt((x2-x1)*(x2-x1)+(y2-y1)*(y2-y1)),ux=(x2-x1)/length,uy=(y2-y1)/length;
   // A continuous cosine wave has no flat spots between crests and troughs.
   // Whole cycles give both ends the same height and a level corner tangent.
   var cycles=Math.max(2,Math.round(length/28)),segments=cycles*4;
   var frequency=cycles*2*Math.PI/length,step=length/segments;
   function point(distance,offset){return (x1+ux*distance-uy*offset)+' '+(y1+uy*distance+ux*offset);}
   function offset(x){return amplitude*(Math.cos(frequency*x)-1);}
   function slope(x){return -amplitude*frequency*Math.sin(frequency*x);}
   for(var i=0;i<segments;i++){
    var start=i*step,end=(i+1)*step;
    path+=' C '+point(start+step/3,offset(start)+slope(start)*step/3)+' '+point(end-step/3,offset(end)-slope(end)*step/3)+' '+point(end,offset(end));
   }
   // Continue past the corner into a small outward loop, then cross back
   // through the same point, tangent to the next edge (like a ribbon flourish).
   path+=' C '+(cx+ux*loop)+' '+(cy+uy*loop)+' '+(cx+uy*loop)+' '+(cy-ux*loop)+' '+nextX+' '+nextY;
  });
  return path+' Z';
 }

 function frame(style,width,height,stroke){
  if(!valid(frames,style)||style==='none')return '';
  if(style==='wavy')return '<path d="'+wavePath(width,height)+'" fill="none" stroke="'+stroke+'" stroke-width="2"/>';
  var radius=style==='dotted'?7:0;
  var weight=style==='thick'?6:style==='dotted'?3.5:2;
  var dash=style==='dashed'?'stroke-dasharray="9 7"':style==='dotted'?'stroke-dasharray="0 10" stroke-linecap="round"':'';
  var markup='<rect x="16" y="16" width="'+(width-32)+'" height="'+(height-32)+'" rx="'+radius+'" fill="none" stroke="'+stroke+'" stroke-width="'+weight+'" '+dash+'/>';
  if(style==='classic')markup+='<rect x="21" y="21" width="'+(width-42)+'" height="'+(height-42)+'" fill="none" stroke="'+stroke+'" stroke-width="1"/>';
  return markup;
 }
 return {colors:colors,patterns:patterns,frames:frames,background:background,frame:frame,valid:valid};
})();
