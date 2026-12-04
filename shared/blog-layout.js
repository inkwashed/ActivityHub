/* Grid placement model shared by Design and exported snapshots. */
(() => {
 const portraitWidth=816,landscapeWidth=1200,gap=12,rowHeight=120,legacyColumns=3;
 const integer=(value,fallback,min,max)=>Number.isInteger(value)?Math.max(min,Math.min(max,value)):fallback;
 const maxExtraColumns=7,maxAddedRows=40;
 const gridSize=value=>({
  extraColumns:integer(value?.extraColumns,0,0,maxExtraColumns),
  minRows:integer(value?.minRows,0,0,maxAddedRows)
 });
 const keyOf=image=>'photo:'+image.uid;
 const isInk=key=>/^ink:\d+$/.test(key);
 const isText=key=>key==='text'||/^text:\d+$/.test(key);
 const textIndex=key=>key==='text'?0:Number(key.slice(5));
 function sections(text=''){const parts=String(text).split(/\r\n?|\n/).map(part=>part.trim()).filter(Boolean);return parts.length?parts:[''];}
 function defaults(images,text='',ink=null,columns=legacyColumns,landscape=false){
  const span=landscape?2:columns/legacyColumns;
  const photos=images.map((image,i)=>({key:keyOf(image),col:landscape?0:i%3*span,row:landscape?i*2:Math.floor(i/3)*2,w:span,h:2}));
  const firstTextRow=landscape?0:Math.ceil(images.length/3)*2;
  const textColumn=landscape&&images.length?span:0;
  const writing=ink||sections(text);
  return [...photos,...writing.map((_,i)=>({key:ink?`ink:${i}`:i?`text:${i}`:'text',col:textColumn,row:firstTextRow+i,w:columns-textColumn,h:1}))];
 }
 function normalize(raw,images,text='',ink=null,baseColumns=legacyColumns,columns=baseColumns,landscape=false){
  if(!Array.isArray(raw))return null;
  const initial=defaults(images,text,ink,baseColumns,landscape),allowed=new Set(initial.map(b=>b.key)),seen=new Set();
  const blocks=raw.filter(block=>block&&allowed.has(block.key)&&!seen.has(block.key)&&seen.add(block.key)).map(block=>{
   const w=integer(block.w,1,1,columns);return {key:block.key,col:integer(block.col,0,0,columns-w),row:integer(block.row,0,0,1000),w,h:integer(block.h,2,1,baseColumns),cropX:integer(block.cropX,50,0,100),cropY:integer(block.cropY,50,0,100)};
  });
  return [...blocks,...initial.filter(block=>!seen.has(block.key))];
 }
 function wrap(text,maxWidth,measure){
  const result=[];
  for(const paragraph of text.replace(/\r\n?/g,'\n').replace(/\n{3,}/g,'\n\n').split('\n')){
   let line='';
   for(const word of paragraph.split(/(\s+)/u)){
    if(measure(line+word)<=maxWidth){line+=word;continue;}
    if(line.trim())result.push(line.trimEnd());line='';
    for(const ch of word.trimStart()){if(line&&measure(line+ch)>maxWidth){result.push(line);line='';}line+=ch;}
   }
   result.push(line.trimEnd());
  }
  return result;
 }
 const overlap=(a,b)=>a.col<b.col+b.w&&a.col+a.w>b.col&&a.row<b.row+b.rows&&a.row+a.rows>b.row;
 function plan(layout,images,text,measure,priority,ink=null,inkSheets=null,baseColumns=legacyColumns,landscape=false,size=null){
  const {extraColumns,minRows}=gridSize(landscape?size:null);
  const columns=baseColumns+extraColumns;
  const baseWidth=landscape?landscapeWidth:portraitWidth;
  const column=(baseWidth-(baseColumns-1)*gap)/baseColumns;
  const width=baseWidth+extraColumns*(column+gap);
  const cellHeight=landscape||columns!==legacyColumns?column:rowHeight;
  const blocks=normalize(layout,images,text,ink,baseColumns,columns,landscape)??defaults(images,text,ink,baseColumns,landscape),placed=[],parts=sections(text);
  const ordered=priority?[...blocks.filter(b=>b.key===priority),...blocks.filter(b=>b.key!==priority)]:blocks;
  for(const block of ordered){
   const pixelWidth=column*block.w+gap*(block.w-1);
   const textBlock=isText(block.key);
   const inset=landscape?10:12;
   let fontSize=landscape?44:26;
   let lineHeight=landscape?55:38;
   let lines=[];
   if(textBlock){
    const text=parts[textIndex(block.key)];
    lines=wrap(text,pixelWidth-2*inset,value=>measure(value)*fontSize/26);
    while(landscape&&fontSize>26&&lines.length*lineHeight+2*inset>cellHeight){
     fontSize-=2;
     lineHeight=Math.ceil(fontSize*1.25);
     lines=wrap(text,pixelWidth-2*inset,value=>measure(value)*fontSize/26);
    }
   }
   const rows=isInk(block.key)?1:textBlock?Math.max(1,Math.ceil((lines.length*lineHeight+2*inset+gap)/(cellHeight+gap))):block.h;
   const textStyle=textBlock?{fontSize,lineHeight,inset,top:landscape?Math.max(inset,(cellHeight*rows+gap*(rows-1)-lines.length*lineHeight)/2):inset}:undefined;
   const item={...block,rows,lines,textStyle,...(isInk(block.key)?{ink:ink[Number(block.key.slice(4))],inkSheet:inkSheets?.[Number(block.key.slice(4))]}:{})};
   while(placed.some(other=>overlap(item,other)))item.row++;
   placed.push(item);
  }
  return {width,gap,columns,column,rowHeight:cellHeight,rows:Math.max(1,minRows,...placed.map(b=>b.row+b.rows)),blocks:placed.map(b=>({...b,x:b.col*(column+gap),y:b.row*(cellHeight+gap),width:column*b.w+gap*(b.w-1),height:cellHeight*b.rows+gap*(b.rows-1)}))};
 }
 // Swap across touching blocks using their rendered height (including wrapped text).
 // Empty space still allows an ordinary one-row nudge.
 function moveVertical(current,key,direction){
  const blocks=current.blocks.map(block=>({...block})),selected=blocks.find(b=>b.key===key);
  if(!selected||![-1,1].includes(direction))return positions(current);
  const trial={...selected,row:Math.max(0,selected.row+direction)};
  const neighbors=blocks.filter(b=>b!==selected&&overlap(trial,b));
  if(!neighbors.length)selected.row=trial.row;
  else if(direction<0){
   selected.row=Math.min(...neighbors.map(b=>b.row));
   for(const neighbor of neighbors)neighbor.row+=selected.rows;
  }else{
   const start=selected.row;
   selected.row=Math.max(...neighbors.map(b=>b.row+b.rows))-selected.rows;
   for(const neighbor of neighbors)neighbor.row=start;
  }
  // Place earlier rows first, so only actual remaining collisions move downward.
  blocks.sort((a,b)=>a.row-b.row);
  return positions({blocks});
 }
 function moveHorizontal(current,key,direction){
  const blocks=current.blocks.map(block=>({...block})),selected=blocks.find(b=>b.key===key);
  if(!selected||![-1,1].includes(direction))return positions(current);
  const trial={...selected,col:Math.max(0,Math.min(current.columns-selected.w,selected.col+direction))};
  const neighbors=blocks.filter(b=>b!==selected&&overlap(trial,b));
  if(!neighbors.length)selected.col=trial.col;
  else if(direction<0){
   selected.col=Math.min(...neighbors.map(b=>b.col));
   for(const neighbor of neighbors)neighbor.col+=selected.w;
  }else{
   const start=selected.col;
   selected.col=Math.max(...neighbors.map(b=>b.col+b.w))-selected.w;
   for(const neighbor of neighbors)neighbor.col=start;
  }
  return positions({blocks});
 }
 // A drop may displace one block only when both destinations are clear.
 function drop(current,key,col,row){
  const selected=current.blocks.find(block=>block.key===key);
  const fits=block=>block.col>=0&&block.col+block.w<=current.columns&&block.row>=0&&block.row<=1000;
  if(!selected||!Number.isInteger(col)||!Number.isInteger(row))return null;
  const target={...selected,col,row};
  if(!fits(target))return null;
  const otherBlocks=current.blocks.filter(block=>block!==selected);
  const hits=otherBlocks.filter(block=>overlap(block,target));
  if(hits.length>1)return null;
  const other=hits[0],swap=other&&{...other,col:selected.col,row:selected.row};
  if(swap&&(!fits(swap)||overlap(swap,target)||otherBlocks.some(block=>block!==other&&overlap(block,swap))))return null;
  return positions({blocks:current.blocks.map(block=>block===selected?target:block===other?swap:block)});
 }
 // Insert the dragged block and shift overlaps along one grid axis.
 function shiftBlocks(current,key,col,row,maxRows,direction=1,axis='row'){
  const selected=current.blocks.find(block=>block.key===key);
  if(!selected||col<0||col+selected.w>current.columns||row<0||row+selected.rows>maxRows)return null;
  const extent=axis==='col'?'w':'rows';
  const placed=[{...selected,col,row}];
  const others=current.blocks.filter(block=>block!==selected).sort((a,b)=>direction*(a[axis]-b[axis]));
  for(const block of others){
   const shifted={...block};
   let hits=placed.filter(item=>overlap(item,shifted));
   while(hits.length){
    shifted[axis]=direction>0?Math.max(...hits.map(item=>item[axis]+item[extent])):
     Math.min(...hits.map(item=>item[axis]-shifted[extent]));
    if(shifted.col<0||shifted.col+shifted.w>current.columns||shifted.row<0||shifted.row>1000||shifted.row+shifted.rows>maxRows)return null;
    hits=placed.filter(item=>overlap(item,shifted));
   }
   placed.push(shifted);
  }
  return positions({blocks:current.blocks.map(block=>placed.find(item=>item.key===block.key))});
 }
 function dropNear(current,key,other,maxRows,col=other?.col,row=other?.row){
  const selected=current.blocks.find(block=>block.key===key);
  if(!selected||other===selected)return null;
  const targetUnderPointer={...selected,col,row};
  const hits=current.blocks.filter(block=>block!==selected&&overlap(block,targetUnderPointer));
  if(hits.length>1){
   const coversStack=hits.some(block=>block.row!==hits[0].row)&&
    hits.every(block=>block.row>=row&&block.row+block.rows<=row+selected.rows);
   if(coversStack){
    const rightEdge=hits.every(block=>col>block.col&&col+selected.w>=block.col+block.w);
    const leftEdge=hits.every(block=>col<=block.col&&col+selected.w<block.col+block.w);
    if(rightEdge||leftEdge){
     const sideways=shiftBlocks(current,key,col,row,maxRows,rightEdge?-1:1,'col');
     if(sideways)return sideways;
    }
   }
   const bottomEdge=hits.every(block=>row>block.row&&row+selected.rows>=block.row+block.rows);
   const shifted=shiftBlocks(current,key,col,row,maxRows,bottomEdge?-1:1);
   if(bottomEdge)return shifted;
   if(shifted)return shifted;
   const upward=shiftBlocks(current,key,col,row,maxRows,-1);
   if(upward)return upward;
  }
  if(!other)return drop(current,key,col,row)||shiftBlocks(current,key,col,row,maxRows);
  const exact=drop(current,key,other.col,other.row);
  if(exact&&exact.every(item=>item.row+current.blocks.find(block=>block.key===item.key).rows<=maxRows))return exact;
  const remaining=current.blocks.filter(block=>block!==selected&&block!==other);
  const fits=block=>block.col>=0&&block.col+block.w<=current.columns&&block.row>=0&&
   block.row<=1000&&block.row+block.rows<=maxRows&&!remaining.some(item=>overlap(item,block));
  const target={...selected,col:other.col,row:other.row};
  const beside=(block,anchor)=>[
   {...block,row:anchor.row-block.rows,col:anchor.col},
   {...block,row:anchor.row+anchor.rows,col:anchor.col},
   {...block,col:anchor.col-block.w,row:anchor.row},
   {...block,col:anchor.col+anchor.w,row:anchor.row}
  ];
  const nearest=(a,b)=>Math.abs(a.col-selected.col)+Math.abs(a.row-selected.row)-Math.abs(b.col-selected.col)-Math.abs(b.row-selected.row);
  const adjacent=beside(selected,other).filter(block=>fits(block)&&(block.col!==selected.col||block.row!==selected.row)).sort(nearest)[0];
  if(adjacent)return drop(current,key,adjacent.col,adjacent.row);
  const shifted=shiftBlocks(current,key,other.col,other.row,maxRows);
  if(shifted)return shifted;
  if(!fits(target))return null;
  const pushed=beside(other,target).filter(fits).sort((a,b)=>
   Math.abs(a.col-other.col)+Math.abs(a.row-other.row)-Math.abs(b.col-other.col)-Math.abs(b.row-other.row))[0];
  return pushed?positions({blocks:current.blocks.map(block=>block===selected?target:block===other?pushed:block)}):null;
 }
 const positions=plan=>plan.blocks.map(({key,col,row,w,h,cropX=50,cropY=50})=>({key,col,row,w,h,cropX,cropY}));
 window.BlogLayout={width:portraitWidth,gap,rowHeight,gridSize,maxExtraColumns,maxAddedRows,keyOf,isInk,isText,textIndex,sections,defaults,normalize,wrap,plan,positions,overlap,moveVertical,moveHorizontal,drop,dropNear};
})();
