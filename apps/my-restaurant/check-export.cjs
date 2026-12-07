/* Real SVG rasterization with sharp; browser image decoding/canvas remain separate checks. */
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const sharp = require('sharp');
const path = require('node:path');

(async () => {
  const ctx = { window: {} };
  vm.createContext(ctx);
  for (const file of ['food-art.js', 'catalog.js', '../../shared/paper-design.js', 'model.js', 'render.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, file), 'utf8'), ctx);
  }
  const { RestaurantModel: model, RestaurantCatalog: catalog, RestaurantRender: render } = ctx.window;
  const menu = model.initial();
  model.add(menu, 'corn-soup');
  model.add(menu, 'garlic-bread');
  model.add(menu, 'omelet');
  model.add(menu, 'melon-soda');
  model.add(menu, 'iced-coffee');
  model.add(menu, 'sundae');
  for (const food of catalog.all) {
    const png = fs.readFileSync(path.join(__dirname, 'art', food.id + '.png'));
    assert.equal(catalog.imageSource(food.id), 'data:image/png;base64,' + png.toString('base64'));
    const { width, height, hasAlpha, format } = await sharp(png).metadata();
    assert.deepEqual([width, height, hasAlpha, format], [192, 192, true, 'png']);
    const { channels } = await sharp(png).stats();
    assert.equal(channels[3].min, 0, food.id + ' has clear pixels');
    assert.equal(channels[3].max, 255, food.id + ' has solid pixels');
    model.add(menu, food.id);
  }
  assert.equal(menu.items.length, model.maxItems);
  menu.name = 'W'.repeat(60);
  for (let i = 0; i < 4; i++) {
    model.set(menu, { name: 'W'.repeat(40), price: 99999, itemIds: menu.items.slice(i, i + 5).map(x => x.id) });
  }
  for (const paper of ['white', 'blue']) {
    menu.design.paper = paper;
    menu.design.border = paper==='white'?'classic':'wavy';
    const before = JSON.stringify(menu);
    const svg = render.svg(menu);
    const png = await sharp(Buffer.from(svg)).png().toBuffer();
    const meta = await sharp(png).metadata();
    assert.equal(meta.width, 900);
    assert.equal(meta.height, Number(svg.match(/height="(\d+)"/)[1]));
    assert.equal(JSON.stringify(menu), before);
    assert(svg.includes('Let’s EiGo!'));
    assert(svg.includes('ice cream'));
    assert(svg.includes('corn soup'));
    assert(svg.includes('garlic bread'));
    assert(svg.includes('omelet'));
    assert(svg.includes('melon soda'));
    assert(svg.includes('iced coffee'));
    assert(svg.includes('sundae'));
    assert(svg.includes('Sets'));
    assert(!svg.includes('foreignObject'));

    const imageRows = [...svg.matchAll(/<image x="([\d.]+)" y="([\d.]+)" width="(\d+)" height="(\d+)" xlink:href="data:image\/png;base64,/g)];
    assert.equal(imageRows.length, menu.items.length + menu.sets.reduce((count, set) => count + set.itemIds.length, 0));
    for (const [, x, y, width, height] of imageRows) {
      const pixels = await sharp(png).extract({ left: Math.floor(Number(x)), top: Math.floor(Number(y)), width: Number(width), height: Number(height) }).raw().toBuffer({ resolveWithObject: true });
      const { data, info: { channels } } = pixels;
      let painted = 0;
      // The top-left pixel is clear artwork over the plain menu paper.
      for (let i = 0; i < data.length; i += channels) {
        if (data[i] !== data[0] || data[i + 1] !== data[1] || data[i + 2] !== data[2]) painted++;
      }
      assert(painted > Number(width) * Number(height) * .08, 'a food PNG appears in the exported menu');
    }
    fs.writeFileSync('/tmp/my-restaurant-' + paper + '.png', png);
  }
  console.log('PASS ' + catalog.all.length + ' transparent food PNGs and embedded full-menu raster export with classic and wavy frames.');

  const receipt = {
    name: 'Café & Friends',
    design: { paper:'blue', pattern:'hearts', font:'handwritten', border:'wavy', decoration:'stars' },
    rows: [{name:'iced coffee',quantity:2,subtotal:400},{name:'Lunch set with tomato soup, garlic bread and salad',quantity:1,subtotal:780}],
    total: 1180
  };
  const receiptText = [];
  const template = render.receiptSvg(receipt, receiptText);
  assert(template.includes('fill="#fffefa"'));
  assert(!template.includes('<pattern') && !template.includes('<image'));
  assert(template.includes('stroke="'+render.paperPalette('blue').heading+'" stroke-width="2"'));
  assert(receiptText.every(row => row.font.includes('Caveat')));
  assert(receiptText.some(row => row.value==='Café & Friends' && row.anchor==='middle'));
  assert(receiptText.some(row => row.value==='2 ×'));
  assert(receiptText.some(row => row.value==='¥400'));
  assert(receiptText.some(row => row.value==='¥780'));
  assert(receiptText.some(row => row.value==='¥1180' && row.anchor==='end'));
  const lunchQuantity=receiptText.find(row=>row.value==='1 ×');
  const lunchName=receiptText.find(row=>row.value.startsWith('Lunch set'));
  assert.equal(lunchName.y,lunchQuantity.y);
  assert(receiptText.some(row=>row.x===lunchName.x&&row.y>lunchName.y&&row.value.includes('salad')));
  const receiptMarkup = render.receiptSvg(receipt);
  assert(receiptMarkup.includes('Café &amp; Friends'));
  const receiptImage=sharp(Buffer.from(receiptMarkup));
  assert.equal((await receiptImage.metadata()).width,600);
  const {data:paper}=await receiptImage.extract({left:0,top:0,width:1,height:1}).raw().toBuffer({resolveWithObject:true});
  assert.deepEqual([...paper.slice(0,3)],[255,254,250]);
  const emptyReceipt=render.receiptSvg({...receipt,rows:[],total:0});
  assert(emptyReceipt.includes('No items in this order.')&&emptyReceipt.includes('¥0'));
  console.log('PASS receipt raster and text: plain paper, menu frame and font, long order names, line prices and total, and empty receipt.');
})().catch(error => { console.error(error); process.exitCode = 1; });
