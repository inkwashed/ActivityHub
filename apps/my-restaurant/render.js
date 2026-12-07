/* Menu and receipt artwork for screen and PNG, without foreignObject or remote assets. */
(function(){
 var M=window.RestaurantModel,C=window.RestaurantCatalog;
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
 var menuFonts={
  modern:'Trebuchet MS,Arial,sans-serif',
  fredoka:'Fredoka,Trebuchet MS,Arial,sans-serif',
  serif:'Georgia,serif',
  handwritten:'Caveat,Trebuchet MS,Arial,sans-serif'
 };
 var measure,fontFamily=menuFonts.modern;
 function loadFont(key){
  if(key!=='fredoka'&&key!=='handwritten')return null;
  var fonts=document.fonts;
  if(!fonts||!fonts.check||!fonts.load)return null;
  var regular='400 28px '+menuFonts[key];
  return fonts.check(regular)?null:fonts.load(regular);
 }
 function textWidth(value,size){
  if(!measure&&typeof document!=='undefined'){try{measure=document.createElement('canvas').getContext('2d');}catch(e){}}
  if(measure){measure.font=size+'px '+fontFamily;return measure.measureText(value).width;}
  return value.split('').reduce(function(sum,c){return sum+(/[MW@#%]/.test(c)?1.1:/[A-Z]/.test(c)?.8:/[ il.,']/.test(c)?.4:.75)*size;},0);
 }
 function lines(text,width,size){
  function fits(value){return textWidth(value,size)<=width;}
  var out=[],line='';String(text).split(/\s+/).forEach(function(word){
   if(!fits(word)){if(line){out.push(line);line='';}var chunk='';for(var i=0;i<word.length;i++){if(chunk&&!fits(chunk+word[i])){out.push(chunk);chunk='';}chunk+=word[i];}line=chunk;return;}
   var next=line?line+' '+word:word;if(line&&!fits(next)){out.push(line);line=word;}else line=next;
  });if(line)out.push(line);return out;
 }
 // Keep each paper's hue while using darker tones that read over the patterns.
 var paperPalettes={
  red:{heading:'#78282b',text:'#551d20'},
  orange:{heading:'#784017',text:'#4d2a17'},
  yellow:{heading:'#6e520e',text:'#443507'},
  green:{heading:'#2d5036',text:'#203c28'},
  brown:{heading:'#583522',text:'#382315'},
  blue:{heading:'#284a66',text:'#1d354b'},
  purple:{heading:'#514069',text:'#382c49'},
  pink:{heading:'#753d57',text:'#512d3d'},
  black:{heading:'#353e3c',text:'#212927'},
  white:{heading:'#625442',text:'#3c3127'}
 };
 function paperPalette(key){return PaperDesign.valid(paperPalettes,key)?paperPalettes[key]:paperPalettes.white;}
 function sectionColor(paper,heading){
  var channels=heading.slice(1).match(/../g);
  return '#'+paper.slice(1).match(/../g).map(function(channel,i){
   var mixed=Math.round(parseInt(channel,16)*.85+parseInt(channels[i],16)*.15);
   return ('0'+mixed.toString(16)).slice(-2);
  }).join('');
 }
 var embellishments={
  stars:'M0 -15L4 -5L15 -5L6 2L10 14L0 7L-10 14L-6 2L-15 -5L-4 -5Z',
  hearts:'M0 13C-4 10-15 3-15-5C-15-13-5-16 0-8C5-16 15-13 15-5C15 3 4 10 0 13Z'
 };
 function textWriter(parts,exportText){
  return function(value,x,top,size,color,anchor,strikeWidth){
   var strike=strikeWidth?{x:x,y:top-size*.3,width:strikeWidth,height:Math.max(1,size*.055)}:null;
   if(exportText){
    exportText.push({value:value,x:x,y:top,fill:color,font:size+'px '+fontFamily,anchor:anchor,strike:strike});
    return;
   }
   parts.push('<text x="'+x+'" y="'+top+'" font-family="'+fontFamily+'" font-size="'+size+'" fill="'+color+'" font-weight="normal"'+
    (anchor?' text-anchor="'+anchor+'"':'')+'>'+esc(value)+'</text>');
   if(strike)parts.push('<rect x="'+strike.x+'" y="'+strike.y+'" width="'+strike.width+'" height="'+strike.height+'" fill="'+color+'"/>');
  };
 }
 function svg(state,exportText){
  var design=state.design||M.empty().design,palette=paperPalette(design.paper);
  var ink=palette.text,accent=palette.heading,parts=[],sections=[];
  var paper=PaperDesign.valid(PaperDesign.colors,design.paper)?PaperDesign.colors[design.paper]:PaperDesign.colors.white;
  var panelColor=sectionColor(paper,accent);
  // Caveat has a smaller apparent size than the other menu faces.
  var scale=design.font==='handwritten'?1.15:1;
  var titleSize=Math.round(46*scale),itemSize=Math.round(28*scale);
  var setSize=Math.round(30*scale),memberSize=Math.round(25*scale);
  var hasFrame=design.border!=='none',y=(hasFrame?80:54)+titleSize-46;
  var margin=44,gutter=40,columnWidth=(900-margin*2-gutter)/2,rightColumn=margin+columnWidth+gutter;
  var sectionPadding=14,sectionGap=16,titleBaseline=itemSize+8,imageSize=60;
  fontFamily=menuFonts[design.font]||menuFonts.modern;
  var text=textWriter(parts,exportText);
  function sectionBackground(left,top,width,bottom){
   sections.push('<rect x="'+left+'" y="'+top+'" width="'+width+'" height="'+(bottom-top)+'" rx="18" fill="'+panelColor+'" fill-opacity=".58"/>');
  }
  function dishImage(item,x,top,size){
   parts.push('<image x="'+x+'" y="'+top+'" width="'+size+'" height="'+size+'" xlink:href="'+C.imageSource(item.source.key)+'"/>');
  }
  function categoryBottom(category,left,top){
   var items=state.items.filter(function(item){return C.find(item.source.key).category===category.id;});
   if(!items.length)return top;
   var contentLeft=left+sectionPadding,right=left+columnWidth-sectionPadding;
   var heading=top+titleBaseline,itemTop=heading+sectionPadding;
   text(category.label,contentLeft,heading,itemSize,accent);
   items.forEach(function(item){
    var nameLeft=contentLeft+imageSize+10,lineHeight=itemSize+6,price='¥'+item.price;
    var nameWidth=right-nameLeft-textWidth(price,itemSize)-14;
    var nameLines=lines(item.name,nameWidth,itemSize);
    var height=Math.max(imageSize,nameLines.length*lineHeight);
    var firstBaseline=itemTop+(height-(nameLines.length-1)*lineHeight)/2+10;
    dishImage(item,contentLeft,itemTop+(height-imageSize)/2,imageSize);
    nameLines.forEach(function(line,i){text(line,nameLeft,firstBaseline+i*lineHeight,itemSize,ink);});
    text(price,right,firstBaseline,itemSize,ink,'end');
    itemTop+=height+sectionPadding;
   });
   sectionBackground(left,top,columnWidth,itemTop);
   return itemTop;
  }
  function setDishesBottom(set,left,right,top){
   var size=40,gap=8,lineHeight=memberSize+5,x=left,rowHeight=0;
   M.members(state,set).forEach(function(item){
    var nameLines=lines(item.name,right-left-size-gap,memberSize);
    var widths=nameLines.map(function(line){return textWidth(line,memberSize);});
    var width=size+gap+Math.max.apply(null,widths);
    if(x+width>right&&rowHeight){
     top+=rowHeight+6;
     x=left;
     rowHeight=0;
    }
    var height=Math.max(size,nameLines.length*lineHeight);
    dishImage(item,x,top+(height-size)/2,size);
    var firstBaseline=top+(height-(nameLines.length-1)*lineHeight)/2+Math.round(memberSize*.33);
    nameLines.forEach(function(line,i){text(line,x+size+gap,firstBaseline+i*lineHeight,memberSize,ink);});
    x+=width+22;
    rowHeight=Math.max(rowHeight,height);
   });
   return top+rowHeight;
  }
  lines(state.name,812,titleSize).forEach(function(line){
   text(line,450,y,titleSize,ink,'middle');
   y+=titleSize+9;
  });
  if(PaperDesign.valid(embellishments,design.decoration)){
   var path=embellishments[design.decoration],centerY=y-20;
   for(var i=-2;i<=2;i++){
    parts.push('<path transform="translate('+(450+i*28)+' '+centerY+') scale(.6)" d="'+path+'" fill="'+accent+'"/>');
   }
   y+=15;
  }
  if(state.items.length){
   // Keep categories in their assigned corners even when a section is empty.
   var singleItemHeight=titleBaseline+imageSize+2*sectionPadding;
   var upperBottom=Math.max(y+singleItemHeight,categoryBottom(C.categories[0],margin,y),categoryBottom(C.categories[1],rightColumn,y));
   var lowerTop=upperBottom+sectionGap;
   var lowerBottom=Math.max(categoryBottom(C.categories[2],margin,lowerTop),categoryBottom(C.categories[3],rightColumn,lowerTop));
   y=lowerBottom===lowerTop?lowerTop:lowerBottom+sectionGap;
  }
  if(state.sets.length){
   var setsTop=y,setsLeft=margin+sectionPadding,setsRight=900-setsLeft;
   text('Sets',setsLeft,y+titleBaseline,itemSize,accent);
   y+=titleBaseline+8;
   state.sets.forEach(function(set){
    var setPrice='¥'+set.price,total=M.setTotal(state,set.itemIds);
    var priceLeft=setsRight-textWidth(setPrice,setSize);
    var regularPrice='',regularWidth=0,arrowLeft=0;
    if(total!==set.price){
     regularPrice='¥'+total;
     regularWidth=textWidth(regularPrice,setSize);
     arrowLeft=priceLeft-textWidth('→',setSize)-10;
     priceLeft=arrowLeft-regularWidth-10;
    }
    var nameWidth=Math.min(640,priceLeft-setsLeft-18);
    lines(set.name,nameWidth,setSize).forEach(function(line,i){
     text(line,setsLeft,y+setSize,setSize,ink);
     if(i===0){
      if(regularPrice){
       text(regularPrice,priceLeft,y+setSize,setSize,accent,undefined,regularWidth);
       text('→',arrowLeft,y+setSize,setSize,accent);
      }
      text(setPrice,setsRight,y+setSize,setSize,ink,'end');
     }
     y+=setSize+6;
    });
    y=setDishesBottom(set,setsLeft,setsRight,y)+16;
   });
   sectionBackground(margin,setsTop,900-margin*2,y);
   y+=sectionGap;
  }
  if(!state.items.length){text('Your menu starts here.',44,y+36,30,ink);y+=90;}
  y+=32;text('Let’s EiGo! · My Restaurant',44,y,18,accent);y+=hasFrame?48:30;
  return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="900" height="'+y+'" viewBox="0 0 900 '+y+'" role="img" aria-labelledby="menu-art-title menu-art-description"><title id="menu-art-title">'+esc(state.name)+'</title><desc id="menu-art-description">'+esc(state.items.concat(state.sets).map(function(x){return x.name+', '+x.price+' yen'+(x.itemIds?', includes '+M.members(state,x).map(function(d){return d.name;}).join(', '):'');}).join('. '))+'</desc>'+
   PaperDesign.background({color:design.paper,pattern:design.pattern},'restaurant-menu',{left:0,top:0,width:900,height:y},9,16)+
   sections.join('')+'<g transform="scale(1.5)">'+PaperDesign.frame(design.border,600,y/1.5,accent)+'</g>'+parts.join('')+'</svg>';
 }
 function receiptSvg(receipt,exportText){
  var design=receipt.design,palette=paperPalette(design.paper),parts=[];
  fontFamily=menuFonts[design.font]||menuFonts.modern;
  var text=textWriter(parts,exportText),scale=design.font==='handwritten'?1.15:1;
  var titleSize=Math.round(38*scale),itemSize=Math.round(25*scale),totalSize=Math.round(33*scale);
  var width=600,left=52,right=width-left,y=74,lineHeight=itemSize+7;
  lines(receipt.name,right-left,titleSize).forEach(function(line){
   text(line,width/2,y,titleSize,palette.text,'middle');
   y+=titleSize+6;
  });
  text('Receipt',width/2,y-4,itemSize,palette.heading,'middle');
  function divider(){
   parts.push('<path d="M'+left+' '+y+'H'+right+'" stroke="'+palette.heading+'" stroke-opacity=".45"/>');
  }
  y+=15;
  divider();
  y+=itemSize+20;
  var nameLeft=left+textWidth('99 ×',itemSize)+14;
  receipt.rows.forEach(function(row){
   var price='¥'+row.subtotal;
   var limit=right-nameLeft-textWidth(price,itemSize)-18;
   text(row.quantity+' ×',left,y,itemSize,palette.text);
   text(price,right,y,itemSize,palette.text,'end');
   lines(row.name,limit,itemSize).forEach(function(line){
    text(line,nameLeft,y,itemSize,palette.text);
    y+=lineHeight;
   });
   y+=8;
  });
  if(!receipt.rows.length){
   text('No items in this order.',left,y,itemSize,palette.text);
   y+=lineHeight+8;
  }
  y-=13;
  divider();
  y+=totalSize+16;
  text('Total',left,y,totalSize,palette.heading);
  text('¥'+receipt.total,right,y,totalSize,palette.text,'end');
  var height=y+54;
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'">'+
   '<rect width="100%" height="100%" fill="#fffefa"/>'+
   '<g transform="scale(1.5)">'+PaperDesign.frame(design.border,width/1.5,height/1.5,palette.heading)+'</g>'+
   parts.join('')+'</svg>';
 }
 function canvas(state,done,fail,drawSvg){
  var snapshot=M.copy(state),image=new Image(),timedOut=false;
  var timer=setTimeout(function(){
   timedOut=true;
   image.onload=image.onerror=null;
   fail(Error('Image timeout'));
  },15000);
  function render(){
   if(timedOut)return;
   // SVG images cannot use the page's fonts. Draw the text over the rasterized artwork.
   var exportText=[],art=(drawSvg||svg)(snapshot,exportText);
   image.onload=function(){
    clearTimeout(timer);
    try{
     var c=document.createElement('canvas');
     c.width=image.naturalWidth||900;
     c.height=image.naturalHeight;
     if(c.height>16000)throw Error('Export too tall');
     var ctx=c.getContext('2d');
     if(!ctx)throw Error('Canvas unavailable');
     ctx.drawImage(image,0,0);
     ctx.textBaseline='alphabetic';
     exportText.forEach(function(row){
      ctx.font=row.font;
      ctx.fillStyle=row.fill;
      ctx.textAlign=row.anchor==='middle'?'center':row.anchor==='end'?'right':'left';
      ctx.fillText(row.value,row.x,row.y);
      if(row.strike)ctx.fillRect(row.strike.x,row.strike.y,row.strike.width,row.strike.height);
     });
     done(c);
    }catch(error){fail(error);}
   };
   image.onerror=function(){clearTimeout(timer);fail(Error('Image failed'));};
   image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art);
  }
  var ready=loadFont(snapshot.design&&snapshot.design.font);
  if(ready)ready.then(render,render);
  else render();
 }
 window.RestaurantRender={svg:svg,receiptSvg:receiptSvg,canvas:canvas,loadFont:loadFont,paperPalette:paperPalette};
})();
