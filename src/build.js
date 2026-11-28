const fs = require('fs');
const { mathjax } = require('mathjax-full/js/mathjax.js');
const { TeX } = require('mathjax-full/js/input/tex.js');
const { SVG } = require('mathjax-full/js/output/svg.js');
const { liteAdaptor } = require('mathjax-full/js/adaptors/liteAdaptor.js');
const { RegisterHTMLHandler } = require('mathjax-full/js/handlers/html.js');
const { AllPackages } = require('mathjax-full/js/input/tex/AllPackages.js');
const { cats, topics, teach, plan, memorize } = require('./content.js');
const { gens, variants } = require('./gens.js');
const { calc, skills } = require('./calc.js');
const { bank, teachBank } = require('./bank.js');
const { lessons } = require('./teach.js');
const CL = { use: 'Calculator helps', check: 'Calculator to check', none: 'No calculator needed' };
const calcBox = id => { const c = calc[id]; if (!c) throw new Error('no calc note ' + id); return `<div class="calc calc-${c[0]}"><span class="cbadge">${CL[c[0]]}</span><p>${md(c[1])}</p></div>`; };

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
const svgJax = new SVG({ fontCache: 'global' });
const mjdoc = mathjax.document('', { InputJax: new TeX({ packages: AllPackages }), OutputJax: svgJax });

let mathCount = 0;
function texNode(src, display) {
  const node = mjdoc.convert(src, { display });
  const out = adaptor.outerHTML(node);
  if (out.includes('data-mjx-error') || out.includes('merror')) throw new Error('TeX error in: ' + src);
  mathCount++;
  return node;
}
const escAttr = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
function tex(src, display) {
  const node = texNode(src, display);
  const svg = adaptor.firstChild(node);
  adaptor.setAttribute(svg, 'aria-hidden', 'true');
  return `<span class="mj${display ? ' mjd' : ''}" role="img" aria-label="${escAttr(src)}">${adaptor.outerHTML(svg)}</span>`;
}
// nested svg label for figures, sized in px
function texLabel(src, x, y, anchor = 'start', size = 14) {
  const node = texNode(src, false);
  const svg = adaptor.firstChild(node);
  const vb = adaptor.getAttribute(svg, 'viewBox').split(/\s+/).map(Number);
  const w = vb[2] / 1000 * size, h = vb[3] / 1000 * size;
  const px = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  adaptor.setAttribute(svg, 'width', w.toFixed(1));
  adaptor.setAttribute(svg, 'height', h.toFixed(1));
  adaptor.setAttribute(svg, 'x', px.toFixed(1));
  adaptor.setAttribute(svg, 'y', (y - h / 2).toFixed(1));
  adaptor.removeAttribute(svg, 'style');
  adaptor.setAttribute(svg, 'class', 'fl');
  return adaptor.outerHTML(svg);
}

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// text with $math$, **bold**, <b> allowed
function md(s) {
  s = s.replace(/\\\$/g, '\u0001');
  const parts = s.split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/);
  return parts.map(p => {
    if (p.startsWith('$$')) return tex(p.slice(2, -2), true);
    if (p.startsWith('$') && p.length > 1) return tex(p.slice(1, -1), false);
    return esc(p).replace(/&lt;(\/?b)&gt;/g, '<$1>').replace(/\u0001/g, '$').replace(/\[\[(.+?)\]\]/g, '<kbd>$1</kbd>');
  }).join('');
}

// ---------------- figures ----------------
let figN = 0;
const f1 = n => (+n).toFixed(1);
function Plot(x0, x1, y0, y1, W = 440, H = 290, p = 16) {
  const X = x => p + (x - x0) / (x1 - x0) * (W - 2 * p), Y = y => H - p - (y - y0) / (y1 - y0) * (H - 2 * p);
  const id = 'cp' + (++figN);
  const back = [], clip = [], front = [];
  const o = {
    X, Y, W, H,
    grid(sx = 1, sy = 1) { let s = ''; for (let x = Math.ceil(x0 / sx) * sx; x <= x1 + 1e-9; x += sx) s += `<line class="gr" x1="${f1(X(x))}" y1="${f1(Y(y0))}" x2="${f1(X(x))}" y2="${f1(Y(y1))}"/>`; for (let y = Math.ceil(y0 / sy) * sy; y <= y1 + 1e-9; y += sy) s += `<line class="gr" x1="${f1(X(x0))}" y1="${f1(Y(y))}" x2="${f1(X(x1))}" y2="${f1(Y(y))}"/>`; back.push(s); return o; },
    axes() { back.push(`<line class="ax" x1="${f1(X(x0))}" y1="${f1(Y(0))}" x2="${f1(X(x1))}" y2="${f1(Y(0))}"/><line class="ax" x1="${f1(X(0))}" y1="${f1(Y(y0))}" x2="${f1(X(0))}" y2="${f1(Y(y1))}"/>`); return o; },
    curve(fn, a, b, cls = 'cv', n = 160) { let d = ''; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = fn(x); d += (i ? 'L' : 'M') + f1(X(x)) + ' ' + f1(Y(y)); } clip.push(`<path class="${cls}" d="${d}"/>`); return o; },
    area(pts, cls = 'fillA') { clip.push(`<polygon class="${cls}" points="${pts.map(([x, y]) => f1(X(x)) + ',' + f1(Y(y))).join(' ')}"/>`); return o; },
    line(xa, ya, xb, yb, cls = 'cv') { clip.push(`<line class="${cls}" x1="${f1(X(xa))}" y1="${f1(Y(ya))}" x2="${f1(X(xb))}" y2="${f1(Y(yb))}"/>`); return o; },
    dot(x, y, open) { front.push(`<circle class="${open ? 'dotO' : 'dot'}" cx="${f1(X(x))}" cy="${f1(Y(y))}" r="4.5"/>`); return o; },
    tex(x, y, src, anchor, dx = 0, dy = 0) { front.push(texLabel(src, X(x) + dx, Y(y) + dy, anchor)); return o; },
    raw(s) { front.push(s); return o; },
    out(cap) { return fig(`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escAttr(cap)}"><defs><clipPath id="${id}"><rect x="${p}" y="${p}" width="${W - 2 * p}" height="${H - 2 * p}"/></clipPath></defs>${back.join('')}<g clip-path="url(#${id})">${clip.join('')}</g>${front.join('')}</svg>`, cap, W); },
  };
  return o;
}
function fig(svg, cap, W = 440) { return `<figure class="fig" style="max-width:${W}px">${svg}<figcaption>${md(cap)}</figcaption></figure>`; }
const L = (x1, y1, x2, y2, cls = 'ln') => `<line class="${cls}" x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}"/>`;
const T = texLabel;
function arc(cx, cy, r, a0, a1, cls = 'arc') {
  const p = a => [cx + r * Math.cos(a * Math.PI / 180), cy - r * Math.sin(a * Math.PI / 180)];
  const [xa, ya] = p(a0), [xb, yb] = p(a1);
  return `<path class="${cls}" d="M${f1(xa)} ${f1(ya)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 0 ${f1(xb)} ${f1(yb)}"/>`;
}
const pix = (W, H, body, cap) => fig(`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escAttr(cap)}">${body}</svg>`, cap, W);

