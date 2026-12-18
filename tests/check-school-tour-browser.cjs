/* Run against a local static server with SCHOOL_TOUR_BASE_URL and Playwright on NODE_PATH. */
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { runInNewContext } = require('node:vm');

const expected = [
  ['library', 'We can read books.'],
  ['classroom', 'We study with our class.'],
  ['computer', 'We can use computers.'],
  ['music', 'We can play the piano.'],
  ['art', 'We can paint pictures.'],
  ['science', 'We can do experiments.'],
  ['cooking', 'We can cook food.'],
  ['lunch', 'We can eat lunch here.'],
  ['nurse', 'We can rest here when we feel sick.'],
  ['teachers', 'Teachers work at their desks here.'],
  ['principal', 'Our principal meets visitors here.'],
  ['office', 'School staff help visitors here.'],
  ['entrance', 'We change our shoes here.'],
  ['restroom', 'We can wash our hands here.'],
  ['playground', 'We can play outside.'],
  ['gym', 'We can play basketball.']
];

function verifyLocalFiles() {
  const entry = pathToFileURL(resolve(__dirname, '../apps/school-tour/index.html'));
  const html = readFileSync(entry, 'utf8');
  const local = path => {
    const url = new URL(path, entry);
    assert.equal(url.protocol, 'file:', path);
    return url;
  };
  for (const [, path] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const url = local(path);
    if (url.pathname.endsWith('/')) url.pathname += 'index.html';
    assert.ok(readFileSync(url).length, path);
  }
  const sandbox = { window: {} };
  runInNewContext(readFileSync(local('rooms.js'), 'utf8'), sandbox);
  const { rooms, mapRows, targetAudio } = sandbox.window.SchoolTour;
  runInNewContext(readFileSync(local('route.js'), 'utf8'), sandbox);
  const routeModel = sandbox.window.SchoolTourRoute;
  const nodes = routeModel.build(mapRows);
  for (const start of rooms) {
    for (const end of rooms) {
      const path = routeModel.pathBetween(nodes, start.id, end.id);
      if (start === end) { assert.equal(path.length, 0); continue; }
      assert.equal(path[0].id, start.id);
      assert.equal(path.at(-1).id, end.id);
      for (let index = 1; index < path.length; index++) {
        assert.ok(path[index - 1].links.includes(path[index]));
      }
      const directions = routeModel.directions(path, end.label).map(step => step.text);
      const stair = path[0].floor === path.at(-1).floor ? null : path[0].floor < path.at(-1).floor ? 'Go down the stairs.' : 'Go up the stairs.';
      assert.equal(directions.filter(line => line.includes('the stairs')).length, stair ? 1 : 0);
      if (stair) assert.ok(directions.includes(stair));
      assert.ok(directions.at(-1).startsWith(`The ${end.label} is `));
    }
  }
  assert.equal(mapRows.length, 4);
  assert.ok(mapRows.every(row => row.length === 4));
  assert.deepEqual(Array.from(mapRows.flat()).sort(), Array.from(rooms, room => room.id).sort());
  assert.deepEqual(Array.from(rooms, room => [room.id, room.clue]), expected);
  assert.deepEqual(Array.from(rooms, room => room.clue), Array.from(rooms, room => room.model[1]));
  assert.ok(rooms.every(room => room.model[1].includes(room.phrase)));
  const assets = rooms.flatMap(room => [room.art, ...Object.values(room.audio)]);
  const manifest = JSON.parse(readFileSync(local('audio-manifest.json'), 'utf8'));
  const known = new Set([...assets, targetAudio].map(path => path.split('?')[0]));
  for (const clip of manifest) {
    const path = `audio/${clip.file}`;
    assert.equal(createHash('sha256').update(readFileSync(local(path))).digest('hex'), clip.sha256);
    if (!known.has(path)) assets.push(`${path}?v=${sandbox.window.SchoolTour.mediaVersion}`);
  }
  const urls = Array.from([...assets, targetAudio], local).sort((a, b) => a.pathname < b.pathname ? -1 : 1);
  const hash = createHash('sha256');
  for (const url of urls) hash.update(readFileSync(url));
  const version = hash.digest('hex').slice(0, 12);
  assert.ok(urls.every(url => url.searchParams.get('v') === version), 'Stale media asset versions');
}

