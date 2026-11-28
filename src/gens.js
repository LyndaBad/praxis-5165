// "Try with new numbers": generators (random numbers) and hand-written alternates.
const r = String.raw;
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
function frac(n, d) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? String(n) : (n < 0 ? '-' : '') + r`\dfrac{${Math.abs(n)}}{${d}}`; }
const sg = n => n < 0 ? `-${-n}` : `+${n}`;
const sgz = n => n === 0 ? '' : sg(n);
const lin = c => c === 0 ? 'x' : `x${sg(c)}`;
function poly(cs) {
  const n = cs.length - 1; let s = '';
  cs.forEach((c, i) => { if (!c) return; const p = n - i, v = p === 0 ? '' : p === 1 ? 'x' : `x^{${p}}`, m = Math.abs(c); s += (s ? (c < 0 ? '-' : '+') : (c < 0 ? '-' : '')) + ((m === 1 && p > 0 ? '' : m) + v); });
  return s || '0';
}
const cx = (re, im) => `${re}${im < 0 ? '-' : '+'}${Math.abs(im)}i`;
const big = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '{,}');
const bigT = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
function piT(n, d) { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? (n === 1 ? r`\pi` : r`${n}\pi`) : r`\dfrac{${n === 1 ? '' : n}\pi}{${d}}`; }
function slopeX(n, d) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); n /= g; d /= g; if (d === 1) return n === 1 ? 'x' : n === -1 ? '-x' : `${n}x`; return (n < 0 ? '-' : '') + r`\dfrac{${Math.abs(n)}}{${d}}x`; }
function mc(R, correct, wrong) { const o = R.shuffle([correct, ...wrong].map((t, i) => ({ t, ok: i === 0 }))); return { opts: o.map(x => x.t), ans: o.findIndex(x => x.ok) }; }
function ms(R, items) { const o = R.shuffle(items); return { opts: o.map(x => x.t), ans: o.map((x, i) => x.ok ? i : -1).filter(i => i >= 0) }; }
const L4 = i => 'ABCD'[i];

