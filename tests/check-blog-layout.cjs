const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync('shared/blog-layout.js','utf8'),c);const L=c.window.BlogLayout,images=[{uid:'a'},{uid:'b'},{uid:'c'}],measure=s=>s.length*14;
function valid(p){for(const b of p.blocks){assert.ok(b.col>=0&&b.col+b.w<=3);for(const other of p.blocks)if(b!==other)assert.ok(!L.overlap(b,other));}}
let p=L.plan(null,images,'A short post.',measure);valid(p);assert.equal(p.blocks.find(b=>b.key==='text').w,3);assert.equal(p.blocks.find(b=>b.key==='text').row,2);
let custom=L.positions(p);custom.find(b=>b.key==='text').row=0;p=L.plan(custom,images,'A short post.',measure,'text');valid(p);assert.equal(p.blocks[0].key,'text');assert.equal(p.blocks[0].row,0);
custom=[{key:'text',col:0,row:0,w:2,h:1},{key:'photo:a',col:2,row:0,w:1,h:3}];p=L.plan(custom,images,'A long sentence. '.repeat(100),measure);valid(p);assert.ok(p.blocks[0].rows>3);assert.equal(p.blocks[1].row,0);
assert.equal(L.plan([],images,'still saved',measure).blocks.length,4);
assert.equal(L.plan(custom,[], 'text',measure).blocks.length,1);
const bad=L.normalize([{key:'photo:a',w:99,col:99,row:-10,h:99},{key:'photo:a'},{key:'unknown'}],images);assert.equal(bad.length,4);assert.equal(bad[0].w,3);assert.equal(bad[0].col,0);assert.equal(bad[0].row,0);
assert.equal(L.wrap('abcdefgh',28,measure).join(''),'abcdefgh');assert.deepEqual(Array.from(L.wrap('one\n\ntwo',500,measure)),['one','','two']);
console.log('PASS: default layout, collision resolution, adjacent text/photos, auto text height, source inclusion/deletion, corrupt layout and word/paragraph wrapping.');

const restored=L.normalize(custom,images);assert.equal(restored.length,4);assert.equal(restored[0].w,2);assert.equal(new Set(restored.map(b=>b.key)).size,4);
// A tall text block and a short photo exchange order without adding blank rows.
const one=[{uid:'a'}],body='A long sentence. '.repeat(30);
let stack=L.plan([{key:'text',col:0,row:0,w:3,h:1},{key:'photo:a',col:0,row:0,w:1,h:2}],one,body,measure);
const originalRows=stack.rows,textRows=stack.blocks.find(b=>b.key==='text').rows;
assert.ok(textRows>2);
const move=(p,key,d)=>L.plan(L.moveVertical(p,key,d),one,body,measure);
let swapped=move(stack,'photo:a',-1);valid(swapped);
assert.equal(swapped.blocks.find(b=>b.key==='photo:a').row,0);
assert.equal(swapped.blocks.find(b=>b.key==='text').row,2);assert.equal(swapped.rows,originalRows);
let back=move(swapped,'photo:a',1);valid(back);assert.equal(back.blocks.find(b=>b.key==='text').row,0);assert.equal(back.blocks.find(b=>b.key==='photo:a').row,textRows);assert.equal(back.rows,originalRows);
swapped=move(stack,'text',1);valid(swapped);assert.equal(swapped.blocks.find(b=>b.key==='photo:a').row,0);assert.equal(swapped.blocks.find(b=>b.key==='text').row,2);assert.equal(swapped.rows,originalRows);
// A full-width block swaps past an adjacent row of side-by-side photos.
let group=L.plan(null,images,body,measure);const groupRows=group.rows;
group=L.plan(L.moveVertical(group,'text',-1),images,body,measure);valid(group);assert.equal(group.blocks.find(b=>b.key==='text').row,0);assert.equal(group.rows,groupRows);
group=L.plan(L.moveVertical(group,'text',1),images,body,measure);valid(group);assert.equal(group.blocks.find(b=>b.key==='text').row,2);assert.equal(group.rows,groupRows);
const gap=L.plan([{key:'text',col:0,row:0,w:3,h:1},{key:'photo:a',col:0,row:textRows+4,w:1,h:2}],one,body,measure);
assert.equal(move(gap,'photo:a',-1).blocks.find(b=>b.key==='photo:a').row,textRows+3);
console.log('PASS: tall-text/photo swaps in both directions, adjacent photo groups, unchanged total height, and empty-space nudges.');
// Side-by-side elements exchange their unequal widths without changing rows.
let side=L.plan([{key:'text',col:0,row:0,w:2,h:1},{key:'photo:a',col:2,row:0,w:1,h:2}],one,body,measure);
const across=(p,key,d)=>L.plan(L.moveHorizontal(p,key,d),one,body,measure);
for(const [key,d] of [['text',1],['photo:a',-1]]){
 const exchanged=across(side,key,d);valid(exchanged);
 assert.equal(exchanged.blocks.find(b=>b.key==='photo:a').col,0);
 assert.equal(exchanged.blocks.find(b=>b.key==='text').col,1);
 assert.equal(exchanged.rows,side.rows);
 const restored=across(exchanged,key,-d);valid(restored);
 assert.equal(restored.blocks.find(b=>b.key==='text').col,0);
 assert.equal(restored.blocks.find(b=>b.key==='photo:a').col,2);
 assert.ok(restored.blocks.every(b=>b.row===0));
}
console.log('PASS: horizontal swaps in both directions preserve unequal widths and rows.');
let split=L.plan(null,images,'First paragraph.\n\nSecond paragraph.\r\nThird paragraph.',measure);valid(split);
assert.equal(split.blocks.length,6);assert.deepEqual(Array.from(split.blocks.filter(b=>L.isText(b.key)),b=>b.lines.join(' ')),['First paragraph.','Second paragraph.','Third paragraph.']);
let saved=L.positions(split);saved.find(b=>b.key==='text:1').w=2;
split=L.plan(saved,images,'First edited.\nSecond edited.\nThird edited.\nNew fourth.',measure);valid(split);assert.equal(split.blocks.length,7);assert.equal(split.blocks.find(b=>b.key==='text:1').w,2);
assert.equal(L.plan(L.positions(split),images,'Only one.',measure).blocks.length,4);
console.log('PASS: newline splitting, blank lines, all sections retained, custom sizing, adding/removing sections.');

