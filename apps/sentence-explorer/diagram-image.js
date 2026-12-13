/* Paint the laid-out diagram into a local PNG canvas, including ruby labels.
   Drawing from native layout avoids dependency on SVG foreignObject support. */
window.SentenceExplorerDiagramImage = function (diagram) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context || !diagram.textContent.trim()) throw new Error('Diagram unavailable');

  const copy = diagram.cloneNode(true);
  copy.removeAttribute('id');
  copy.classList.add('diagram-export');
  copy.setAttribute('aria-hidden', 'true');
  copy.querySelectorAll('[aria-pressed="true"]').forEach(function (button) {
    button.setAttribute('aria-pressed', 'false');
  });

  const paintSteps = [];
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;

  function include(x, y, endX, endY) {
    left = Math.min(left, x);
    top = Math.min(top, y);
    right = Math.max(right, endX);
    bottom = Math.max(bottom, endY);
  }

  function paintBox(node, style) {
    const rect = node.getBoundingClientRect();
    const x = rect.left;
    const y = rect.top;
    const radius = parseFloat(style.borderTopLeftRadius) || 0;
    const color = style.backgroundColor;
    include(x, y, rect.right, rect.bottom);
    paintSteps.push(function () {
      context.fillStyle = color;
      if (radius && typeof context.roundRect === 'function') {
        context.beginPath();
        context.roundRect(x, y, rect.width, rect.height, radius);
        context.fill();
      } else {
        context.fillRect(x, y, rect.width, rect.height);
      }
    });
    const border = parseFloat(style.borderBottomWidth);
    if (border) {
      paintLine(x + radius, rect.right - radius, rect.bottom - border / 2,
        style.borderBottomColor, border, style.borderBottomStyle === 'dashed');
    }
  }

  function paintLine(start, end, y, color, width, dashed) {
    include(Math.min(start, end), y - width / 2, Math.max(start, end), y + width / 2);
    paintSteps.push(function () {
      context.beginPath();
      context.strokeStyle = color;
      context.lineWidth = width;
      context.setLineDash(dashed ? [width * 2, width * 2] : []);
      context.moveTo(start, y);
      context.lineTo(end, y);
      context.stroke();
    });
  }

  function paintText(node, style, underline) {
    const content = node.data;
    if (!content.trim()) return;
    const font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(' ');
    const color = style.color;
    context.font = font;
    const metrics = context.measureText('Mg');
    const size = parseFloat(style.fontSize);
    const ascent = metrics.fontBoundingBoxAscent || size * 0.8;
    const descent = metrics.fontBoundingBoxDescent || size * 0.2;
    const range = document.createRange();
    const parent = node.parentElement;
    const ruby = parent.tagName === 'RT' ? parent.parentElement : parent;
    // Ruby ranges can include centering space that isn't part of the text's ink.
    // Contractions use a separate layout to keep the original word joined.
    const centerRuby = ruby.matches('ruby.word-class') && !ruby.closest('.joined-contraction');
    let run = null;

    function paintRun() {
      if (!run) return;
      const { text, left: start, right: end, top: lineTop, height } = run;
      run = null;
      if (!text.trim()) return;
      const baseline = lineTop + (height + ascent - descent) / 2;
      const ink = context.measureText(text);
      const x = centerRuby ? start + (end - start - ink.width) / 2 : start;
      include(x - (ink.actualBoundingBoxLeft || 0), baseline - (ink.actualBoundingBoxAscent || ascent),
        x + (ink.actualBoundingBoxRight || ink.width), baseline + (ink.actualBoundingBoxDescent || descent));
      paintSteps.push(function () {
        context.font = font;
        context.fillStyle = color;
        context.fillText(text, x, baseline);
      });
      if (underline) paintLine(start, end, baseline + size * 0.14, color, 1, true);
    }

    let offset = 0;
    for (const character of content) {
      const end = offset + character.length;
      range.setStart(node, offset);
      range.setEnd(node, end);
      offset = end;
      const rect = range.getBoundingClientRect();
      if (character === '\n' || (run && rect.top !== run.top)) paintRun();
      if (!rect.width) continue;
      if (!run) run = { text: '', left: rect.left, top: rect.top, height: rect.height };
      run.text += character;
      run.right = rect.right;
    }
    paintRun();
  }

  function paint(node, underline) {
    const style = getComputedStyle(node);
    if (node.matches('.annotation-text')) paintBox(node, style);
    const underlined = node.matches('.diagram-word') || (underline && node.tagName !== 'RT');
    for (const child of node.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) paintText(child, style, underlined);
      else if (child.nodeType === Node.ELEMENT_NODE) paint(child, underlined);
    }
  }

  let background;
  diagram.parentNode.append(copy);
  try {
    background = getComputedStyle(copy).backgroundColor;
    paint(copy, false);
  } finally {
    copy.remove();
  }
  if (!paintSteps.length) throw new Error('Diagram unavailable');

  const padding = 16;
  const width = Math.ceil(right - left) + padding * 2;
  const height = Math.ceil(bottom - top) + padding * 2;
  // Keep unusually tall pasted text within older tablet canvas limits.
  const scale = Math.min(2, 4096 / width, 4096 / height);
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.scale(scale, scale);
  context.translate(padding - left, padding - top);
  paintSteps.forEach(function (step) { step(); });
  return canvas;
};