const figs = {
  parabola() {
    const f = x => 0.5 * (x - 1) * (x - 5);
    return Plot(-1.5, 7.5, -3, 5).grid().axes().line(3, -3, 3, 5, 'dash').curve(f, -1.5, 7.5)
      .dot(1, 0).dot(5, 0).dot(3, -2).dot(0, 2.5)
      .tex(3, -2, String.raw`\text{vertex }(3,-2)`, 'start', 10, 12)
      .tex(1, 0, String.raw`x=1`, 'end', -8, 14).tex(5, 0, String.raw`x=5`, 'start', 8, 14)
      .tex(0, 2.5, String.raw`(0,\ 2.5)`, 'end', -9, -4)
      .tex(3, 4.4, String.raw`\text{axis }x=3`, 'start', 8, 0)
      .out(String.raw`$f(x)=\frac12(x-1)(x-5)=\frac12(x-3)^{2}-2$. Factored form gives the zeros, vertex form gives the minimum.`);
  },
  poly() {
    const f = x => 0.25 * (x + 2) * (x - 1) ** 2;
    return Plot(-3.6, 3.2, -1.6, 3.6).grid().axes().curve(f, -3.6, 3.2).dot(-2, 0).dot(1, 0)
      .tex(-2, 0, String.raw`\text{crosses at }x=-2`, 'middle', -8, 22)
      .tex(1, 0, String.raw`\text{touches at }x=1`, 'middle', 22, 22)
      .out(String.raw`$y=\frac14(x+2)(x-1)^{2}$. The single factor crosses the axis. The squared factor touches and turns.`);
  },
  transform() {
    return Plot(-1, 8.5, -1, 5).grid().axes().curve(x => Math.sqrt(Math.max(x, 0)), 0, 8.5, 'cv2').curve(x => Math.sqrt(Math.max(x - 2, 0)) + 1, 2, 8.5)
      .dot(0, 0).dot(2, 1).line(0, 0, 2, 0, 'dash').line(2, 0, 2, 1, 'dash')
      .tex(6.3, 2.05, String.raw`y=\sqrt{x}`, 'start', 0, 0).tex(4.2, 3.35, String.raw`y=\sqrt{x-2}+1`, 'end', 0, 0)
      .tex(1, 0, String.raw`2`, 'middle', 0, 12).tex(2, 0.5, String.raw`1`, 'start', 6, 0)
      .out(String.raw`$y=f(x-2)+1$ moves every point of $y=f(x)$ right 2 and up 1.`);
  },
  unitcircle() {
    const W = 460, H = 380, cx = 190, cy = 195, R = 135; let s = '';
    s += L(cx - R - 25, cy, cx + R + 25, cy, 'ax') + L(cx, cy - R - 25, cx, cy + R + 25, 'ax');
    s += `<circle class="cvf" cx="${cx}" cy="${cy}" r="${R}"/>`;
    const pt = a => [cx + R * Math.cos(a * Math.PI / 180), cy - R * Math.sin(a * Math.PI / 180)];
    const lab = { 30: [String.raw`\left(\tfrac{\sqrt3}{2},\ \tfrac12\right)`, String.raw`\tfrac{\pi}{6}`], 45: [String.raw`\left(\tfrac{\sqrt2}{2},\ \tfrac{\sqrt2}{2}\right)`, String.raw`\tfrac{\pi}{4}`], 60: [String.raw`\left(\tfrac12,\ \tfrac{\sqrt3}{2}\right)`, String.raw`\tfrac{\pi}{3}`] };
    for (const a of [30, 45, 60]) {
      const [x, y] = pt(a); s += L(cx, cy, x, y, 'ln2') + `<circle class="dot" cx="${f1(x)}" cy="${f1(y)}" r="4"/>`;
      const lp = { 30: [318, 128], 45: [298, 92], 60: [266, 56] }[a]; s += T(lab[a][0], lp[0], lp[1], 'start');
      const rr = R * 0.62; s += T(lab[a][1], cx + rr * Math.cos((a - 6) * Math.PI / 180), cy - rr * Math.sin((a - 6) * Math.PI / 180), 'middle', 13);
    }
    for (const [a, t, an, dx, dy] of [[0, '(1,0)', 'start', 8, 14], [90, '(0,1)', 'start', 8, -10], [180, '(-1,0)', 'end', -8, 14], [270, '(0,-1)', 'start', 8, 14]]) {
      const [x, y] = pt(a); s += `<circle class="dot" cx="${f1(x)}" cy="${f1(y)}" r="4"/>` + T(t, x + dx, y + dy, an);
    }
    s += T(String.raw`\text{II: }\sin>0`, cx - 62, cy - 55, 'middle', 12) + T(String.raw`\text{III: }\tan>0`, cx - 62, cy + 55, 'middle', 12) + T(String.raw`\text{IV: }\cos>0`, cx + 62, cy + 55, 'middle', 12);
    return pix(W, H, s, String.raw`Each point is $(\cos\theta,\ \sin\theta)$. Learn quadrant I and get the rest from reference angles and signs.`);
  },
  sinusoid() {
    const P = Math.PI, f = x => 2 * Math.sin(x) + 1;
    const p = Plot(-0.4, 4 * P + 0.4, -1.8, 4.6, 460, 280).axes().line(-0.4, 1, 4 * P + 0.4, 1, 'dash').curve(f, -0.4, 4 * P + 0.4);
    p.line(P / 2, 1, P / 2, 3, 'acc').line(P / 2, 3.6, 5 * P / 2, 3.6, 'acc').line(P / 2, 3.45, P / 2, 3.75, 'acc').line(5 * P / 2, 3.45, 5 * P / 2, 3.75, 'acc');
    return p.dot(P / 2, 3).dot(5 * P / 2, 3)
      .tex(P / 2, 2, String.raw`|a|`, 'start', 7, 0).tex(1.5 * P, 3.6, String.raw`\text{period}=\tfrac{2\pi}{|b|}`, 'middle', 0, -16)
      .tex(3.5 * P, 1, String.raw`y=d`, 'middle', 0, -13)
      .out(String.raw`$y=a\sin\big(b(x-c)\big)+d$ with amplitude $|a|$, midline $y=d$ and period $\frac{2\pi}{|b|}$.`);
  },
  limit() {
    return Plot(-1, 6.2, -0.6, 4.6).grid().axes().curve(x => 0.5 * x + 1.5, -1, 3).curve(x => 0.5 * x - 0.5, 3, 6.2)
      .dot(1, 2, true).dot(1, 3).dot(3, 3, true).dot(3, 1)
      .tex(1, 3, String.raw`f(1)=3`, 'start', 9, -10)
      .tex(1, 2, String.raw`\lim_{x\to1}f(x)=2`, 'start', 10, 16)
      .tex(3.3, 3.75, String.raw`\lim_{x\to3^{-}}f(x)=3`, 'start', 0, 0)
      .tex(3.5, 0.45, String.raw`\lim_{x\to3^{+}}f(x)=1`, 'start', 0, 0)
      .out(String.raw`At $x=1$ the limit is 2 even though $f(1)=3$. At $x=3$ the one-sided limits differ, so the limit does not exist.`);
  },
  secant() {
    const f = x => 0.25 * x * x + 0.5;
    return Plot(-0.3, 5.6, -0.4, 7.6).axes().curve(f, -0.3, 5.6).line(0, -0.5, 5.6, 6.5, 'acc').line(-0.3, 0.1, 4.5, 2.5, 'dash')
      .dot(1, 0.75).dot(4, 4.5)
      .tex(1, 0.75, String.raw`(a,\ f(a))`, 'start', 12, 28).tex(4, 4.5, String.raw`(b,\ f(b))`, 'end', -10, -8)
      .tex(4.6, 6.1, String.raw`\text{secant}`, 'end', -22, -4).tex(4.5, 2.5, String.raw`\text{tangent at }a`, 'start', -40, 16)
      .out(String.raw`The secant slope $\frac{f(b)-f(a)}{b-a}$ is the average rate of change. As $b\to a$ it becomes the tangent slope $f'(a)$.`);
  },
  area() {
    const pts = []; for (let i = 0; i <= 40; i++) { const x = i / 40; pts.push([x, x]); } for (let i = 40; i >= 0; i--) { const x = i / 40; pts.push([x, x * x]); }
    return Plot(-0.15, 1.45, -0.15, 1.75, 400, 290).axes().area(pts).curve(x => x, -0.15, 1.45, 'cv2').curve(x => x * x, -0.15, 1.45)
      .dot(0, 0).dot(1, 1)
      .tex(1.3, 1.3, String.raw`y=x`, 'start', 4, 12).tex(1.2, 1.44, String.raw`y=x^{2}`, 'end', -8, -6).tex(1, 1, String.raw`(1,1)`, 'start', 9, 6)
      .tex(0.62, 0.5, String.raw`\tfrac16`, 'middle', 0, 0)
      .out(String.raw`Area between the curves: $\int_{0}^{1}\left(x-x^{2}\right)dx=\frac16$.`);
  },
  parallel() {
    const W = 420, H = 280; let s = L(40, 90, 380, 90) + L(40, 200, 380, 200) + L(130, 30, 290, 260, 'ln');
    s += `<path class="ln" fill="none" d="M330 84l8 6-8 6M330 194l8 6-8 6"/>`;
    const A = [171.7, 90], B = [248.3, 200];
    const off = [[-30, -16], [16, -18], [-14, 20], [30, 18]];
    [A, B].forEach((P, k) => off.forEach(([dx, dy], i) => { s += T(String(k * 4 + i + 1), P[0] + dx, P[1] + dy, 'middle', 13); }));
    return pix(W, H, s, String.raw`Corresponding: 1 and 5, 2 and 6, 3 and 7, 4 and 8. Alternate interior: 3 and 6, 4 and 5. Same-side interior: 3 and 5, 4 and 6.`);
  },
  special() {
    const W = 440, H = 235; let s = '';
    s += `<polygon class="shape" points="30,195 150,195 150,75"/>` + `<path class="ln" fill="none" d="M138 195v-12h12"/>`;
    s += T('1', 90, 210, 'middle') + T('1', 160, 135, 'start') + T(String.raw`\sqrt2`, 78, 122, 'end') + T(String.raw`45^{\circ}`, 62, 184, 'start', 12) + T(String.raw`45^{\circ}`, 140, 108, 'end', 12);
    s += `<polygon class="shape" points="250,195 406,195 250,105"/>` + `<path class="ln" fill="none" d="M262 195v-12h-12"/>`;
    s += T(String.raw`\sqrt3`, 328, 210, 'middle') + T('1', 240, 150, 'end') + T('2', 336, 140, 'start') + T(String.raw`30^{\circ}`, 352, 185, 'start', 12) + T(String.raw`60^{\circ}`, 256, 127, 'start', 12);
    return pix(W, H, s, String.raw`Side ratios $1:1:\sqrt2$ and $1:\sqrt3:2$. Scale them to fit any $45$-$45$-$90$ or $30$-$60$-$90$ triangle.`);
  },
  dilation() {
    const p = Plot(-0.5, 9, -0.5, 7, 420, 330).grid().axes();
    for (const [x, y] of [[6, 2], [4, 6], [2, 2]]) p.line(0, 0, x, y, 'dash');
    return p.area([[1, 1], [3, 1], [2, 3]], 'shape').area([[2, 2], [6, 2], [4, 6]], 'shapeA').dot(0, 0)
      .tex(0.3, 3.4, String.raw`\text{preimage}`, 'start', 0, 0).tex(5.3, 4.5, String.raw`\text{image, }k=2`, 'start', 0, 0)
      .out(String.raw`Dilation about the origin with $k=2$: $(x,y)\to(2x,2y)$. Angles stay the same, lengths double, area is multiplied by 4.`);
  },
  similar() {
    const W = 440, H = 270; let s = `<polygon class="shape" points="200,30 60,235 380,235"/>` + L(144, 112, 272, 112, 'accl');
    s += T('A', 200, 16, 'middle') + T('B', 46, 240, 'end') + T('C', 394, 240, 'start') + T('D', 132, 108, 'end') + T('E', 284, 108, 'start');
    s += T('4', 160, 66, 'end') + T('6', 90, 175, 'end') + T('5', 208, 126, 'middle') + T(String.raw`BC=\,?`, 220, 250, 'middle');
    return pix(W, H, s, String.raw`$DE\parallel BC$ makes triangles $ADE$ and $ABC$ similar by AA, with scale factor $\frac{AB}{AD}=\frac{10}{4}$.`);
  },
  triangle() {
    const W = 440, H = 250; let s = `<polygon class="shape" points="50,205 380,205 265,45"/>`;
    s += T('A', 36, 212, 'end') + T('B', 394, 212, 'start') + T('C', 265, 30, 'middle') + T('c', 215, 221, 'middle') + T('a', 334, 118, 'start') + T('b', 146, 116, 'end');
    return pix(W, H, s, String.raw`Side $a$ is opposite angle $A$, and so on. $\frac{a}{\sin A}=\frac{b}{\sin B}=\frac{c}{\sin C}$ and $c^{2}=a^{2}+b^{2}-2ab\cos C$.`);
  },
  circle() {
    const W = 430, H = 310, cx = 175, cy = 160, R = 112; let s = `<circle class="cvf" cx="${cx}" cy="${cy}" r="${R}"/>`;
    const pt = a => [cx + R * Math.cos(a * Math.PI / 180), cy - R * Math.sin(a * Math.PI / 180)];
    const A = pt(200), B = pt(340), P = pt(90);
    s += L(cx, cy, A[0], A[1], 'accl') + L(cx, cy, B[0], B[1], 'accl') + L(P[0], P[1], A[0], A[1]) + L(P[0], P[1], B[0], B[1]);
    const tx = -0.342, ty = 0.94; s += L(B[0] - 75 * tx, B[1] - 75 * ty, B[0] + 60 * tx, B[1] + 60 * ty, 'ln');
    s += arc(cx, cy, 22, 200, 340, 'arcA') + T(String.raw`2\theta`, cx, cy + 36, 'middle');
    const aPA = Math.atan2(-(A[1] - P[1]), A[0] - P[0]) * 180 / Math.PI + 360, aPB = Math.atan2(-(B[1] - P[1]), B[0] - P[0]) * 180 / Math.PI + 360;
    s += arc(P[0], P[1], 30, aPA, aPB, 'arc') + T(String.raw`\theta`, P[0], P[1] + 44, 'middle');
    for (const q of [A, B, P, [cx, cy]]) s += `<circle class="dot" cx="${f1(q[0])}" cy="${f1(q[1])}" r="4"/>`;
    s += T('O', cx - 10, cy - 10, 'end') + T(String.raw`\text{tangent}\perp\text{radius}`, B[0] + 22, B[1] + 4, 'start', 12);
    return pix(W, H, s, String.raw`The inscribed angle $\theta$ is half the central angle $2\theta$ on the same arc. A tangent meets the radius at $90^{\circ}$.`);
  },
  cone() {
    const W = 440, H = 270; let s = `<ellipse class="shape" cx="150" cy="215" rx="95" ry="24"/>` + L(150, 30, 55, 215) + L(150, 30, 245, 215) + L(150, 30, 150, 215, 'dashl') + L(150, 215, 245, 215, 'dashl');
    s += `<path class="ln" fill="none" d="M150 203h12v12"/>`;
    s += T('h', 140, 130, 'end') + T('r', 198, 228, 'middle') + T('l', 208, 115, 'start');
    s += T(String.raw`V=\tfrac13\pi r^{2}h`, 285, 95, 'start', 15) + T(String.raw`l^{2}=r^{2}+h^{2}`, 285, 135, 'start', 15) + T(String.raw`\text{lateral area}=\pi rl`, 285, 175, 'start', 15);
    return pix(W, H, s, String.raw`Rotating a right triangle about one leg sweeps out this cone. Volume uses the height $h$. Lateral area uses the slant height $l$.`);
  },
  boxplot() {
    const W = 460, H = 190, X = v => 30 + (v - 10) * 8; let s = L(X(10), 150, X(60), 150, 'ax');
    for (let v = 10; v <= 60; v += 10) s += L(X(v), 146, X(v), 154, 'ax') + T(String(v), X(v), 168, 'middle', 12);
    s += `<rect class="shapeA" x="${X(20)}" y="70" width="${X(32) - X(20)}" height="44"/>` + L(X(25), 70, X(25), 114, 'accl') + L(X(12), 92, X(20), 92) + L(X(32), 92, X(46), 92) + L(X(12), 80, X(12), 104) + L(X(46), 80, X(46), 104);
    s += `<circle class="dot" cx="${X(56)}" cy="92" r="4.5"/>`;
    s += T(String.raw`\text{min}`, X(12), 56, 'middle', 12) + T(String.raw`Q_{1}`, X(20), 56, 'middle', 12) + T(String.raw`\text{median}`, X(26.5), 36, 'middle', 12) + T(String.raw`Q_{3}`, X(32), 56, 'middle', 12) + T(String.raw`\text{max}`, X(46), 56, 'middle', 12) + T(String.raw`\text{outlier}`, X(56), 56, 'middle', 12);
    s += L(X(25), 44, X(25), 68, 'dashl') + L(X(20), 126, X(32), 126, 'accl') + T(String.raw`\text{IQR}`, X(26), 137, 'middle', 11);
    return pix(W, H, s, String.raw`$Q_{1}=20$, median 25, $Q_{3}=32$. The upper fence is $32+1.5(12)=50$, so 56 is an outlier and the whisker stops at 46. The longer right side shows right skew.`);
  },
  scatter() {
    const pts = [[1, 2.2], [2, 2.1], [3, 3.9], [4, 3.6], [5, 5.6], [6, 8.2], [7, 6.1], [8, 7.9], [9, 7.8]];
    const p = Plot(-0.5, 10, -0.5, 10, 400, 300).axes().line(0, 1, 10, 9, 'acc').line(6, 5.8, 6, 8.2, 'dash');
    pts.forEach(([x, y]) => p.dot(x, y));
    return p.tex(6, 7, String.raw`\text{residual}=y-\hat{y}`, 'end', -8, -8).tex(0.6, 9.2, String.raw`\hat{y}=a+bx`, 'start', 0, 0)
      .out(String.raw`A residual is the vertical gap from a point to the line. Points above the line have positive residuals.`);
  },
  venn() {
    const W = 400, H = 240; let s = `<rect class="shape" x="20" y="20" width="360" height="200" rx="6"/><circle class="shapeA" cx="160" cy="120" r="78"/><circle class="shapeA" cx="240" cy="120" r="78"/>`;
    s += T('A', 105, 48, 'middle') + T('B', 295, 48, 'middle') + T(String.raw`A\cap B`, 200, 120, 'middle', 13) + T(String.raw`A\text{ only}`, 122, 120, 'middle', 12) + T(String.raw`B\text{ only}`, 280, 120, 'middle', 12) + T(String.raw`(A\cup B)'`, 345, 205, 'middle', 12);
    return pix(W, H, s, String.raw`Adding $P(A)$ and $P(B)$ counts the overlap twice, so subtract $P(A\cap B)$ once.`);
  },
  normal() {
    const f = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
    const band = (a, b) => { const pts = [[a, 0]]; for (let i = 0; i <= 40; i++) { const x = a + (b - a) * i / 40; pts.push([x, f(x)]); } pts.push([b, 0]); return pts; };
    const p = Plot(-3.7, 3.7, -0.22, 0.44, 460, 300).area(band(-3, 3), 'fill1').area(band(-2, 2), 'fill2').area(band(-1, 1), 'fill3').line(-3.7, 0, 3.7, 0, 'axc').curve(f, -3.7, 3.7);
    const labs = [String.raw`-3\sigma`, String.raw`-2\sigma`, String.raw`-\sigma`, String.raw`\mu`, String.raw`+\sigma`, String.raw`+2\sigma`, String.raw`+3\sigma`];
    for (let k = -3; k <= 3; k++) p.line(k, 0, k, -0.012, 'axc').tex(k, -0.04, labs[k + 3], 'middle', 0, 0);
    [[1, -0.09, '68\\%'], [2, -0.135, '95\\%'], [3, -0.18, '99.7\\%']].forEach(([k, y, t]) => { p.line(-k, y, k, y, 'acc').line(-k, y - 0.01, -k, y + 0.01, 'acc').line(k, y - 0.01, k, y + 0.01, 'acc').tex(k, y, t, 'start', 8, 0); });
    return p.out(String.raw`About 68% of values lie within $1\sigma$ of the mean, 95% within $2\sigma$ and 99.7% within $3\sigma$.`);
  },
};