// An incompatible swap can push a block into free space.
{
 const selected={key:'photo:a',col:2,row:1,w:4,rows:1,h:1};
 const hovered={key:'photo:b',col:0,row:0,w:2,rows:2,h:2};
 const blocker={key:'photo:c',col:2,row:2,w:4,rows:1,h:1};
 const plan={columns:6,blocks:[selected,hovered,blocker]};
 const cell=(result,key)=>Array.from(result.filter(item=>item.key===key),item=>[item.col,item.row])[0];
 const shifted=L.dropNear(plan,selected.key,hovered,3);
 assert.deepEqual(cell(shifted,selected.key),[0,0]);
 assert.deepEqual(cell(shifted,hovered.key),[0,1]);
 plan.blocks.push({key:'photo:d',col:4,row:0,w:2,rows:1,h:1});
 const pushed=L.dropNear(plan,selected.key,hovered,3);
 assert.deepEqual(cell(pushed,selected.key),[0,0]);
 assert.deepEqual(cell(pushed,hovered.key),[0,1]);
 assert.equal(L.dropNear(plan,selected.key,hovered,2),null);
}

const landscape=L.plan(null,images,'A short sentence.',measure,undefined,null,null,6,true);
assert.equal(landscape.width,1200);
assert.equal(landscape.rowHeight,landscape.column);
const squarePhoto=landscape.blocks.find(block=>block.key===L.keyOf(images[0]));
assert.equal(squarePhoto.width,squarePhoto.height);
assert.deepEqual(Array.from(landscape.blocks.filter(block=>!L.isText(block.key)),block=>[block.col,block.row]),[[0,0],[0,2],[0,4]]);
assert.equal(landscape.blocks.find(block=>block.key==='text').col,2);
assert.equal(landscape.blocks.find(block=>block.key==='text').row,0);

const expanded=L.plan(L.positions(landscape),images,'A short sentence.',measure,undefined,null,null,6,true,{extraColumns:2,minRows:9});
assert.equal(expanded.columns,8);
assert.equal(expanded.rows,9);
assert.equal(expanded.column,landscape.column);
assert.equal(expanded.rowHeight,landscape.rowHeight);
assert.deepEqual(L.positions(expanded),L.positions(landscape));
const moved=L.drop(expanded,squarePhoto.key,6,7);
const restoredExpansion=L.plan(moved,images,'A short sentence.',measure,undefined,null,null,6,true,{extraColumns:2,minRows:9});
assert.equal(restoredExpansion.blocks.find(block=>block.key===squarePhoto.key).col,6);
assert.equal(restoredExpansion.blocks.find(block=>block.key===squarePhoto.key).row,7);

const shortText=landscape.blocks.find(block=>block.key==='text');
assert.equal(shortText.textStyle.fontSize,44);
const narrow=L.plan([{key:'text',col:0,row:0,w:1,h:1}],[],'A long sentence with enough words to wrap many times in a narrow column.',measure,undefined,null,null,6,true);
assert.ok(narrow.blocks[0].textStyle.fontSize<shortText.textStyle.fontSize);
assert.equal(narrow.blocks[0].lines.join(' '),'A long sentence with enough words to wrap many times in a narrow column.');

{
 const wide={key:'text',col:0,row:3,w:4,rows:1,h:1};
 const left={key:'photo:a',col:0,row:0,w:2,rows:2,h:2};
 const right={key:'photo:b',col:2,row:0,w:2,rows:2,h:2};
 const below={key:'photo:c',col:0,row:2,w:2,rows:1,h:1};
 const unrelated={key:'photo:d',col:4,row:0,w:2,rows:2,h:2};
 const grid={columns:6,blocks:[wide,left,right,below,unrelated]};
 const shifted=L.dropNear(grid,wide.key,right,4,0,0);
 assert.deepEqual(Array.from(shifted,block=>[block.col,block.row]),[[0,0],[0,1],[2,1],[0,3],[4,0]]);
 const bottom={...grid,blocks:[wide,{...left,row:1},{...right,row:1},unrelated]};
 const upward=L.dropNear(bottom,wide.key,null,4,0,2);
 assert.deepEqual(Array.from(upward,block=>[block.col,block.row]),[[0,2],[0,0],[2,0],[4,0]]);
 assert.equal(L.dropNear(grid,wide.key,right,4,0,1),null);
}