async function verify(browser, origin) {
  verifyLocalFiles();
  const context = await browser.newContext({ viewport: { width: 1133, height: 744 }, locale: 'en-US' });
  try {
    await context.addInitScript(() => {
      let draws = 0;
      Math.random = () => {
        const index = 15 - draws++ % 15;
        return draws > 15 && index >= 8 ? (index - 8 + .5) / (index + 1) : .999;
      };
      window.schoolTourPlayback = [];
      const BrowserAudio = window.Audio;
      window.Audio = function () {
        const audio = new BrowserAudio();
        audio.addEventListener('playing', () => window.schoolTourPlayback.push(audio.src));
        return audio;
      };
    });
    await context.route('**/*', route => route.request().url().startsWith(origin + '/')
      ? route.continue() : route.abort('internetdisconnected'));
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400) errors.push(response.url()); });
    page.on('request', request => { if (!request.url().startsWith(origin + '/')) errors.push(request.url()); });
    await page.goto(origin + '/apps/school-tour/');
    const room = id => page.locator(`button[data-room="${id}"]`);
    const viewToggle = page.locator('#quiz-view-toggle');
    const workspace = page.locator('.workspace');
    const setMode = async name => {
      if (await workspace.getAttribute('data-mode') !== name) await viewToggle.click();
      assert.equal(await workspace.getAttribute('data-mode'), name);
      await viewToggle.waitFor();
    };
    const shown = selector => page.locator(selector).isVisible();
    const text = selector => page.locator(selector).textContent();
    const verifyImage = (image, filename, width, height) => image.evaluate(async (element, expectedImage) => {
      await element.decode();
      return new URL(element.currentSrc).pathname.endsWith('/art/' + expectedImage.filename)
        && element.naturalWidth === expectedImage.width
        && element.naturalHeight === expectedImage.height;
    }, { filename, width, height });
    const play = async (kind, id, button = page.locator(`[data-audio="${kind}"]`)) => {
      const prior = await page.evaluate(() => window.schoolTourPlayback.length);
      await button.click();
      await page.waitForFunction(({ prior, kind, id }) => {
        const path = window.schoolTourPlayback.at(-1)?.split('?')[0];
        return window.schoolTourPlayback.length > prior && path?.endsWith(`/${id}-${kind}.mp3`);
      }, { prior, kind, id });
    };

    assert.equal(await page.locator('[data-room]').count(), 16);
    await page.getByRole('button', { name: 'Listen: This is my favorite place.', exact: true }).click();
    await page.waitForFunction(() => window.schoolTourPlayback.at(-1)?.split('?')[0].endsWith('/target.mp3'));
    assert.equal(await text('#model p:first-child'), 'This is the library.');
    const listenToggle = page.locator('.builder-listen-toggle');
    const listenText = page.locator('#listen-text');
    const explore = page.locator('.explore-panel');
    assert.equal(await listenText.isVisible(), true);
    assert.equal(await listenToggle.getAttribute('aria-expanded'), 'true');
    await listenToggle.click();
    const collapsedHeight = (await explore.boundingBox()).height;
    assert.equal(await listenText.isVisible(), false);
    assert.equal(await page.locator('[data-audio="model"]').isVisible(), true);
    await listenToggle.click();
    assert.equal(await listenText.isVisible(), true);
    assert.ok((await explore.boundingBox()).height < collapsedHeight);
    await play('name', 'library', page.getByRole('button', { name: 'Listen: library', exact: true }));
    await play('phrase', 'library', page.getByRole('button', { name: 'Listen: read books', exact: true }));
    await listenToggle.click();
    assert.equal(await listenText.isVisible(), false);
    await room('library').focus();
    assert.equal(await room('library').evaluate(button => getComputedStyle(button).outlineStyle), 'solid');
    await page.keyboard.press('Enter');
    await play('model', 'library');
    await page.locator('#favorite').click();
    assert.match(await text('#partner-answer'), /This is my favorite place\. This is the library\./);

    const mapPositions = () => page.locator('[data-room]').evaluateAll(buttons =>
      buttons.map(button => [button.dataset.room, button.offsetLeft, button.offsetTop]));
    const learnPositions = await mapPositions();
    assert.equal((await viewToggle.textContent()).trim(), 'Quiz');
    await setMode('quiz');
    assert.equal((await viewToggle.textContent()).trim(), 'Learn');
    assert.deepEqual(await mapPositions(), learnPositions);
    assert.equal(await page.locator('[data-room][aria-pressed="true"]').count(), 0);
    assert.equal(await shown('#detail'), false);
    assert.equal(await text('#clue'), expected[0][1]);
    assert.equal(await shown('#clue'), true);
    await play('clue', 'library');
    assert.equal(await page.locator('#hint-toggle, #hint').count(), 0);
    await play('clue', 'library');

    await room('gym').click();
    assert.equal(await text('#feedback'), 'Try another place.');
    assert.equal(await room('gym').getAttribute('data-verdict'), 'incorrect');
    assert.equal(await shown('#next'), false);
    await setMode('learn');
    assert.equal(await shown('#partner'), true);
    await room('music').click();
    await page.locator('#favorite').click();
    assert.equal(await room('library').locator('.room-mark').isVisible(), false);
    await setMode('quiz');
    assert.equal(await text('#clue'), expected[0][1]);
    assert.equal(await text('#feedback'), 'Try another place.');

    for (let question = 0; question < expected.length; question++) {
      const [id, clue] = expected[question];
      assert.equal(await text('#clue'), clue);
      assert.equal(await page.locator('[data-room][aria-pressed="true"]').count(), 0);
      assert.deepEqual(await mapPositions(), learnPositions);
      assert.equal(await page.locator('[data-verdict="correct"]').count(), 0);
      const label = await room(id).locator('.room-name').textContent();
      assert.notEqual(clue, `This is the ${label}.`);
      assert.ok(await verifyImage(room(id).locator('img'), id + '.webp', 480, 220), id);
      await room(id).click();
      assert.equal(await text('#feedback'), 'That’s right!');
      assert.equal(await room(id).getAttribute('data-verdict'), 'correct');
      assert.equal(await text('#room-title'), label);
      assert.ok(await verifyImage(page.locator('#scene'), id + '.webp', 480, 220), id);
      assert.equal(await shown('#model'), false);
      assert.equal(await shown('[data-audio="model"]'), false);
      assert.equal(await shown('[data-audio="clue"]'), true);
      assert.equal(await page.locator('[data-room][aria-pressed="true"]').count(), 1);
      assert.equal(await text('#clue'), clue);
      if (question === 0) await play('clue', 'library');
      await page.locator('#next').click();
      if (question % 8 === 7) {
        assert.equal(await text('#feedback'), 'Round complete!');
        assert.equal(await shown('#detail'), false);
        assert.equal(await shown('#quiz-sticker'), true);
        await page.locator('#next').click();
      }
    }

    await page.getByRole('switch', { name: 'Play mode' }).check();
    assert.equal(await shown('#route-map'), true);
    assert.equal(await listenToggle.getAttribute('aria-expanded'), 'true');
    assert.equal(await listenText.locator('#route-status').isVisible(), true);
    const slotA = page.locator('.route-slot[data-slot="A"]');
    const slotB = page.locator('.route-slot[data-slot="B"]');
    await room('library').click();
    await room('library').click();
    assert.equal(await slotA.getAttribute('data-filled'), null);
    assert.equal(await slotA.getAttribute('aria-pressed'), 'true');
    assert.equal(await slotB.locator('.route-room').textContent(), 'library');
    assert.equal(await page.locator('#route-directions li').count(), 0);
    await page.locator('#clear-route').click();
    await room('library').click();
    await room('principal').click();
    assert.equal(await page.locator('.route-slot[data-slot="A"] .route-room').textContent(), 'library');
    assert.equal(await page.locator('.route-slot[data-slot="B"] .route-room').textContent(), 'principal’s office');
    assert.match(await page.locator('.route-slot[data-slot="A"][data-filled] img:visible').getAttribute('src'), /art\/library\.webp/);
    assert.match(await page.locator('.route-slot[data-slot="B"][data-filled] img:visible').getAttribute('src'), /art\/principal\.webp/);
    assert.match(await text('#route-directions'), /Go down the stairs/);
    assert.equal(await listenText.locator('ol#route-directions').isVisible(), true);
    assert.equal(await page.locator('#route-directions li .route-step-icon path[d]').count(), await page.locator('#route-directions li').count());
    await listenToggle.click();
    assert.equal(await page.locator('#route-directions').isVisible(), false);
    await listenToggle.click();
    assert.equal(await page.locator('#route-directions').isVisible(), true);
    assert.equal(await page.locator('#route-map polyline').count(), 2);
    await slotB.click();
    await room('library').click();
    assert.equal(await slotA.locator('.route-room').textContent(), 'principal’s office');
    assert.equal(await slotB.locator('.route-room').textContent(), 'library');
    assert.match(await text('#route-directions'), /Go up the stairs/);
    await page.locator('#clear-route').click();
    assert.equal(await page.locator('.route-slot[data-filled], .route-slot img:visible').count(), 0);
    assert.equal(await page.locator('#route-directions li').count(), 0);
    await page.getByRole('switch', { name: 'Play mode' }).uncheck();
    assert.equal(await shown('#route-map'), false);
    await setMode('learn');
    await page.locator('#language').click();
    await page.locator('[data-language="ja"]').click();
    await page.keyboard.press('Escape');
    assert.equal(await text('#map-title'), '学校の地図');
    assert.equal(await text('#model p:first-child'), 'This is the music room.');
    await page.locator('[data-room] img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
    for (const [width, height] of [[1133, 744], [1024, 768], [768, 1024], [390, 844], [320, 568], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      for (const name of ['learn', 'quiz']) {
        await setMode(name);
        const layout = await page.evaluate(() => {
          const scroll = document.querySelector('.app-scroll');
          const map = document.querySelector('.map').getBoundingClientRect();
          const panel = document.querySelector('.side section:not([hidden])').getBoundingClientRect();
          const targets = [...document.querySelectorAll('[data-room]')].map(button => button.getBoundingClientRect());
          return {
            fits: scroll.scrollWidth <= scroll.clientWidth,
            sideBySide: map.right <= panel.left,
            imagesFit: [...document.querySelectorAll('[data-room] img')].every(image =>
              Math.abs(image.clientWidth * 220 / 480 - image.clientHeight) <= 1),
            targetsFit: targets.every(({ width, height }) => width >= 44 && height >= 44),
            separated: targets.every((a, i) => targets.slice(i + 1).every(b =>
              a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top))
          };
        });
        assert.deepEqual(layout, { fits: true, sideBySide: width >= 740, imagesFit: true, targetsFit: true, separated: true }, `${width}×${height}, ${name}`);
      }
    }
    await page.setViewportSize({ width: 320, height: 568 });
    await setMode('learn');
    await room('principal').click();
    assert.equal(await page.locator('#room-title').evaluate(el => el === document.activeElement), true);
    await page.locator('#back-to-room').click();
    assert.equal(await room('principal').evaluate(el => el === document.activeElement), true);
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    assert.equal(await page.locator('.app-scroll').evaluate(el => el.scrollWidth <= el.clientWidth), true);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

module.exports = { verify, verifyLocalFiles };
if (require.main === module) {
  const { chromium } = require('playwright');
  (async () => {
    const origin = process.env.SCHOOL_TOUR_BASE_URL;
    assert.ok(origin, 'Set SCHOOL_TOUR_BASE_URL to a local server for the ActivityHub checkout.');
    const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
    try {
      await verify(browser, origin);
      console.log('School Tour passed two complete rounds, audio, language, keyboard and responsive checks.');
    } finally {
      await browser.close();
    }
  })().catch(error => { console.error(error); process.exitCode = 1; });
}
