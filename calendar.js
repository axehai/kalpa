// The calendar at the top of the page: ticks fill the month day by day, a pen circles the last date, and it starts again.
// Everything is drawn on one canvas, so nothing around a mark has to move or repaint while it is written.
{
  const canvas = document.getElementById('month'), play = document.getElementById('play'), g = canvas.getContext('2d');

  // The sheet in its own units.
  const W = 375, SIDE = 10, CELL = (W - 2 * SIDE) / 7, TOP = 116, H = 430;

  // The marks as the app draws them: each is a list of pen strokes with a path, a width and an opacity.
  const pen = strokes => strokes.map(([d, width, alpha]) => {
    const e = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    e.setAttribute('d', d);
    return { path: new Path2D(d), d, width, alpha, length: e.getTotalLength() };
  });
  const DONE = pen([['M4.90,18.40 L5.50,19.01', 2.36, 1], ['M5.50,19.01 L6.10,19.61', 2.47, 1], ['M6.10,19.61 L6.71,20.21', 2.58, 1], ['M6.71,20.21 L7.31,20.82', 2.69, 1], ['M7.31,20.82 L7.91,21.45', 2.81, 1], ['M7.91,21.45 L8.50,22.10', 2.94, 1], ['M8.50,22.10 L9.09,22.78', 3.07, 1], ['M9.09,22.78 L9.67,23.49', 3.21, 1], ['M9.67,23.49 L10.26,24.21', 3.36, 1], ['M10.26,24.21 L10.84,24.94', 3.52, 1], ['M10.84,24.94 L11.42,25.68', 3.67, 1], ['M11.42,25.68 L12.00,26.40', 3.82, 1], ['M12.00,26.40 L12.78,25.26', 3.87, 1], ['M12.78,25.26 L13.55,24.11', 3.81, 1], ['M13.55,24.11 L14.32,22.97', 3.75, 1], ['M14.32,22.97 L15.10,21.83', 3.69, 1], ['M15.10,21.83 L15.89,20.70', 3.62, 1], ['M15.89,20.70 L16.70,19.60', 3.54, 1], ['M16.70,19.60 L17.53,18.51', 3.45, 1], ['M17.53,18.51 L18.37,17.44', 3.36, 1], ['M18.37,17.44 L19.22,16.38', 3.26, 1], ['M19.22,16.38 L20.10,15.33', 3.15, 1], ['M20.10,15.33 L20.99,14.30', 3.02, 1], ['M20.99,14.30 L21.90,13.30', 2.88, 1], ['M21.90,13.30 L22.84,12.33', 2.71, 1], ['M22.84,12.33 L23.81,11.38', 2.51, 1], ['M23.81,11.38 L24.81,10.46', 2.3, 1], ['M24.81,10.46 L25.81,9.54', 2.07, 1], ['M25.81,9.54 L26.81,8.63', 1.84, 1], ['M26.81,8.63 L27.80,7.70', 1.61, 1]]);
  const MISSED = pen([['M7.60,7.40 L8.96,8.83', 2.41, 1], ['M8.96,8.83 L10.30,10.26', 2.66, 1], ['M10.30,10.26 L11.64,11.68', 2.92, 1], ['M11.64,11.68 L12.99,13.11', 3.16, 1], ['M12.99,13.11 L14.38,14.55', 3.36, 1], ['M14.38,14.55 L15.80,16.00', 3.47, 1], ['M15.80,16.00 L17.28,17.47', 3.47, 1], ['M17.28,17.47 L18.79,18.94', 3.36, 1], ['M18.79,18.94 L20.34,20.43', 3.16, 1], ['M20.34,20.43 L21.90,21.92', 2.92, 1], ['M21.90,21.92 L23.46,23.41', 2.66, 1], ['M23.46,23.41 L25.00,24.90', 2.41, 1], ['M24.80,7.40 L23.41,8.81', 2.6, 1], ['M23.41,8.81 L22.03,10.21', 2.82, 1], ['M22.03,10.21 L20.64,11.61', 3.06, 1], ['M20.64,11.61 L19.25,13.01', 3.27, 1], ['M19.25,13.01 L17.84,14.44', 3.43, 1], ['M17.84,14.44 L16.40,15.90', 3.5, 1], ['M16.40,15.90 L14.92,17.39', 3.43, 1], ['M14.92,17.39 L13.42,18.91', 3.23, 1], ['M13.42,18.91 L11.89,20.46', 2.94, 1], ['M11.89,20.46 L10.36,22.01', 2.59, 1], ['M10.36,22.01 L8.82,23.56', 2.22, 1], ['M8.82,23.56 L7.30,25.10', 1.87, 1]]);
  document.getElementById('row').innerHTML = [0, 1, 2, 3, 4, 5].map(n =>
    `<svg viewBox="0 0 32 32" fill="none" stroke="var(--on${n})" stroke-linecap="round">${DONE.map(s => `<path d="${s.d}" stroke-width="${s.width}" opacity="${s.alpha}"/>`).join('')}</svg>`).join('');

  const between = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
  const smooth = x => x * x * (3 - 2 * x);

  let color, k = 1;
  const readColors = () => {
    const css = getComputedStyle(document.documentElement);
    color = Object.fromEntries(['paper', 'ink', 'soft', 'faint', 'line', 'red', 'loop', 'c0', 'c1', 'c2', 'c3'].map(n => [n, css.getPropertyValue('--' + n).trim()]));
  };
  const snap = x => Math.round(x * k) / k;

  const now = new Date(), first = new Date(now.getFullYear(), now.getMonth(), 1);
  const blank = (first.getDay() + 6) % 7, days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cellAt = d => {
    const n = blank + d - 1;
    return [snap(SIDE + n % 7 * CELL), snap(TOP + Math.floor(n / 7) * CELL)];
  };
  // Four made-up activities. ✓s fill from the first slot forward and ✗s from the last slot backward.
  const marksOn = d => {
    const day = (blank + d) % 7, luck = n => (d * 37 + n * 53 + first.getMonth() * 7) % 10;
    const all = [[0, true], [1, [1, 3, 5, 0].includes(day)], [2, day > 0 && day < 6], [3, day == 0]].filter(a => a[1]).map(a => a[0]);
    const done = all.filter(n => luck(n)), missed = all.filter(n => !luck(n));
    return [...done.map((n, i) => ({ strokes: DONE, color: 'c' + n, slot: i })), ...missed.map((n, i) => ({ strokes: MISSED, color: 'red', slot: 5 - i }))];
  };

  const drawMark = (c, [x, y], mark, part) => {
    if (part <= 0) return;
    const size = CELL * .27;
    let ink = part * mark.strokes.reduce((sum, s) => sum + s.length, 0);
    c.save();
    c.translate(x + CELL * (.09 + .275 * (mark.slot % 3)), y + CELL * (mark.slot < 3 ? .4 : .67));
    c.scale(size / 32, size / 32);
    c.lineCap = 'round';
    c.strokeStyle = color[mark.color];
    for (const s of mark.strokes) {
      if (ink <= 0) break;
      c.globalAlpha = s.alpha;
      c.lineWidth = s.width;
      c.setLineDash(ink < s.length ? [ink, 99] : []);
      c.stroke(s.path);
      ink -= s.length;
    }
    c.restore();
  };

  const NUMBER = '500 12.5px Geist, system-ui, sans-serif';
  const numberAt = ([x, y]) => [x + CELL * .14, y + CELL * .29];
  const drawNumber = (c, cell, d, name, alpha = 1) => {
    if (alpha <= 0) return;
    c.font = NUMBER;
    c.textAlign = 'left';
    c.globalAlpha = alpha;
    c.fillStyle = color[name];
    c.fillText(d, ...numberAt(cell));
    c.globalAlpha = 1;
  };

  // The app's pen loop: wider where the hand pulls down and thin at both ends.
  const drawLoop = (c, cell, d, part) => {
    if (part <= 0) return;
    const rad = Math.PI / 180, end = part * 120, points = [], left = [], right = [];
    c.font = NUMBER;
    const width = c.measureText(d).width, [x, y] = numberAt(cell);
    for (let i = 0; i <= Math.ceil(end); i++) {
      const done = Math.min(i, end) / 120, a = (-35 - 395 * done) * rad, reach = 1 + .16 * (done - .5) + .014 * Math.sin(2 * a + 1);
      points.push([Math.cos(a) * reach * (width / 2 + CELL * .155), Math.sin(a) * reach * CELL * .19]);
    }
    points.forEach(([px, py], i) => {
      const a = points[Math.max(i - 1, 0)], b = points[Math.min(i + 1, points.length - 1)], dx = b[0] - a[0], dy = b[1] - a[1];
      const length = Math.hypot(dx, dy) || .001, done = i / 120;
      const half = CELL * .019 * (.86 + .24 * dy / length) * (.45 + .55 * smooth(between(done, 0, .05))) * (.22 + .78 * smooth(between(1 - done, 0, .16)));
      left.push([px - dy / length * half, py + dx / length * half]);
      right.unshift([px + dy / length * half, py - dx / length * half]);
    });
    c.save();
    c.translate(x + width / 2, y - 4.4);
    c.rotate(-12 * rad);
    c.fillStyle = color.loop;
    c.beginPath();
    left.concat(right).forEach(p => c.lineTo(...p));
    c.fill();
    c.restore();
  };

  // The sheet with its first days filled in. Kept as a picture, and only ever added to.
  const sheet = { canvas: document.createElement('canvas'), filled: -1 }, bare = document.createElement('canvas');
  const sheetWith = filled => {
    const c = sheet.canvas.getContext('2d');
    if (sheet.filled < 0 || sheet.filled > filled) {
      sheet.canvas.width = canvas.width;
      sheet.canvas.height = canvas.height;
      sheet.filled = 0;
      c.setTransform(k, 0, 0, k, 0, 0);
      c.fillStyle = color.ink;
      c.font = '600 43px "Libre Caslon", Georgia, serif';
      const name = first.toLocaleDateString('en-GB', { month: 'long' }), width = c.measureText(name).width;
      c.fillText(name, SIDE + 5, 60);
      c.fillStyle = color.soft;
      c.font = '600 21px "Libre Caslon", Georgia, serif';
      c.fillText(first.getFullYear(), SIDE + 15 + width, 60);
      c.font = '500 11px Geist, system-ui, sans-serif';
      c.textAlign = 'center';
      [...'MTWTFSS'].forEach((letter, n) => c.fillText(letter, SIDE + CELL * (n + .5), TOP - 13));
      c.strokeStyle = color.line;
      c.lineWidth = Math.max(1, Math.round(k * .9)) / k;
      for (let d = 1; d <= days; d++) {
        const cell = cellAt(d), below = cellAt(d + 7);
        c.strokeRect(cell[0], cell[1], snap(cell[0] + CELL) - cell[0], below[1] - cell[1]);
        drawNumber(c, cell, d, 'faint');
      }
      bare.width = canvas.width;
      bare.height = canvas.height;
      bare.getContext('2d').drawImage(sheet.canvas, 0, 0);
    }
    while (sheet.filled < filled) {
      const d = ++sheet.filled, cell = cellAt(d);
      clearNumber(c, cell);
      drawNumber(c, cell, d, 'soft');
      for (const mark of marksOn(d)) drawMark(c, cell, mark, 1);
    }
    return sheet.canvas;
  };
  const clearNumber = (c, cell) => c.clearRect(cell[0] + 1.5, cell[1] + 1.5, CELL - 3, CELL * .33);

  // One thing moves at a time. A day's marks are written one after another and are done before the next day begins.
  // The first days are a little slower. The last date is circled once the month is full, then everything fades together.
  const GAP = 700, SLOW = 400, REST = 5000, FADE = 1000;
  const starts = [0, 0];
  for (let d = 1; d <= days; d++) starts[d + 1] = starts[d] + GAP + SLOW * Math.exp(-(d - 1) / 2.5);
  const circle = starts[days + 1] + 400, full = circle + 700, fade = full + REST, round = fade + FADE;
  const swing = x => (1 - Math.cos(Math.PI * x)) / 2;

  let time = 0;
  const paint = () => {
    let settled = 0;
    while (settled < days && time >= starts[settled + 2]) settled++;
    if (settled == days - 1 && time >= starts[days + 1]) settled++;
    const day = settled + 1, t = time - starts[day];
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, canvas.width, canvas.height);
    const gone = swing(between(time, fade, round));
    const filled = sheetWith(settled);
    // Added together, so that what both pictures share stays exactly as it is during the fade.
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = gone;
    g.drawImage(bare, 0, 0);
    g.globalAlpha = 1 - gone;
    g.drawImage(filled, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.setTransform(k, 0, 0, k, 0, 0);
    if (day <= days && t > 0) {
      const cell = cellAt(day), on = swing(between(t, 0, 400));
      clearNumber(g, cell);
      drawNumber(g, cell, day, 'faint', 1 - on);
      drawNumber(g, cell, day, 'soft', on);
      marksOn(day).forEach((mark, i) => drawMark(g, cell, mark, swing(between(t, i * 170, i * 170 + 340))));
    }
    if (time > circle) {
      drawNumber(g, cellAt(days), days, 'ink', swing(between(time, circle, full)) * (1 - gone));
      g.globalAlpha = 1 - gone;
      drawLoop(g, cellAt(days), days, swing(between(time, circle, full)));
    }
  };

  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches, seen = false, last = 0, frame = 0;
  time = playing ? -600 : full;
  const step = at => {
    frame = 0;
    time += Math.min(50, at - last);
    last = at;
    if (time > round) time = -700;
    paint();
    wake();
  };
  const wake = () => { if (!frame && seen && playing) frame = requestAnimationFrame(step); };
  const start = () => { last = performance.now(); wake(); };

  const size = () => {
    k = canvas.clientWidth / W * Math.min(3, devicePixelRatio || 1);
    canvas.width = Math.round(W * k);
    canvas.height = Math.round(H * k);
    sheet.filled = -1;
    paint();
  };
  const sign = () => {
    play.ariaLabel = playing ? 'Pause the calendar' : 'Play the calendar';
    document.getElementById('sign').setAttribute('d', playing ? 'M9 6v12M15 6v12' : 'M8 5.5v13l10.5-6.5z');
  };
  play.onclick = () => {
    playing = !playing;
    sign();
    if (playing) start();
    else { cancelAnimationFrame(frame); frame = 0; }
  };

  readColors();
  sign();
  size();
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) start(); }, { threshold: .1 }).observe(canvas);
  const redraw = () => { readColors(); sheet.filled = -1; paint(); };
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
  Promise.all(['600 43px "Libre Caslon"', NUMBER].map(f => document.fonts.load(f))).then(redraw);
}