{
 const photo={key:'photo:a',col:0,row:2,w:2,rows:2,h:2};
 const top={key:'text',col:2,row:2,w:4,rows:1,h:1};
 const bottom={...top,key:'text:1',row:3};
 const grid={columns:6,blocks:[photo,top,bottom]};
 const coordinates=result=>Array.from(result,block=>[block.col,block.row]);
 assert.deepEqual(coordinates(L.dropNear(grid,photo.key,top,6,4,2)),[[4,2],[0,2],[0,3]]);
 const mirrored={...grid,blocks:[{...photo,col:4},{...top,col:0},{...bottom,col:0}]};
 assert.deepEqual(coordinates(L.dropNear(mirrored,photo.key,null,6,0,2)),[[0,2],[2,2],[2,3]]);
 const wideGrid={...grid,columns:8};
 assert.deepEqual(coordinates(L.dropNear(wideGrid,photo.key,top,6,3,2)),[[3,2],[2,4],[2,5]]);
 assert.deepEqual(coordinates(L.dropNear(wideGrid,photo.key,top,4,3,2)),[[3,2],[2,0],[2,1]]);
 const blocked={...grid,blocks:[...grid.blocks,{...photo,key:'photo:b'}]};
 assert.deepEqual(coordinates(L.dropNear(blocked,photo.key,top,6,4,2)),[[4,2],[2,4],[2,5],[0,2]]);
}

{
 const strip={key:'text',col:3,row:4,w:4,rows:1,h:1};
 const photo={key:'photo:a',col:1,row:1,w:2,rows:2,h:2};
 const grid={columns:7,blocks:[strip,photo]};
 const cells=result=>Array.from(result,block=>[block.col,block.row]);
 assert.deepEqual(cells(L.dropNear(grid,strip.key,photo,5,0,1)),[[0,1],[1,2]]);
 const blocker={key:'photo:b',col:3,row:3,w:2,rows:1,h:1};
 const constrained={...grid,blocks:[strip,photo,blocker]};
 assert.deepEqual(cells(L.dropNear(constrained,strip.key,photo,5,0,1)),[[0,1],[1,2],[3,3]]);
 assert.deepEqual(cells(L.dropNear(constrained,strip.key,null,5,0,2)),[[0,2],[1,0],[3,3]]);
 const column={columns:7,blocks:[{...photo,col:0,row:3},{...strip,col:2,row:0},{...blocker,col:2}]};
 assert.deepEqual(cells(L.dropNear(column,photo.key,null,5,4,0)),[[4,0],[0,0],[2,3]]);

}

{
 const moving={key:'photo:a',col:0,row:3,w:2,rows:2,h:2};
 const neighbor={key:'photo:b',col:1,row:0,w:2,rows:2,h:2};
 const grid={columns:7,blocks:[moving,neighbor]};
 const coords=result=>Array.from(result,block=>[block.col,block.row]);
 assert.deepEqual(coords(L.dropNear(grid,moving.key,neighbor,6,3,0)),[[3,0],[1,0]]);
 assert.deepEqual(coords(L.dropNear(grid,moving.key,neighbor,6,0,3)),[[0,3],[1,0]]);
 const strip={key:'text',col:0,row:4,w:4,rows:1,h:1};
 const left={...neighbor,col:0},right={...neighbor,key:'photo:c',col:2};
 const stacked={columns:7,blocks:[strip,left,right]};
 assert.deepEqual(coords(L.dropNear(stacked,strip.key,left,5,0,1)),[[0,1],[0,2],[2,2]]);
}

{
 const strip={key:'text',col:1,row:6,w:3,rows:1,h:1};
 const image={key:'photo:a',col:2,row:4,w:2,rows:2,h:2};
 const grid={columns:7,blocks:[strip,image]};
 const coords=result=>Array.from(result,block=>[block.col,block.row]);
 assert.deepEqual(coords(L.dropNear(grid,strip.key,image,8,2,4)),[[2,4],[2,5]]);
 assert.deepEqual(coords(L.dropNear(grid,strip.key,image,8,2,5)),[[2,5],[2,3]]);
}

{
 const moving={key:'photo:a',col:0,row:3,w:2,rows:2,h:2};
 const other={...moving,key:'photo:b',col:3,row:0};
 const grid={columns:7,blocks:[moving,other]};
 const coords=result=>Array.from(result,block=>[block.col,block.row]);
 assert.deepEqual(coords(L.dropNear(grid,moving.key,other,5,3,0)),[[3,0],[0,3]]);
 assert.deepEqual(coords(L.dropNear(grid,moving.key,other,5,4,0)),[[4,0],[2,0]]);
}