// ---------------- html pieces ----------------
function rng(seed) { let a = seed >>> 0; const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { int: (lo, hi) => lo + Math.floor(f() * (hi - lo + 1)), pick: arr => arr[Math.floor(f() * arr.length)], shuffle: arr => { const x = arr.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; } }; }
const hash = s => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);
function validQ(q) { if (q.type === 'num') return Number.isFinite(q.ans); if (q.type === 'grid') return q.rows.length === q.ans.length; if (q.type === 'drop') return q.ans >= 0; if (new Set(q.opts).size !== q.opts.length) return false; return q.type === 'multi' ? q.ans.length > 0 : q.ans >= 0; }
let nVersions = 0;
function versions(q0, id) {
  const out = [q0], seen = new Set([q0.stem + (q0.opts || []).join('|') + (q0.html || '')]);
  const add = (make, k) => { for (let t = 0; t < 40; t++) { const q = make(rng(hash(id) + k * 1000 + t)); const key = q.stem + (q.opts || []).join('|') + (q.html || ''); if (validQ(q) && !seen.has(key)) { seen.add(key); out.push(q); return; } } throw new Error('no fresh variant for ' + id); };
  if (gens[id]) for (let k = 1; k <= 4; k++) add(gens[id], k);
  else if (variants[id]) variants[id].forEach((v, k) => typeof v === 'function' ? add(v, k + 1) : (out.push(v), validQ(v) || (() => { throw new Error('bad variant ' + id); })()));
  else throw new Error('no variants for ' + id);
  nVersions += out.length; return out;
}
function oneQ(q, id, hidden, test) {
  const head = { multi: 'Select all that apply', num: 'Numeric entry', one: 'Select one answer', grid: 'Select one in each row', drop: 'Choose from the menu' }[q.type];
  const L = i => String.fromCharCode(65 + i);
  let body = '', ans, key;
  const chk = test ? '' : '<button class="btn check" type="button">Check</button>';
  if (q.type === 'num') {
    body = `<div class="numrow"><label for="in-${id}">Answer</label><input class="numin" id="in-${id}" type="text" autocomplete="off" placeholder="number or fraction, e.g. 7/16">${chk}</div>`;
    ans = q.ans; key = md('$' + (q.ansTex || String(q.ans).replace(/\B(?=(\d{3})+(?!\d))/g, '{,}')) + '$');
  } else if (q.type === 'grid') {
    body = `<div class="tblwrap"><table class="gridq"><thead><tr><th></th>${q.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${q.rows.map((rw, i) => `<tr><th>${md(rw)}</th>${q.cols.map((c, j) => `<td><input type="radio" name="q-${id}-r${i}" id="q-${id}-r${i}-${j}" value="${j}" aria-label="${escAttr(c)}"></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    ans = q.ans.join(','); key = q.ans.map(j => esc(q.cols[j])).join(', ');
  } else if (q.type === 'drop') {
    body = `<p class="dropline"><label for="sel-${id}">${esc(q.pre)}</label> <select id="sel-${id}" class="dropsel"><option value="">Select</option>${q.opts.map((o, i) => `<option value="${i}">${esc(o)}</option>`).join('')}</select> ${esc(q.post)}</p>`;
    ans = q.ans; key = esc(q.opts[q.ans]);
  } else {
    const t = q.type === 'multi' ? 'checkbox' : 'radio';
    body = '<div class="opts">' + q.opts.map((o, i) => `<label class="opt"><input type="${t}" name="q-${id}" id="q-${id}-${i}" value="${i}"><span class="optl">${L(i)}</span><span class="optt">${md(o)}</span></label>`).join('') + '</div>' + (q.type === 'multi' && !test ? `<div class="numrow">${chk}</div>` : '');
    ans = Array.isArray(q.ans) ? q.ans.join(',') : q.ans; key = (Array.isArray(q.ans) ? q.ans : [q.ans]).map(L).join(', ');
  }
  return `<div class="q${test ? ' tq' : ''}" data-type="${q.type}" data-ans="${ans}"${test ? ` data-sub="${test.sub}" data-teach="${q.teach ? 1 : 0}"` : ''}${hidden ? ' hidden' : ''}>
  <div class="qhead">${test ? '<span class="qnum"></span>' : ''}<span class="qkind">${head}</span>${q.teach ? '<span class="qkind tk">Teaching task</span>' : ''}</div>
  ${q.html || ''}<p class="qstem">${md(q.stem)}</p>${body}
  <p class="verdict" aria-live="polite"></p>
  <div class="why" hidden><b>Answer: ${key}.</b> ${md(q.why)}</div></div>`;
}
function question(q, id) {
  const vs = versions(q, id), label = gens[id] ? 'Try with new numbers' : 'Try another version';
  return `<div class="qset" data-qid="${id}">${vs.map((v, k) => oneQ(v, id + 'v' + k, k > 0)).join('')}
  <div class="qact"><button class="btn again" type="button">${label}</button><span class="vcount"></span></div></div>`;
}

function lessonBox(id) { const l = lessons[id]; if (!l) throw new Error('no lesson ' + id);
  return `<details class="lesson"><summary><span class="lbtn">Teach me this</span><span class="lhint">The idea in plain words, then one problem solved step by step</span></summary><div class="lbody"><p class="lidea">${md(l.idea)}</p><p class="lprob"><b>Work through it</b> ${md(l.prob)}</p><ol class="lsteps">${l.steps.map(s => `<li hidden>${md(s)}</li>`).join('')}</ol><button class="btn lnext" type="button">Show the first step</button></div></details>`; }
function card(t) {
  return `<article class="card" id="t-${t.id}" data-cat="${t.cat}" data-id="${t.id}">
  <header class="chead"><div><span class="code">${t.code}</span><h3>${esc(t.t)}</h3></div>
  <label class="rev"><input type="checkbox" class="revbox" id="rev-${t.id}" data-id="${t.id}"><span>Reviewed</span></label></header>
  ${lessonBox(t.id)}<div class="cbody"><div class="ccol">
  <h4>What to know</h4><ul class="know">${t.know.map(k => `<li>${md(k)}</li>`).join('')}</ul>
  ${t.html || ''}
  <div class="ex"><h4>Worked example</h4><p class="exq">${md(t.ex.q)}</p><p class="exa">${md(t.ex.a)}</p></div>
  <p class="trap"><b>Watch for</b> ${md(t.trap)}</p>
  ${calcBox(t.id)}
  </div>${t.fig ? `<div class="fcol">${figs[t.fig]()}</div>` : ''}</div>
  <div class="qwrap"><h4>Exam-style check</h4>${question(t.q, t.id)}</div></article>`;
}

const byId = Object.fromEntries(topics.map(t => [t.id, t]));
let guide = '';
for (const c of cats.filter(c => c.id !== 'c5')) {
  const ts = topics.filter(t => t.cat === c.id);
  let groups = [...new Set(ts.map(t => t.group))];
  guide += `<section class="catsec" data-cat="${c.id}"><div class="cathead"><h2>${c.code}. ${esc(c.name)}</h2><p>${c.share} of the test</p></div>
  <nav class="jump" aria-label="Subtopics">${ts.map(t => `<a href="#" data-go="${t.id}"><span>${t.code}</span> ${esc(t.t)}</a>`).join('')}</nav>`;
  for (const g of groups) guide += (groups.length > 1 ? `<h2 class="grp">${esc(g)}</h2>` : '') + ts.filter(t => t.group === g).map(card).join('');
  guide += '</section>';
}
guide += `<section class="catsec" data-cat="c5"><div class="cathead"><h2>Tasks of Teaching Mathematics</h2><p>About 25% of all questions, spread across every content area</p></div>
<article class="card" id="t-T" data-cat="c5" data-id="T"><header class="chead"><div><span class="code">T</span><h3>How these questions work</h3></div>
<label class="rev"><input type="checkbox" class="revbox" id="rev-T" data-id="T"><span>Reviewed</span></label></header>
<div class="cbody"><div class="ccol">${teach.intro.map(p => `<p>${md(p)}</p>`).join('')}<dl class="kinds">${teach.kinds.map(k => `<dt>${esc(k.t)}</dt><dd>${md(k.d)}</dd>`).join('')}</dl>
<p class="trap"><b>Watch for</b> Options that are true statements but do not do the job asked. Reread the task: expose a misconception, give a counterexample, or judge the reasoning.</p>${calcBox('T')}</div></div>
<div class="qwrap"><h4>Exam-style checks</h4>${teach.qs.map(q => question(q, q.id)).join('')}</div></article></section>`;

const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const planHtml = plan.map(w => `<section class="week" data-cat="${w.c}"><div class="wkhead"><span class="wkn">Week ${w.wk}</span><span class="wkdate" data-weekdate="${w.wk}"></span><h2>${esc(w.title)}</h2><p>${esc(w.goal)}</p></div>
<ol class="days">${w.days.map((d, i) => `<li class="day"><label class="daychk"><input type="checkbox" class="daybox" id="day-${w.wk}-${i + 1}" data-day="w${w.wk}s${i + 1}"><span class="dn">Session ${i + 1}</span></label>
<div class="dmain"><p class="dt">${esc(d.t)}${d.tests ? ' <span class="tag">Practice test</span>' : ''}</p>
${d.tests ? '<p class="dlinks"><a href="#tests" data-tab-go="tests">Open practice tests</a></p>' : ''}${d.ids ? `<p class="dlinks">${d.ids.map(i2 => `<a href="#" data-go="${i2}">${i2 === 'T' ? 'Teaching tasks' : byId[i2].code}</a>`).join('')}</p>` : ''}</div><span class="mins">${d.mins} min</span></li>`).join('')}</ol></section>`).join('');

const memHtml = memorize.map(([h, fs_]) => `<div class="mem"><h3>${esc(h)}</h3><ul>${fs_.map(f => `<li>${md(f)}</li>`).join('')}</ul></div>`).join('');

const counts = Object.fromEntries(cats.map(c => [c.id, c.id === 'c5' ? 1 : topics.filter(t => t.cat === c.id).length]));
const chips = cats.map(c => `<button class="chip" type="button" data-cat="${c.id}"><span class="cc">${c.code}</span><span class="cn">${esc(c.name)}</span><span class="cp" data-prog="${c.id}">0/${counts[c.id]}</span></button>`).join('');

// ---------------- practice tests ----------------
const SUBS = [['IA', 'Number & Quantity'], ['IB', 'Algebra'], ['IIA', 'Functions'], ['IIB', 'Calculus'], ['III', 'Geometry'], ['IV', 'Statistics & Probability']];
const subOf = id => id.replace(/\d+$/, '');
const fresh = (make, seed) => { for (let t = 0; t < 60; t++) { const q = make(rng(seed + t * 7919)); if (validQ(q)) return q; } throw new Error('no valid q'); };
const bankQ = (id, seed) => fresh(bank[id], seed);
const guideQ = (id, seed) => { if (gens[id]) return fresh(gens[id], seed); const v = variants[id], x = v[seed % v.length]; return typeof x === 'function' ? fresh(x, seed) : x; };
const interleave = (a, b2) => { const o = []; for (let i = 0; i < Math.max(a.length, b2.length); i++) { if (a[i]) o.push(a[i]); if (b2[i]) o.push(b2[i]); } return o; };
const tb = s => teachBank.filter(x => x.sub === s);
const poolT = { IA: interleave(tb('IA'), [variants.T3[0], variants.T3[2], variants.T2[1], variants.T2[2]]), IB: interleave(tb('IB'), [variants.T1[0], variants.T2[0], variants.T1[1], variants.T3[1], variants.T1[2]]), IIA: tb('IIA'), IIB: tb('IIB'), III: tb('III'), IV: tb('IV') };
const topicsOf = s => topics.filter(t => subOf(t.id) === s).map(t => t.id);
function fullTest(f) {
  const out = [], nT = { IA: 3, IB: 4, IIA: 2, IIB: 2, III: 2, IV: 2 }, nX = { IA: 0, IB: 0, IIA: 2, IIB: 0, III: 1, IV: 3 }, R = rng(4242 + f);
  for (const [s] of SUBS) {
    const ids = topicsOf(s);
    ids.forEach((id, i) => out.push({ sub: s, q: (i + f) % 2 === 0 || id === 'IA1' || id === 'IIA5' ? bankQ(id, 100 * f + i) : guideQ(id, 500 * f + i + 3) }));
    R.shuffle(ids).slice(0, nX[s]).forEach((id, i) => out.push({ sub: s, q: (ids.indexOf(id) + f) % 2 === 0 ? guideQ(id, 900 * f + i + 11) : bankQ(id, 1300 * f + i) }));
    poolT[s].slice((f - 1) * nT[s], f * nT[s]).forEach(q => out.push({ sub: s, q }));
  }
  return R.shuffle(out);
}
function sectionTest(s, f) {
  const ids = topicsOf(s), nG = { IA: 4, IB: 4, IIA: 4, IIB: 3, III: 3, IV: 5 }[s], R = rng(77 * f + s.length * 13 + s.charCodeAt(1)), out = [];
  ids.forEach((id, i) => out.push({ sub: s, q: bankQ(id, 2000 * f + i * 17 + 5) }));
  for (let i = 0; i < nG; i++) { const id = ids[(i * 2 + (f - 1)) % ids.length]; out.push({ sub: s, q: guideQ(id, 3000 * f + i * 29 + 1) }); }
  const p = poolT[s]; [p[(f - 1) * 2 % p.length], p[((f - 1) * 2 + 1) % p.length]].forEach(q => out.push({ sub: s, q }));
  return R.shuffle(out);
}
const tests = [{ id: 'full1', title: 'Full practice test 1', kind: 'full', qs: fullTest(1), mins: 180 }, { id: 'full2', title: 'Full practice test 2', kind: 'full', qs: fullTest(2), mins: 180 }];
for (const [s, name] of SUBS) for (const f of [1, 2]) { const qs = sectionTest(s, f); tests.push({ id: `sec-${s}-${f}`, title: `${name}: form ${'AB'[f - 1]}`, kind: 'sec', sub: s, name, form: 'AB'[f - 1], qs, mins: Math.round(qs.length * 2.73) }); }
for (const t of tests) { if (t.kind === 'full' && t.qs.length !== 66) throw new Error('full test has ' + t.qs.length); const nt = t.qs.filter(x => x.q.teach).length; console.log(t.id, t.qs.length, 'q', t.mins, 'min', 'teach', nt, 'types', [...new Set(t.qs.map(x => x.q.type))].join('/')); }
const testsHtml = tests.map(t => `<section class="testset" data-test="${t.id}" data-mins="${t.mins}" data-title="${escAttr(t.title)}" hidden>${t.qs.map((x, i) => oneQ(x.q, t.id + 'q' + i, true, { sub: x.sub })).join('')}</section>`).join('');
const lobbyCard = t => `<div class="tcard" data-kind="${t.kind}"${t.sub ? ` data-cat="${{ IA: 'c1', IB: 'c1', IIA: 'c2', IIB: 'c2', III: 'c3', IV: 'c4' }[t.sub]}"` : ''}><h3>${esc(t.kind === 'full' ? t.title : 'Form ' + t.form)}</h3><p class="tmeta">${t.qs.length} questions · ${t.mins} minutes</p><p class="tlast" data-last="${t.id}">Not taken yet</p><button class="btn start" type="button" data-start="${t.id}">Start</button></div>`;
const lobbyHtml = `<h2 class="sech" style="margin-top:0">Full-length tests</h2><p class="secp">66 questions in 180 minutes, with the real test's category split, about a quarter teaching-task questions, and every question format. No feedback until you submit.</p><div class="tgrid">${tests.filter(t => t.kind === 'full').map(lobbyCard).join('')}</div>
<h2 class="sech">Section tests</h2><p class="secp">One content area at a time, at the same pace per question. Each has two forms with different questions and numbers.</p>${SUBS.map(([s, name]) => `<div class="secrow"><h3 class="sname">${esc(name)}</h3><div class="tgrid">${tests.filter(t => t.sub === s).map(lobbyCard).join('')}</div></div>`).join('')}`;
const SUBNAMES = JSON.stringify(Object.fromEntries(SUBS));

const tpl = fs.readFileSync(__dirname + '/template.html', 'utf8');
const out = tpl.replace('<!--GUIDE-->', () => guide).replace('<!--PLAN-->', () => planHtml).replace('<!--MEM-->', () => memHtml).replace('<!--CHIPS-->', () => chips)
  .replace('<!--SKILLS-->', () => skills.map(([h, t]) => `<tr><th>${esc(h)}</th><td>${md(t)}</td></tr>`).join(''))
  .replace('<!--TESTS-->', () => testsHtml).replace('<!--LOBBY-->', () => lobbyHtml).replace('/*SUBNAMES*/', () => SUBNAMES)
  .replace('/*COUNTS*/', () => JSON.stringify(counts));
const cache = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="0" height="0" style="position:absolute" aria-hidden="true">' + adaptor.outerHTML(svgJax.fontCache.getCache()) + '</svg>';
const out2 = out.replace('<!--CACHE-->', () => cache);
fs.writeFileSync(__dirname + '/index.html', out2);
console.log('ok', mathCount, 'formulas', (out.length / 1024).toFixed(0) + ' KB', 'question sets', topics.length + teach.qs.length, 'versions', nVersions);