const gens = {
  IA1: R => {
    const T = ['The sum of a rational number and an irrational number', 'The product of a nonzero rational number and an irrational number', 'The difference of an irrational number and a rational number', 'An irrational number divided by a nonzero rational number'];
    const F = [['The product of two irrational numbers', r`$\sqrt2\cdot\sqrt2=2$`], ['The sum of two irrational numbers', r`$\sqrt2+(-\sqrt2)=0$`], ['The square of an irrational number', r`$(\sqrt3)^{2}=3$`], ['The quotient of two irrational numbers', r`$\dfrac{\sqrt8}{\sqrt2}=2$`]];
    const nt = R.int(1, 3), ts = R.shuffle(T).slice(0, nt), fs = R.shuffle(F).slice(0, 4 - nt);
    return { type: 'multi', stem: r`Which of the following is always an irrational number? Select <b>all</b> that apply.`, ...ms(R, [...ts.map(t => ({ t, ok: true })), ...fs.map(f => ({ t: f[0], ok: false }))]),
      why: `Counterexamples rule out the rest: ${fs.map(f => f[1]).join(' and ')}. Adding, subtracting, multiplying or dividing an irrational number by a nonzero rational number always stays irrational.` };
  },
  IA2: R => {
    const [a, b, c] = R.pick([[6, 2, 4], [8, 3, 4], [9, 4, 6], [6, 4, 3], [9, 2, 6], [8, 3, 6]]), k = a * b / c; let m, n, p, e;
    do { m = R.int(5, 9); n = -R.int(1, 4); p = R.int(1, 3); e = m + n - p; } while (e < 1 || e > 4);
    return { type: 'num', stem: r`What is the value of $\dfrac{\left(${a}\times10^{${m}}\right)\left(${b}\times10^{${n}}\right)}{${c}\times10^{${p}}}$?`, ans: k * 10 ** e,
      why: r`$\dfrac{${a * b}\times10^{${m + n}}}{${c}\times10^{${p}}}=${k}\times10^{${e}}=${big(k * 10 ** e)}$.` };
  },
  IA3: R => {
    const g = R.pick([1.5, 2, 3, 4, 4.5]), f = n => 'About ' + (n >= 100 ? Math.round(n) : n >= 10 ? n.toFixed(1) : n.toFixed(2));
    return { type: 'one', stem: `A tank fills at ${g} gallons per minute. One gallon is about 3.785 liters. What is the fill rate in liters per hour?`,
      ...mc(R, f(g * 3.785 * 60), [f(g * 3.785 / 60), f(g / 3.785 * 60), f(g * 3.785)]), why: r`$${g}\times3.785\times60\approx${Math.round(g * 3.785 * 60)}$ liters per hour. Multiply by 60 because an hour holds 60 minutes.` };
  },
  IA4: R => {
    let a, b; do { a = R.int(2, 6); b = R.int(2, 5); } while (a === b); const s = R.pick([1, -1]);
    return { type: 'one', stem: r`Which of the following is equal to $(${a}${s < 0 ? '-' : '+'}${b}i)^{2}$?`,
      ...mc(R, `$${cx(a * a - b * b, 2 * s * a * b)}$`, [`$${cx(a * a + b * b, 2 * s * a * b)}$`, `$${cx(a * a - b * b, -2 * s * a * b)}$`, `$${cx(a * a, s * b * b)}$`]),
      why: r`$${a * a}${s < 0 ? '-' : '+'}${2 * a * b}i+${b * b}i^{2}=${a * a}${s < 0 ? '-' : '+'}${2 * a * b}i-${b * b}=${cx(a * a - b * b, 2 * s * a * b)}$.` };
  },
  IB1: R => {
    const a = R.pick([2, 3, -2, -3]), h = R.pick([-4, -3, -2, -1, 1, 2, 3, 4]), j = R.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4]), k = a * j, c = a * h * h + k, w = a > 0 ? 'minimum' : 'maximum';
    return { type: 'one', stem: r`Which form of $f(x)=${poly([a, -2 * a * h, c])}$ reveals the ${w} value of $f$ without further work?`,
      ...mc(R, r`$${a}(${lin(-h)})^{2}${sg(k)}$`, [r`$${a}\left(${poly([1, -2 * h, h * h + j])}\right)$`, r`$${a}x(${lin(-2 * h)})${sgz(c)}$`, r`$x(${poly([a, -2 * a * h])})${sgz(c)}$`]),
      why: r`Vertex form $a(x-h)^{2}+k$ shows the ${w} $k=${k}$ at $x=${h}$. All four forms are equivalent, but only this one displays it.` };
  },
  IB2: R => {
    const F = R.pick([20, 30, 35, 45]), rr = R.pick([0.05, 0.1, 0.15, 0.2]), N = R.pick([100, 200, 300]), B = F + Math.round(rr * N), rt = rr.toFixed(2);
    return { type: 'one', stem: r`A plan costs \$${F} per month plus \$${rt} per text. Mia will spend no more than \$${B} this month. Which inequality gives the number of texts $t$ she can send?`,
      ...mc(R, `$${F}+${rt}t\\le${B}$`, [`$${F}t+${rt}\\le${B}$`, `$${F}+${rt}t\\ge${B}$`, `$${rt}t\\le${B}+${F}$`]),
      why: r`Fixed cost plus cost per text, and "no more than" means $\le$. Solving gives $t\le${N}$.` };
  },
  IB3: R => {
    const m = R.int(2, 9), s = R.pick([1, -1]);
    return { type: 'num', stem: r`For what value of $k$ does $x^{2}${sg(2 * m * s)}x+k=0$ have exactly one real solution?`, ans: m * m,
      why: r`Set the discriminant to zero: $${4 * m * m}-4k=0$, so $k=${m * m}$.` };
  },
  IB4: R => {
    const a = R.int(2, 5), b = R.int(2, 7), c = R.pick([6, 8, 10, 12, 15]), m = R.int(2, 4);
    return { type: 'one', stem: r`The system $${a}x+${b}y=${c}$ and $${m * a}x+${m * b}y=k$ has infinitely many solutions. What is $k$?`,
      ...mc(R, `$${m * c}$`, [`$${c}$`, `$${(m + 1) * c}$`, `Any value except $${m * c}$`]),
      why: r`The second equation must be exactly ${m} times the first, so $k=${m * c}$. Any other $k$ gives parallel lines and no solution.` };
  },
  IB5: R => {
    const v = R.pick([48, 64, 80, 96]), a = R.pick([0, 1]), b = R.pick([2, 3]), h = t => -16 * t * t + v * t;
    return { type: 'num', stem: r`A ball's height in feet is $h(t)=-16t^{2}+${v}t$. What is the average rate of change of $h$, in feet per second, from $t=${a}$ to $t=${b}$?`, ans: (h(b) - h(a)) / (b - a),
      why: r`$h(${a})=${h(a)}$ and $h(${b})=${h(b)}$, so $\dfrac{${h(b)}-${h(a) < 0 ? `(${h(a)})` : h(a)}}{${b}-${a}}=${(h(b) - h(a)) / (b - a)}$.` };
  },
  IB6: R => {
    const c = R.pick([{ v: 'n', lead: 'A repair costs', tail: 'hours of labor', rate: 'The cost per hour of labor', fixed: 'The cost when no labor hours are charged', cnt: 'The number of hours that cost', one: 'The total cost of a one-hour repair' },
      { v: 'm', lead: 'A taxi ride costs', tail: 'miles', rate: 'The cost per mile', fixed: 'The cost before any miles are driven', cnt: 'The number of miles that cost', one: 'The total cost of a one-mile ride' },
      { v: 'm', lead: 'A gym membership costs', tail: 'months', rate: 'The cost per month', fixed: 'The one-time fee paid before any months are charged', cnt: 'The number of months that cost', one: 'The total cost of one month' }]);
    const rate = R.pick([3, 15, 35, 45, 60]), F = R.pick([20, 40, 75, 120]), askRate = R.pick([true, false]), n = askRate ? rate : F, o = askRate ? F : rate;
    return { type: 'one', stem: r`${c.lead} $C=${rate}${c.v}+${F}$ dollars for $${c.v}$ ${c.tail}. What does ${n} represent?`,
      ...mc(R, askRate ? c.rate : c.fixed, [askRate ? c.fixed : c.rate, r`${c.cnt} \$${o}`, c.one]),
      why: askRate ? `It is the slope: the cost added for each extra unit. The ${F} is the fixed charge.` : `It is the $y$-intercept: the charge when $${c.v}=0$. The ${rate} is the rate.` };
  },
  IB7: R => {
    const a = R.pick([-3, -2, -1, 1, 2, 3]), cs = [1, R.int(-4, 4), R.int(-5, 5), R.int(-6, 6)], rem = cs.reduce((s, c) => s * a + c, 0);
    return { type: 'num', stem: r`What is the remainder when $${poly(cs)}$ is divided by $${lin(-a)}$?`, ans: rem,
      why: r`By the remainder theorem, evaluate at $x=${a}$: $p(${a})=${rem}$.` };
  },
  IB8: R => {
    let a, b; do { a = R.int(2, 6); b = R.int(1, 5); } while (a === b);
    return { type: 'one', stem: r`Which expression is equivalent to $\dfrac{${poly([1, 0, -a * a])}}{${poly([1, a - b, -a * b])}}$ for all $x$ where both are defined?`,
      ...mc(R, r`$\dfrac{${lin(-a)}}{${lin(-b)}}$`, [r`$\dfrac{${lin(a)}}{${lin(-b)}}$`, r`$\dfrac{${lin(-a)}}{${lin(b)}}$`, `$${frac(a, b)}$`]),
      why: r`$\dfrac{(${lin(-a)})(${lin(a)})}{(${lin(a)})(${lin(-b)})}=\dfrac{${lin(-a)}}{${lin(-b)}}$. Only the common factor $(${lin(a)})$ cancels.` };
  },
  IB9: R => {
    const a = R.int(2, 7), k = R.int(2, 4);
    return { type: 'one', stem: r`What is the solution set of $\dfrac{x}{x-${a}}=\dfrac{${a}}{x-${a}}+${k}$?`,
      ...mc(R, 'There is no solution', [r`$\{${a}\}$`, r`$\{-${a}\}$`, r`$\{0,${a}\}$`]),
      why: r`Multiplying by $(x-${a})$ gives $x=${a}+${k}(x-${a})$, so $x=${a}$. That value makes the denominators zero, so it is extraneous.` };
  },
  IIA1: R => {
    const a = R.int(2, 9), t = R.pick([0, 1, 2, 3]);
    const [f, th, ok, why] = [[r`\ln(${a}-x)`, a, '<', r`The argument must be positive: $${a}-x>0$.`], [r`\ln(x+${a})`, -a, '>', r`The argument must be positive: $x+${a}>0$.`], [r`\sqrt{x-${a}}`, a, r`\ge`, r`The radicand cannot be negative: $x-${a}\ge0$.`], [r`\sqrt{${a}-x}`, a, r`\le`, r`The radicand cannot be negative: $${a}-x\ge0$.`]][t];
    return { type: 'one', stem: r`What is the domain of $g(x)=${f}$?`, ...mc(R, `$x${ok}${th}$`, ['<', '>', r`\ge`, r`\le`].filter(o => o !== ok).map(o => `$x${o}${th}$`)), why };
  },
  IIA2: R => {
    const P = [[r`x^{3}-x`, 'odd'], [r`\sin x`, 'odd'], [r`x^{5}`, 'odd'], [r`x^{3}+2x`, 'odd'], [r`\tan x`, 'odd'], [r`\dfrac1x`, 'odd'], [r`\cos x`, 'even'], [r`x^{2}+1`, 'even'], [r`|x|`, 'even'], [r`x^{4}-x^{2}`, 'even'], [r`x^{3}+1`, 'neither'], [r`e^{x}`, 'neither'], [r`x^{2}+x`, 'neither']];
    const want = R.pick(['odd', 'even']); let pick;
    do { pick = R.shuffle(P).slice(0, 4); } while (pick.every(p => p[1] === want) || pick.every(p => p[1] !== want));
    return { type: 'multi', stem: `Which of the following functions are ${want}? Select <b>all</b> that apply.`, opts: pick.map(p => `$f(x)=${p[0]}$`), ans: pick.map((p, i) => p[1] === want ? i : -1).filter(i => i >= 0),
      why: r`Replace $x$ with $-x$. Even: $f(-x)=f(x)$. Odd: $f(-x)=-f(x)$. ` + pick.map((p, i) => `${L4(i)} is ${p[1]}`).join(', ') + '.' };
  },
  IIA3: R => {
    const a1 = R.pick([2, 3, 4, 5, 6]), q = R.pick([2, 3]), k = R.pick([3, 4]), ak = a1 * q ** (k - 1);
    return { type: 'one', stem: r`A geometric sequence has $a_{1}=${a1}$ and $a_{${k}}=${ak}$. Which rule defines it?`,
      ...mc(R, r`$a_{n}=${a1}\cdot${q}^{\,n-1}$`, [r`$a_{n}=${a1}\cdot${q}^{\,n}$`, r`$a_{n}=${a1}\cdot${q ** (k - 1)}^{\,n-1}$`, r`$a_{n}=${a1}+${ak - a1}(n-1)$`]),
      why: r`$${a1}r^{${k - 1}}=${ak}$ gives $r^{${k - 1}}=${q ** (k - 1)}$, so $r=${q}$.` };
  },
  IIA4: R => {
    const a = R.int(2, 9), s = R.pick([1, -1]);
    return { type: 'one', stem: r`Let $f(x)=\sqrt{x}$ and $g(x)=${lin(-s * a)}$. What is the domain of $f(g(x))$?`,
      ...mc(R, r`$x\ge${s * a}$`, [r`$x\ge0$`, r`$x\ge${-s * a}$`, 'All real numbers']), why: r`$f(g(x))=\sqrt{${lin(-s * a)}}$ needs $${lin(-s * a)}\ge0$.` };
  },
  IIA5: R => {
    const c = R.pick([{ s: `A car's value after $t$ years is`, n: 'The car', q: 'of its value', money: true, P: [18000, 24000, 32000], grow: false }, { s: `A town's population after $t$ years is`, n: 'The town', q: 'of its population', money: false, P: [12000, 45000, 80000], grow: R.pick([true, false]) }, { s: `An account balance after $t$ years is`, n: 'The account', q: 'of its balance', money: true, P: [1500, 4000, 9000], grow: true }]);
    const b = c.grow ? R.pick([1.03, 1.05, 1.08, 1.12]) : R.pick([0.75, 0.8, 0.9, 0.94]), pct = Math.round(Math.abs(b - 1) * 100), verb = c.grow ? 'gains' : 'loses', P = R.pick(c.P);
    return { type: 'one', stem: r`${c.s} $${c.money ? 'V' : 'P'}=${big(P)}(${b})^{t}$. What does ${b} tell you?`,
      ...mc(R, `${c.n} ${verb} ${pct}% ${c.q} each year`, [`${c.n} ${verb} ${Math.round(b * 100)}% ${c.q} each year`, c.money ? r`${c.n} ${verb} \$${b.toFixed(2)} each year` : `${c.n} ${verb} ${b} people each year`, `The starting amount of ${bigT(P)} is reached after ${b} years`]),
      why: `Each year the amount is multiplied by ${b}, a ${pct}% ${c.grow ? 'increase' : 'decrease'}. The percent rate is the growth factor minus 1.` };
  },
  IIA6: R => {
    const b = R.pick([2, 3, 5]), k = R.int(2, b === 5 ? 3 : 4), N = R.pick([3, 5, 7, 11].filter(x => x !== b));
    return { type: 'num', stem: r`What is the value of $\log_{${b}}${N * b ** k}-\log_{${b}}${N}$?`, ans: k, why: r`$\log_{${b}}\dfrac{${N * b ** k}}{${N}}=\log_{${b}}${b ** k}=${k}$.` };
  },
  IIA7: R => {
    const [n, d] = R.pick([[2, 3], [3, 4], [5, 6], [7, 6], [5, 4], [4, 3], [5, 3], [7, 4], [11, 6]]), fn = R.pick(['sin', 'cos']), v = Math[fn](n * Math.PI / d), m = Math.abs(v);
    const T = m < 0.6 ? r`\dfrac12` : m < 0.8 ? r`\dfrac{\sqrt2}{2}` : r`\dfrac{\sqrt3}{2}`, O = m < 0.6 ? r`\dfrac{\sqrt3}{2}` : r`\dfrac12`, x = n / d, Q = x < 0.5 ? 'I' : x < 1 ? 'II' : x < 1.5 ? 'III' : 'IV';
    return { type: 'one', stem: 'What is the value of $\\' + fn + r`\dfrac{${n}\pi}{${d}}$` + '?', ...mc(R, `$${v < 0 ? '-' : ''}${T}$`, [`$${v < 0 ? '' : '-'}${T}$`, `$${O}$`, `$-${O}$`]),
      why: r`Reference angle $\dfrac{\pi}{${d}}$ in quadrant ${Q}, where ${fn === 'sin' ? 'sine' : 'cosine'} is ${v < 0 ? 'negative' : 'positive'}.` };
  },
  IIA8: R => {
    const mn = R.pick([2, 4, 6]), A = R.pick([3, 4, 5, 6]), M = mn + 2 * A, D = mn + A, T = R.pick([6, 8, 12, 24]), h = T / 2;
    return { type: 'one', stem: `Water depth at a dock has a maximum of ${M} ft and a minimum of ${mn} ft, with ${T} hours between high tides. High tide is at $t=0$. Which function models the depth after $t$ hours?`,
      ...mc(R, r`$${A}\cos\left(\dfrac{\pi}{${h}}t\right)+${D}$`, [r`$${A}\cos(${T}t)+${D}$`, r`$${2 * A}\cos\left(\dfrac{\pi}{${h}}t\right)+${mn}$`, r`$${A}\cos\left(\dfrac{\pi}{${T}}t\right)+${D}$`]),
      why: r`Amplitude $\dfrac{${M}-${mn}}{2}=${A}$, midline $\dfrac{${M}+${mn}}{2}=${D}$, and $b=\dfrac{2\pi}{${T}}=\dfrac{\pi}{${h}}$.` };
  },
  IIA9: R => {
    const [b, k, p, q] = R.pick([[2, 3, 8, 1], [2, 3, 4, 2], [2, 4, 8, 2], [2, 5, 8, 4], [3, 3, 9, 3], [5, 2, 25, 1], [6, 2, 9, 4], [6, 2, 12, 3], [2, 4, 16, 1]]), d = p - q;
    return { type: 'one', stem: r`What is the solution set of $\log_{${b}}x+\log_{${b}}(x-${d})=${k}$?`, ...mc(R, r`$\{${p}\}$`, [r`$\{-${q},\,${p}\}$`, r`$\{-${q}\}$`, 'There is no solution']),
      why: r`$x(x-${d})=${b ** k}$ gives $x=${p}$ or $x=-${q}$. A logarithm cannot take a negative input, so only $${p}$ remains.` };
  },
  IIB1: R => {
    const c = R.int(2, 4), Lm = R.int(2, 5), p = R.int(1, 7), q = R.int(1, 9);
    return { type: 'num', stem: r`What is the value of $\displaystyle\lim_{x\to\infty}\dfrac{${c * Lm}x^{2}-${p === 1 ? '' : p}x}{${c}x^{2}+${q}}$?`, ans: Lm, why: r`Equal degrees, so the limit is the ratio of leading coefficients: $\dfrac{${c * Lm}}{${c}}=${Lm}$.` };
  },
  IIB2: R => {
    const n = R.int(2, 6);
    return { type: 'one', stem: r`What is the value of $\displaystyle\lim_{h\to0}\dfrac{\sqrt{${n * n}+h}-${n}}{h}$?`, ...mc(R, r`$\dfrac{1}{${2 * n}}$`, [r`$\dfrac{1}{${n}}$`, `$${n}$`, 'The limit does not exist']),
      why: r`It is $f'(${n * n})$ for $f(x)=\sqrt{x}$: $\dfrac{1}{2\sqrt{${n * n}}}=\dfrac{1}{${2 * n}}$.` };
  },
  IIB3: R => {
    const P = [[r`|x|`, 1, 'has a corner'], [r`\sqrt[3]{x}`, 1, 'has a vertical tangent'], [r`|x|+1`, 1, 'has a corner'], [r`x^{2/3}`, 1, 'has a cusp'], [r`\dfrac1x`, 0, 'is not continuous at 0'], [r`x^{2}`, 0, 'is differentiable everywhere'], [r`x\,|x|`, 0, 'is differentiable at 0 with derivative 0'], [r`\sin x`, 0, 'is differentiable everywhere'], [r`\dfrac{1}{x^{2}}`, 0, 'is not continuous at 0']];
    let pick; do { pick = R.shuffle(P).slice(0, 4); } while (pick.every(p => p[1]) || pick.every(p => !p[1]));
    return { type: 'multi', stem: r`Which functions are continuous at $x=0$ but not differentiable at $x=0$? Select <b>all</b> that apply.`, opts: pick.map(p => `$f(x)=${p[0]}$`), ans: pick.map((p, i) => p[1] ? i : -1).filter(i => i >= 0),
      why: pick.map((p, i) => `${L4(i)} ${p[2]}`).join('. ') + '.' };
  },
  IIB4: R => {
    const [p, q] = R.pick([[1, 3], [2, 4], [1, 5], [2, 6], [3, 5]]);
    return { type: 'num', stem: r`A particle has position $s(t)=${poly([1, -3 * (p + q) / 2, 3 * p * q, 0]).replace(/x/g, 't')}$ for $t\ge0$. What is its acceleration at the first time its velocity is zero?`, ans: 3 * (p - q),
      why: r`$v=3(t-${p})(t-${q})$ is first zero at $t=${p}$. $a=6t-${3 * (p + q)}=${3 * (p - q)}$.` };
  },
  IIB5: R => {
    const a = R.int(1, 5), dec = R.pick([true, false]);
    return { type: 'one', stem: r`Let $g(x)=\displaystyle\int_{1}^{x}\left(t^{2}-${a * a}\right)dt$. On which interval is $g$ ${dec ? 'decreasing' : 'increasing'}?`,
      ...mc(R, dec ? `$(-${a},${a})$` : r`$(${a},\infty)$`, [dec ? r`$(${a},\infty)$` : `$(-${a},${a})$`, r`$(0,\infty)$`, dec ? r`$(-\infty,-${a})$` : r`$(-\infty,${a})$`]),
      why: r`$g'(x)=x^{2}-${a * a}$, which is negative for $-${a}<x<${a}$ and positive outside that interval.` };
  },
  III1: R => {
    let a, c, x, b, d; do { a = R.int(2, 4); c = R.int(2, 4); x = R.int(14, 34); b = 5 * R.int(1, 5); d = 180 - (a + c) * x - b; } while (d === 0 || Math.abs(d) > 45);
    return { type: 'num', stem: r`Two parallel lines are cut by a transversal. Same-side interior angles measure $(${a}x+${b})^{\circ}$ and $(${c}x${sg(d)})^{\circ}$. What is $x$?`, ans: x,
      why: r`They are supplementary: $${a + c}x${sg(b + d)}=180$, so $x=${x}$.` };
  },
  III2: R => {
    const p = R.int(5, 9), q = p + R.int(3, 8), lo = q - p, hi = p + q, mid = R.int(lo + 2, hi - 2);
    return { type: 'one', stem: `Two sides of a triangle have lengths ${p} and ${q}. Which could be the length of the third side?`, ...mc(R, `$${mid}$`, [`$${lo - 1}$`, `$${lo}$`, `$${hi}$`]),
      why: r`The third side must be strictly between $${q}-${p}=${lo}$ and $${q}+${p}=${hi}$.` };
  },
  III3: R => {
    let a, b; do { a = R.int(-6, 6); b = R.int(-6, 6); } while (!a || !b || Math.abs(a) === Math.abs(b));
    const k = R.pick([0, 1, 2]), opts = [[-b, a], [b, -a], [-a, -b]], name = [r`$90^{\circ}$ counterclockwise`, r`$90^{\circ}$ clockwise`, r`$180^{\circ}$`][k], rule = [r`(x,y)\to(-y,x)`, r`(x,y)\to(y,-x)`, r`(x,y)\to(-x,-y)`][k], P = o => `$(${o[0]},${o[1]})$`;
    return { type: 'one', stem: `The point $(${a},${b})$ is rotated ${name} about the origin. What is its image?`, ...mc(R, P(opts[k]), [...opts.filter((_, i) => i !== k).map(P), P([b, a])]),
      why: `$${rule}$ gives $(${opts[k][0]},${opts[k][1]})$.` };
  },
  III4: R => {
    const [s, t] = R.pick([[2, 3], [3, 4], [3, 5], [2, 5], [4, 5]]), m = R.pick([2, 3, 5]), j = R.int(2, 4);
    return { type: 'num', stem: `Two similar triangles have areas ${s * s * m} and ${t * t * m}. A side of the smaller triangle is ${s * j}. What is the length of the corresponding side of the larger triangle?`, ans: t * j,
      why: r`Area ratio $\dfrac{${s * s}}{${t * t}}$ gives side ratio $\dfrac{${s}}{${t}}$, so the side is $${s * j}\cdot\dfrac{${t}}{${s}}=${t * j}$.` };
  },
  III6: R => {
    const a = R.int(11, 79), sw = R.pick([true, false]);
    return { type: 'num', stem: 'If $\\' + (sw ? 'cos' : 'sin') + r`${a}^{\circ}=` + '\\' + (sw ? 'sin' : 'cos') + r` x^{\circ}$ and $0<x<90$, what is $x$?`, ans: 90 - a, why: r`Sine and cosine of complementary angles are equal: $90-${a}=${90 - a}$.` };
  },
  III7: R => {
    const rr = R.pick([3, 4, 6, 8, 9, 12]), [p, q] = R.pick([[1, 3], [2, 3], [1, 4], [3, 4], [1, 6], [5, 6], [1, 2]]);
    return { type: 'one', stem: r`A sector has radius ${rr} and central angle $${piT(p, q)}$. What is its area?`, ...mc(R, `$${piT(rr * rr * p, 2 * q)}$`, [`$${piT(rr * p, q)}$`, `$${piT(rr * rr * p, q)}$`, `$${piT(rr * rr * p, 4 * q)}$`]),
      why: r`$\dfrac12(${rr})^{2}\left(${piT(p, q)}\right)=${piT(rr * rr * p, 2 * q)}$. The arc length is $${piT(rr * p, q)}$.` };
  },
  III8: R => {
    const [p, q] = R.pick([[2, 3], [3, 2], [1, 2], [3, 4], [2, 5], [1, 3]]), m = R.pick([1, -1]), x0 = m * p * q, y0 = R.int(-5, 5), c0 = R.int(1, 6);
    const ln = (n, d, b) => `$y=${slopeX(n, d)}${sgz(b)}$`;
    return { type: 'one', stem: r`Which line passes through $(${x0},${y0})$ and is perpendicular to $y=${slopeX(p, q)}+${c0}$?`,
      ...mc(R, ln(-q, p, y0 + m * q * q), [ln(p, q, y0 - m * p * p), ln(-p, q, y0 + m * p * p), ln(q, p, y0 - m * q * q)]),
      why: r`The perpendicular slope is $${frac(-q, p)}$. Substituting $(${x0},${y0})$ gives $y=${slopeX(-q, p)}${sgz(y0 + m * q * q)}$.` };
  },
  III9: R => {
    const [p, q, c] = R.pick([[50, 20, 20], [40, 25, 5], [20, 25, -10], [60, 50, -20], [100, 25, 50], [30, 50, -35]]), f = n => n > 0 ? `It increases by ${n}%` : `It decreases by ${-n}%`;
    return { type: 'one', stem: `A triangle's base is increased by ${p}% and its height is decreased by ${q}%. How does the area change?`, ...mc(R, f(c), [f(p - q), f(-c), 'It does not change']),
      why: r`$${1 + p / 100}\times${1 - q / 100}=${(100 + c) / 100}$, a ${Math.abs(c)}% ${c > 0 ? 'increase' : 'decrease'}. Percent changes multiply, they do not add.` };
  },
  III10: R => {
    const k = R.pick([2, 3, 4, 5]), vol = R.pick([true, false]), [shape, dim] = R.pick([['sphere', 'The radius of a sphere'], ['cube', 'The edge length of a cube'], ['cone', 'The radius and height of a cone']]), w = { 2: 'doubled', 3: 'tripled', 4: 'multiplied by 4', 5: 'multiplied by 5' }[k];
    return { type: 'num', stem: `${dim} ${dim.includes(' and ') ? 'are both' : 'is'} ${w}. By what factor is its ${vol ? 'volume' : 'surface area'} multiplied?`, ans: vol ? k ** 3 : k * k,
      why: vol ? r`Volume scales with $k^{3}=${k}^{3}=${k ** 3}$.` : r`Surface area scales with $k^{2}=${k}^{2}=${k * k}$.` };
  },
  IV3: R => {
    const n = () => 5 * R.int(4, 12), a = n(), b = n(), c = n(), d = n(), tot = a + b + c + d;
    const html = `<div class="tblwrap"><table class="tw"><thead><tr><th></th><th>Plays a sport</th><th>No sport</th><th>Total</th></tr></thead><tbody><tr><th>Grade 9</th><td>${a}</td><td>${b}</td><td>${a + b}</td></tr><tr><th>Grade 10</th><td>${c}</td><td>${d}</td><td>${c + d}</td></tr><tr><th>Total</th><td>${a + c}</td><td>${b + d}</td><td>${tot}</td></tr></tbody></table></div>`;
    const [text, num, den, cond] = R.pick([['of the students who play a sport are in grade 10', c, a + c, 'plays a sport'], ['of the students who play a sport are in grade 9', a, a + c, 'plays a sport'], ['of the grade 9 students play a sport', a, a + b, 'grade 9'], ['of the grade 10 students do not play a sport', d, c + d, 'grade 10'], ['of the students who do not play a sport are in grade 9', b, b + d, 'no sport']]);
    return { type: 'num', html, stem: `Using this new table, what fraction ${text}? Give your answer as a fraction.`, ans: num / den, ansTex: frac(num, den),
      why: r`The condition is "${cond}", so the denominator is ${den}: $\dfrac{${num}}{${den}}${gcd(num, den) > 1 ? '=' + frac(num, den) : ''}$.` };
  },
  IV5: R => {
    const rd = R.int(3, 6), bl = R.int(2, 5), n = rd + bl, kind = R.pick(['red', 'blue', 'diff']), den = n * (n - 1);
    const num = kind === 'red' ? rd * (rd - 1) : kind === 'blue' ? bl * (bl - 1) : 2 * rd * bl, x = kind === 'red' ? rd : bl;
    return { type: 'num', stem: `A bag holds ${rd} red and ${bl} blue marbles. Two are drawn without replacement. What is the probability that ${kind === 'diff' ? 'the two marbles are different colors' : `both are ${kind}`}? Give your answer as a fraction.`, ans: num / den, ansTex: frac(num, den),
      why: kind === 'diff' ? r`Red then blue, or blue then red: $2\times\dfrac{${rd}}{${n}}\times\dfrac{${bl}}{${n - 1}}=${frac(num, den)}$.` : r`$\dfrac{${x}}{${n}}\times\dfrac{${x - 1}}{${n - 1}}=${frac(num, den)}$. The second fraction changes because the first marble is not replaced.` };
  },
  IV6: R => {
    const w = R.pick(['BANANA', 'LETTER', 'PEPPER', 'COFFEE', 'ALGEBRA', 'STATS', 'CIRCLE', 'TEACHER', 'SCHOOL']), cnt = {}; for (const ch of w) cnt[ch] = (cnt[ch] || 0) + 1;
    const fact = n => n <= 1 ? 1 : n * fact(n - 1), reps = Object.entries(cnt).filter(e => e[1] > 1), val = fact(w.length) / reps.reduce((s, e) => s * fact(e[1]), 1);
    return { type: 'num', stem: `How many distinct arrangements are there of the letters in ${w}?`, ans: val,
      why: r`$\dfrac{${w.length}!}{${reps.map(e => e[1] + '!').join(r`\,`)}}=${big(val)}$, since ${reps.map(e => `${e[0]} appears ${e[1]} times`).join(' and ')}.` };
  },
  IV7: R => {
    const [p1, p2, p3] = R.pick([[0.5, 0.3, 0.2], [0.4, 0.4, 0.2], [0.6, 0.3, 0.1], [0.25, 0.5, 0.25], [0.7, 0.2, 0.1]]), v2 = R.pick([2, 4, 5, 6]), v3 = R.pick([8, 10, 12, 20]), E = Math.round((v2 * p2 + v3 * p3) * 100) / 100;
    return { type: 'num', stem: `A spinner scores 0 points with probability ${p1}, ${v2} points with probability ${p2} and ${v3} points with probability ${p3}. What is the expected score?`, ans: E, why: `$0(${p1})+${v2}(${p2})+${v3}(${p3})=${E}$.` };
  },
  IV8: R => {
    const [what, mu, sd, unit] = R.pick([['Heights', 64, 2.5, 'inches'], ['Test scores', 500, 100, 'points'], ['Package weights', 150, 4, 'grams'], ['Commute times', 30, 5, 'minutes']]);
    const [a, b] = R.pick([[-1, 2], [-2, 1], [-1, 1], [-2, 2], [0, 2], [-1, 0], [-2, 0], [1, 2]]), seg = [13.5, 34, 34, 13.5], parts = seg.slice(a + 2, b + 2), val = parts.reduce((s, x) => s + x, 0);
    const others = R.shuffle([34, 47.5, 68, 81.5, 95, 13.5, 50].filter(x => x !== val)).slice(0, 3);
    return { type: 'one', stem: `${what} are normally distributed with mean ${mu} ${unit} and standard deviation ${sd} ${unit}. About what percent of values are between ${mu + a * sd} and ${mu + b * sd} ${unit}?`,
      ...mc(R, `${val}%`, others.map(x => `${x}%`)), why: r`From $${a > 0 ? '+' + a : a}$ to $${b > 0 ? '+' + b : b}$ standard deviations: $${parts.map(x => x + r`\%`).join('+')}${parts.length > 1 ? '=' + val + r`\%` : ''}$.` };
  },
};

// hand-written alternates (cycled in order); entries may be functions of R
const variants = {
  III5: [
    { type: 'one', teach: true, stem: `A student claims: "If a quadrilateral has four congruent sides, then it is a square." Which figure is a counterexample?`,
      opts: [`A square`, `A rectangle that is not a square`, r`A rhombus with a $60^{\circ}$ angle`, `A kite that is not a rhombus`], ans: 2, why: `The rhombus has four congruent sides but no right angles. The rectangle and the kite do not have four congruent sides, so they fail the hypothesis and test nothing.` },
    { type: 'one', teach: true, stem: `A student claims: "If the diagonals of a quadrilateral are congruent, then it is a rectangle." Which figure is a counterexample?`,
      opts: [`An isosceles trapezoid`, `A square`, `A rhombus that is not a square`, `A rectangle that is not a square`], ans: 0, why: `An isosceles trapezoid has congruent diagonals and is not a rectangle. A non-square rhombus has unequal diagonals, so it does not meet the hypothesis.` },
    { type: 'one', teach: true, stem: `A student claims: "If two triangles have three pairs of congruent angles, then the triangles are congruent." Which pair is a counterexample?`,
      opts: [`Two triangles with sides 3, 4, 5`, `A triangle with sides 3, 4, 5 and one with sides 5, 12, 13`, `Equilateral triangles with sides 2 and 5`, `Two congruent isosceles triangles`], ans: 2, why: `The equilateral triangles share all three angles but differ in size. AAA proves similarity, not congruence. The 3-4-5 and 5-12-13 triangles do not have matching angles.` },
  ],
  IV1: [
    { type: 'one', stem: `A random sample of 500 registered voters in a county is asked whether they support a school bond. Which conclusion does the design support?`,
      opts: [`An estimate of support among all registered voters in the county`, `A cause-and-effect conclusion about why voters support the bond`, `A conclusion about the 500 sampled voters only`, `An estimate of support among all residents of the state`], ans: 0, why: `Random sampling lets the result generalize to the population sampled, here the county's registered voters. No treatment was imposed, so there is no causal conclusion.` },
    { type: 'one', stem: `Researchers record the sleep hours and grade point averages of 200 randomly selected students at a university. Students who sleep more tend to have higher averages. Which conclusion is justified?`,
      opts: [`Sleeping more causes higher grades for students at the university`, `Sleep and grades are associated for students at the university`, `Sleep and grades are associated for these 200 students only`, `No conclusion can be drawn without a control group`], ans: 1, why: `This is an observational study with random sampling. It generalizes to the university's students but shows association, not causation.` },
    { type: 'one', stem: `From a list of all ninth graders in a district, 80 are randomly selected and then randomly assigned to one of two tutoring programs. Final exam scores are compared. Which conclusion does the design support?`,
      opts: [`An association only, for these 80 students`, `A cause-and-effect conclusion for these 80 students only`, `A cause-and-effect conclusion that applies to ninth graders in the district`, `An association only, for ninth graders in the district`], ans: 2, why: `Random selection supports generalizing to the district's ninth graders. Random assignment supports cause and effect.` },
  ],
  IV2: [
    { type: 'multi', stem: `Every value in a data set is multiplied by 3. Which statistics change? Select <b>all</b> that apply.`, opts: [`Mean`, `Median`, `Standard deviation`, `Interquartile range`], ans: [0, 1, 2, 3], why: `Multiplying by a constant scales measures of center and measures of spread. All four are multiplied by 3. (Assume the values are not all zero.)` },
    { type: 'multi', stem: `A data set has nine different values. The largest value is increased by 20. Which statistics change? Select <b>all</b> that apply.`, opts: [`Mean`, `Median`, `Range`, `Interquartile range`], ans: [0, 2], why: `The total and the maximum change, so the mean and range change. The median and quartiles depend on position only, so they stay the same.` },
    { type: 'multi', stem: `Every value in a data set is decreased by 12. Which statistics stay the same? Select <b>all</b> that apply.`, opts: [`Mean`, `Median`, `Standard deviation`, `Range`], ans: [2, 3], why: `A shift moves the center and leaves every measure of spread unchanged.` },
  ],
  IV4: [
    { type: 'one', stem: `A linear model is fitted to data. The residual plot shows points scattered randomly above and below zero with no pattern. What does this indicate?`, opts: [`A linear model is appropriate for the data`, `The correlation coefficient equals 1`, `The relationship is curved`, `The slope of the line is 0`], ans: 0, why: `No pattern in the residuals means the line captures the trend. It says nothing about how strong the correlation is.` },
    R => { const a = R.pick([8.5, 12.5, 20]), b = R.pick([1.5, 2.4, 3.2]), x0 = R.pick([5, 10]), off = R.pick([-4.5, -3, 2.5, 4]), pred = Math.round((a + b * x0) * 10) / 10, y0 = Math.round((pred + off) * 10) / 10;
      return { type: 'num', stem: r`For the model $\hat{y}=${a}+${b}x$ and the data point $(${x0},\ ${y0})$, what is the residual?`, ans: off, why: `Predicted value $${pred}$. Residual = observed − predicted = $${y0}-${pred}=${off}$.` }; },
    { type: 'one', stem: r`For a group of students, the correlation between daily hours of television and test score is $r=-0.92$. Which statement is justified?`, opts: [`Watching more television causes lower test scores`, `92% of the variation in scores is explained by the model`, `The association is weak because $r$ is negative`, `There is a strong negative linear association between the variables`], ans: 3, why: r`$r$ close to $-1$ means a strong negative linear association. It does not show causation, and the share of variation explained is $r^{2}\approx0.85$.` },
    R => { const a = R.pick([42, 48.5, 55]), b = R.pick([3.5, 4.2, 5.8, 6.5]);
      return { type: 'one', stem: r`The model $\hat{y}=${a}+${b}x$ predicts exam score $y$ from hours studied $x$. What does ${b} mean in context?`, ...mc(R, `Each additional hour studied is associated with a predicted increase of ${b} points`, [`A student who studies 0 hours is predicted to score ${b}`, `Each additional point requires ${b} more hours of study`, `Studying one more hour raises every student's score by exactly ${b} points`]), why: `The slope is the predicted change in $y$ for each one-unit increase in $x$. It describes the trend, not each individual.` }; },
  ],
  T1: [
    { type: 'one', teach: true, stem: r`A student solves $(x-3)(x+2)=6$ by writing $x-3=6$ or $x+2=6$, and gets $x=9$ or $x=4$. Which statement best describes the student's work?`, opts: [`It is correct and complete`, `It is correct but misses a third solution`, `It misuses the zero product property, which applies only when the product equals 0`, `It is wrong only because of an arithmetic slip`], ans: 2, why: r`Expand and set equal to zero: $x^{2}-x-12=0$, so $x=4$ or $x=-3$. Getting $x=4$ was a coincidence.` },
    { type: 'one', teach: true, stem: r`A student solves $-2x<8$ and writes $x<-4$. Which statement best describes the student's work?`, opts: [`It is correct`, `The student did not reverse the inequality when dividing by a negative number`, `The student should have added 2 to both sides`, `The student divided incorrectly, since $8\div(-2)=4$`], ans: 1, why: r`Dividing by $-2$ reverses the sign: $x>-4$. Testing $x=0$ confirms it, since $0<8$ is true.` },
    { type: 'one', teach: true, stem: r`A student simplifies $\sqrt{x^{2}+9}$ to $x+3$. Which statement best describes the student's reasoning?`, opts: [`It is correct for all real $x$`, `It is correct only when $x\ge0$`, `It is incorrect only because the answer should be $|x|+3$`, `It treats the square root as distributing over addition, which is not valid`], ans: 3, why: r`Test $x=4$: $\sqrt{25}=5$ but $4+3=7$. Roots distribute over products, not sums.` },
  ],
  T2: [
    { type: 'one', teach: true, stem: r`Some students believe $(a+b)^{2}=a^{2}+b^{2}$. Which values of $a$ and $b$ would best expose the error?`, opts: [r`$a=0,\ b=5$`, r`$a=3,\ b=0$`, r`$a=2,\ b=3$`, r`$a=0,\ b=0$`], ans: 2, why: r`With $a=2$, $b=3$: $(2+3)^{2}=25$ but $4+9=13$. Whenever one value is 0 the false rule happens to hold, so those examples hide the error.` },
    { type: 'one', teach: true, stem: `Some students believe that multiplying always makes a number larger. Which example would best challenge this belief?`, opts: [r`$6\times2$`, r`$6\times\dfrac12$`, r`$6\times1.5$`, r`$3\times4$`], ans: 1, why: r`$6\times\dfrac12=3$, which is smaller than 6. The other products are all larger than both factors, so they reinforce the belief.` },
    { type: 'one', teach: true, stem: `Some students compare decimals by reading the digits after the point as whole numbers. Which pair would best expose the flaw in this method?`, opts: [`0.75 and 0.5`, `0.31 and 0.2`, `0.125 and 0.1`, `0.45 and 0.6`], ans: 3, why: `The method says 0.45 is larger because 45 > 6, but 0.6 is larger. In the other three pairs the flawed method still picks the larger decimal.` },
  ],
  T3: [
    { type: 'one', teach: true, stem: `A student says, "To find 15% of 40, I found 40% of 15 instead and got 6." Which statement about this method is true?`, opts: [`It is valid for all pairs of numbers, because $a\\%$ of $b$ equals $b\\%$ of $a$`, `It works only when one number is a multiple of the other`, `It gives the right answer here only by coincidence`, `It is not valid, because percents cannot be switched`], ans: 0, why: r`$\dfrac{a}{100}\cdot b=\dfrac{b}{100}\cdot a$ by the commutative property, so the method is always valid. Unfamiliar work is not always wrong.` },
    { type: 'one', teach: true, stem: r`A student claims $x^{2}=x+x$ and explains, "It works: $2^{2}=2+2$." Which value of $x$ best shows the student that the claim is false?`, opts: [r`$x=0$`, r`$x=2$`, r`$x=3$`, `No value, because the claim is true`], ans: 2, why: r`$3^{2}=9$ but $3+3=6$. The claim holds only at $x=0$ and $x=2$, so those values cannot disprove it.` },
    { type: 'one', teach: true, stem: `A student says, "I drove to work at 30 mph and home along the same route at 60 mph, so my average speed was 45 mph." Which statement best describes this reasoning?`, opts: [`It is correct`, `It is incorrect, because more time is spent at the slower speed, and the average is 40 mph`, `It is incorrect, because the average is 50 mph`, `It cannot be judged without knowing the distance`], ans: 1, why: r`For a 60-mile route: 2 hours out and 1 hour back, so $\dfrac{120}{3}=40$ mph. The distance cancels, so the answer is the same for any route length.` },
  ],
};

module.exports = { gens, variants };
module.exports.h = { frac, sg, sgz, lin, poly, cx, big, bigT, piT, slopeX, mc, ms, gcd };
