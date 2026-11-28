// Second question style per subtopic, used only in practice tests. Plus teaching-task items.
const r = String.raw;
const { frac, sg, sgz, lin, poly, cx, big, piT, slopeX, mc, ms, gcd } = require('./gens.js').h;
const tbl = (head, rows) => `<div class="tblwrap"><table class="tw"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(rw => `<tr>${rw.map((c, i) => i ? `<td>${c}</td>` : `<th>${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const ex = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? `${n}` : r`\frac{${n}}{${d}}`; };

const bank = {
  IA1: R => {
    const P = [[r`\sqrt{16}`, 0, '$=4$'], [r`\sqrt{12}`, 1, r`$=2\sqrt3$`], [r`0.\overline{3}`, 0, r`$=\frac13$`], [r`\dfrac{\pi}{2}`, 1, ''], [r`\sqrt2\cdot\sqrt8`, 0, '$=4$'], [r`\sqrt5+1`, 1, ''], [r`\left(\sqrt3\right)^{2}`, 0, '$=3$'], [r`\dfrac{\sqrt{50}}{\sqrt2}`, 0, '$=5$'], [r`\sqrt{7}`, 1, ''], [r`2.75`, 0, r`$=\frac{11}{4}$`]];
    let p; do { p = R.shuffle(P).slice(0, 4); } while (p.every(x => x[1]) || p.every(x => !x[1]));
    return { type: 'grid', stem: 'Classify each number as rational or irrational.', rows: p.map(x => `$${x[0]}$`), cols: ['Rational', 'Irrational'], ans: p.map(x => x[1]),
      why: p.map(x => `$${x[0]}$ ${x[2]} is ${x[1] ? 'irrational' : 'rational'}`).join('. ') + '. Simplify first, then decide.' };
  },
  IA2: R => {
    const F = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [3, 2], [5, 2]]; let a, b; do { a = R.pick(F); b = R.pick(F); } while (a === b);
    const n = a[0] * b[1] + b[0] * a[1], d = a[1] * b[1];
    return { type: 'one', stem: r`Which expression is equivalent to $x^{${ex(...a)}}\cdot x^{${ex(...b)}}$ for $x>0$?`,
      ...mc(R, `$x^{${ex(n, d)}}$`, [`$x^{${ex(a[0] * b[0], d)}}$`, `$x^{${ex(a[0] + b[0], a[1] + b[1])}}$`, `$x^{${ex(Math.abs(a[0] * b[1] - b[0] * a[1]), d)}}$`]),
      why: r`Same base, so add the exponents: $${frac(a[0], a[1])}+${frac(b[0], b[1])}=${frac(n, d)}$.` };
  },
  IA3: R => { const v = R.pick([36, 54, 72, 90, 108, 126]);
    return { type: 'num', stem: `A train travels at ${v} kilometers per hour. What is its speed in meters per second?`, ans: v / 3.6, why: r`$${v}\times\dfrac{1000\text{ m}}{1\text{ km}}\times\dfrac{1\text{ h}}{3600\text{ s}}=${v / 3.6}$ meters per second.` }; },
  IA4: R => { const a = R.int(2, 7), b = R.int(2, 6), s = R.pick(['+', '-']);
    return { type: 'num', stem: r`If $z=${a}${s}${b}i$, what is the value of $z\cdot\bar{z}$?`, ans: a * a + b * b, why: r`$(${a}+${b}i)(${a}-${b}i)=${a * a}-${b * b}i^{2}=${a * a}+${b * b}=${a * a + b * b}$.` }; },
  IB1: R => { const k = R.int(2, 5), m = R.int(2, 6);
    return { type: 'one', stem: r`Which is the complete factorization of $${k}x^{2}-${k * m * m}$?`, ...mc(R, `$${k}(x-${m})(x+${m})$`, [`$${k}(x-${m})^{2}$`, r`$${k}\left(x^{2}-${m * m}\right)$`, `$(${k}x-${m})(x+${m})$`]),
      why: r`Take out the common factor ${k}, then use the difference of squares: $${k}\left(x^{2}-${m * m}\right)=${k}(x-${m})(x+${m})$.` }; },
  IB2: R => { const a = R.int(2, 6), b = R.int(2, 3), P = 2 * R.int(20, 40);
    return { type: 'one', stem: `The length of a rectangle is ${a} more than ${b} times its width $w$. The perimeter is ${P}. Which equation can be used to find $w$?`,
      ...mc(R, `$2w+2(${b}w+${a})=${P}$`, [`$w+(${b}w+${a})=${P}$`, `$2w+2\\cdot${b}w+${a}=${P}$`, `$w(${b}w+${a})=${P}$`]),
      why: `Length is $${b}w+${a}$. Perimeter is twice the width plus twice the length. The product $w(${b}w+${a})$ would be the area.` }; },
  IB3: R => { const a = R.int(3, 6), c = R.int(1, 2), b = R.int(1, 5), x0 = R.pick([-4, -3, -2, 2, 3, 5, 6, 8]), d = a * (x0 - b) - c * x0;
    return { type: 'num', stem: r`What is the solution of $${a}(x-${b})=${c === 1 ? '' : c}x${sg(d)}$?`, ans: x0, why: r`Distribute: $${a}x-${a * b}=${c === 1 ? '' : c}x${sg(d)}$. Collect terms: $${a - c}x=${d + a * b}$, so $x=${x0}$.` }; },
  IB4: R => { const pa = R.pick([12, 15, 18]), pc = R.pick([6, 8, 9]), x = R.int(20, 60), y = R.int(20, 60), N = x + y, T = pa * x + pc * y;
    return { type: 'num', stem: r`Adult tickets cost \$${pa} and child tickets cost \$${pc}. A total of ${N} tickets were sold for \$${big(T).replace(/[{}]/g, '')}. How many adult tickets were sold?`, ans: x,
      why: r`$a+c=${N}$ and $${pa}a+${pc}c=${T}$. Substitute $c=${N}-a$: $${pa - pc}a=${T - pc * N}$, so $a=${x}$.` }; },
  IB5: R => { const f0 = R.int(1, 6), k = R.int(1, 3), f = x => f0 + k * x * x / 2, a = 2, b = 6;
    return { type: 'num', html: tbl(['$x$', '0', '2', '4', '6'], [['$f(x)$', f(0), f(2), f(4), f(6)]]), stem: r`The table shows values of a function $f$. What is the average rate of change of $f$ from $x=2$ to $x=6$?`, ans: (f(b) - f(a)) / 4,
      why: r`$\dfrac{f(6)-f(2)}{6-2}=\dfrac{${f(6)}-${f(2)}}{4}=${(f(b) - f(a)) / 4}$.` }; },
  IB6: R => { const m = R.pick([2, 3, 4, -2, -3]), x1 = R.int(-3, 2), b = R.pick([-5, -3, -1, 2, 4, 7]), x2 = x1 + R.int(2, 4), y = x => m * x + b;
    return { type: 'one', stem: `Which equation describes the line through $(${x1},${y(x1)})$ and $(${x2},${y(x2)})$?`, ...mc(R, `$y=${slopeX(m, 1)}${sgz(b)}$`, [`$y=${slopeX(-m, 1)}${sgz(b)}$`, `$y=${slopeX(m, 1)}${sgz(-b)}$`, `$y=${slopeX(1, m)}${sgz(b)}$`]),
      why: r`Slope $\dfrac{${y(x2)}-${y(x1) < 0 ? `(${y(x1)})` : y(x1)}}{${x2}-${x1 < 0 ? `(${x1})` : x1}}=${m}$. Substituting a point gives $b=${b}$.` }; },
  IB7: R => { const a = R.int(1, 4), b = R.int(1, 4), neg = R.pick([true, false]);
    return { type: 'multi', stem: r`Let $p(x)=${neg ? '-' : ''}x(x-${a})^{2}(x+${b})$. Which statements are true? Select <b>all</b> that apply.`,
      ...ms(R, [{ t: `The graph crosses the $x$-axis at $x=-${b}$`, ok: true }, { t: `The graph touches the $x$-axis at $x=${a}$ without crossing`, ok: true }, { t: `The degree of $p$ is 3`, ok: false }, { t: r`As $x\to\infty$, $p(x)\to-\infty$`, ok: neg }]),
      why: `The factors have multiplicities 1, 2 and 1, so the degree is 4. Odd multiplicity crosses and even multiplicity touches. The leading coefficient is ${neg ? 'negative, so both ends fall' : 'positive, so both ends rise'}.` }; },
  IB8: R => { const a = R.int(1, 6);
    return { type: 'one', stem: r`Which expression is equivalent to $\dfrac{1}{x-${a}}+\dfrac{1}{x+${a}}$?`, ...mc(R, r`$\dfrac{2x}{x^{2}-${a * a}}$`, [r`$\dfrac{2}{x^{2}-${a * a}}$`, r`$\dfrac{1}{x}$`, r`$\dfrac{2x}{x^{2}+${a * a}}$`]),
      why: r`Common denominator $(x-${a})(x+${a})$: $\dfrac{(x+${a})+(x-${a})}{x^{2}-${a * a}}=\dfrac{2x}{x^{2}-${a * a}}$.` }; },
  IB9: R => { const [r1, r2] = R.pick([[5, 2], [6, 3], [7, 2], [8, 3], [4, 1], [10, 5]]), d = (r1 + r2 - 1) / 2, c = d * d - r1 * r2;
    return { type: 'num', stem: r`What is the solution of $\sqrt{${lin(c)}}=x-${d}$?`, ans: r1, why: r`Squaring gives $x^{2}-${2 * d + 1}x+${r1 * r2}=0$, so $x=${r1}$ or $x=${r2}$. Checking $x=${r2}$ makes the right side negative, so it is extraneous.` }; },
  IIA1: R => { const b = R.pick([2, 3, 4, 5, -3, -4, -5]);
    return { type: 'one', stem: r`If $f(x)=${poly([1, b, 0])}$, which expression equals $f(x+1)$?`, ...mc(R, `$${poly([1, b + 2, b + 1])}$`, [`$${poly([1, b, 1])}$`, `$${poly([1, b + 2, 1])}$`, `$${poly([1, b, b + 1])}$`]),
      why: r`$(x+1)^{2}${sg(b)}(x+1)=x^{2}+2x+1${sg(b)}x${sg(b)}=${poly([1, b + 2, b + 1])}$.` }; },
  IIA2: R => { const v = R.pick([32, 64, 96]), h0 = R.pick([4, 6, 10, 20]);
    return { type: 'num', stem: r`A ball's height in feet after $t$ seconds is $h(t)=-16t^{2}+${v}t+${h0}$. What is the maximum height of the ball, in feet?`, ans: h0 + v * v / 64,
      why: r`The vertex is at $t=-\dfrac{b}{2a}=\dfrac{${v}}{32}=${v / 32}$. Then $h(${v / 32})=${h0 + v * v / 64}$.` }; },
  IIA3: R => { const a1 = R.int(-5, 9), d = R.pick([-4, -3, 2, 3, 5, 6]), m = 3, n = R.pick([7, 8]), k = R.pick([15, 20, 25]), t = i => a1 + (i - 1) * d;
    return { type: 'num', stem: r`In an arithmetic sequence, $a_{${m}}=${t(m)}$ and $a_{${n}}=${t(n)}$. What is $a_{${k}}$?`, ans: t(k),
      why: r`$d=\dfrac{${t(n)}-${t(m) < 0 ? `(${t(m)})` : t(m)}}{${n}-${m}}=${d}$, so $a_{1}=${a1}$ and $a_{${k}}=${a1}+${k - 1}(${d})=${t(k)}$.` }; },
  IIA4: R => { const a = R.int(2, 6), b = R.int(1, 9);
    return { type: 'one', stem: r`What is the inverse of $f(x)=${a}x+${b}$?`, ...mc(R, r`$f^{-1}(x)=\dfrac{x-${b}}{${a}}$`, [r`$f^{-1}(x)=\dfrac{x+${b}}{${a}}$`, r`$f^{-1}(x)=\dfrac{x}{${a}}-${b}$`, r`$f^{-1}(x)=\dfrac{1}{${a}x+${b}}$`]),
      why: r`Swap and solve: $x=${a}y+${b}$ gives $y=\dfrac{x-${b}}{${a}}$. The reciprocal $\dfrac{1}{f(x)}$ is not the inverse.` }; },
  IIA5: R => { const kind = R.pick([0, 1, 2]), a = R.int(2, 5), c = R.int(2, 4), f = [x => a + c * x, x => a + x * x, x => a * c ** x][kind];
    return { type: 'drop', html: tbl(['$x$', '0', '1', '2', '3', '4'], [['$y$', ...[0, 1, 2, 3, 4].map(f)]]), stem: 'Complete the sentence about the data in the table.', pre: 'The data are best modeled by', post: 'function.', opts: ['a linear', 'a quadratic', 'an exponential'], ans: kind,
      why: ['The first differences are constant, so the model is linear.', 'The first differences change but the second differences are constant, so the model is quadratic.', `Each value is ${c} times the one before, so the model is exponential.`][kind] }; },
  IIA6: R => { const A = R.pick([2, 3, 5]), c = R.pick([2, 3, 4]), m = R.pick([3, 5, 7, 10]);
    return { type: 'one', stem: r`What is the solution of $${A}e^{${c}x}=${A * m}$?`, ...mc(R, r`$x=\dfrac{\ln${m}}{${c}}$`, [r`$x=\ln\dfrac{${m}}{${c}}$`, r`$x=${c}\ln${m}$`, r`$x=\dfrac{${m}}{${c}}$`]),
      why: r`Divide by ${A}: $e^{${c}x}=${m}$. Take the natural log: $${c}x=\ln${m}$.` }; },
  IIA7: R => { const [n, d] = R.pick([[2, 3], [3, 4], [5, 6], [7, 6], [5, 4], [4, 3], [5, 3], [7, 4], [11, 6], [3, 2], [5, 12]]);
    return { type: 'num', stem: r`An angle measures $\dfrac{${n}\pi}{${d}}$ radians. What is its measure in degrees?`, ans: 180 * n / d, why: r`Multiply by $\dfrac{180^{\circ}}{\pi}$: $\dfrac{${n}\cdot180}{${d}}=${180 * n / d}^{\circ}$.` }; },
  IIA8: R => { const A = R.int(2, 6), k = R.pick([2, 3, 4, 5, 6]), D = R.int(1, 8), askP = R.pick([true, false]);
    return { type: 'num', stem: r`What is the ${askP ? 'period' : 'maximum value'} of $y=${A}\sin\left(\dfrac{\pi x}{${k}}\right)+${D}$?`, ans: askP ? 2 * k : A + D,
      why: askP ? r`Period $=\dfrac{2\pi}{b}=2\pi\div\dfrac{\pi}{${k}}=${2 * k}$.` : r`Midline plus amplitude: $${D}+${A}=${A + D}$.` }; },
  IIA9: R => { const [B, b, m] = R.pick([[4, 2, 2], [9, 3, 2], [8, 2, 3], [27, 3, 3], [25, 5, 2]]), x0 = R.int(1, 5), k = x0 * (m - 1);
    return { type: 'num', stem: r`What is the solution of $${B}^{x}=${b}^{\,x+${k}}$?`, ans: x0, why: r`Write $${B}=${b}^{${m}}$, so $${b}^{${m}x}=${b}^{\,x+${k}}$. Equate exponents: $${m}x=x+${k}$, so $x=${x0}$.` }; },
  IIB1: R => { let a, b; do { a = R.int(-4, 6); b = R.int(-5, 5); } while (a === b || !a || !b);
    return { type: 'num', stem: r`What is the value of $\displaystyle\lim_{x\to${a}}\dfrac{${poly([1, -(a + b), a * b])}}{${lin(-a)}}$?`, ans: a - b, why: r`Factor: $\dfrac{(${lin(-a)})(${lin(-b)})}{${lin(-a)}}=${lin(-b)}$ for $x\neq${a}$. The limit is $${a}${sg(-b)}=${a - b}$.` }; },
  IIB2: R => { const [fn, what, unit, per, t0, v] = R.pick([['h', 'the height of a plant in centimeters', 'centimeters', 'day', 10, 0.4], ['V', 'the volume of water in a tank in gallons', 'gallons', 'minute', 5, -3], ['C', 'the cost in dollars of producing $t$ items', 'dollars', 'item', 200, 1.5], ['T', 'the temperature of an oven in degrees', 'degrees', 'minute', 8, 12]]);
    const isCost = fn === 'C', when = isCost ? `When ${t0} items have been produced` : `At $t=${t0}$ ${per}s`, verb = v < 0 ? 'decreasing' : 'increasing', obj = isCost ? 'the cost' : what.split(' in ')[0];
    return { type: 'one', stem: `Let $${fn}(t)$ be ${what}${isCost ? '' : ` after $t$ ${per}s`}. Which statement best interprets $${fn}'(${t0})=${v}$?`,
      ...mc(R, `${when}, ${obj} is ${verb} at a rate of ${Math.abs(v)} ${unit} per ${per}`, [`${when}, ${obj} is ${Math.abs(v)} ${unit}`, `Over the first ${t0} ${per}s, ${obj} changed by ${Math.abs(v)} ${unit} in total`, `${obj[0].toUpperCase() + obj.slice(1)} changes by ${Math.abs(v)} ${unit} every ${t0} ${per}s`]),
      why: `A derivative is an instantaneous rate of change at one input, with units of output per unit of input.` }; },
  IIB3: R => { const a = R.int(1, 4), b = R.int(2, 7);
    return { type: 'num', stem: r`For what value of $k$ is $f(x)=\begin{cases}x^{2}+k,&x<${a}\\${b}x,&x\ge${a}\end{cases}$ continuous at $x=${a}$?`, ans: a * b - a * a, why: r`The pieces must agree at $x=${a}$: $${a * a}+k=${a * b}$, so $k=${a * b - a * a}$.` }; },
  IIB4: R => { const a = R.int(2, 5), b = R.int(1, 7), n = R.int(3, 6);
    return { type: 'one', stem: r`What is the derivative of $y=(${a}x+${b})^{${n}}$?`, ...mc(R, `$${a * n}(${a}x+${b})^{${n - 1}}$`, [`$${n}(${a}x+${b})^{${n - 1}}$`, `$${a}(${a}x+${b})^{${n - 1}}$`, `$${a * n}(${a}x+${b})^{${n}}$`]),
      why: r`Chain rule: bring down the ${n}, reduce the power by one, then multiply by the inner derivative ${a}.` }; },
  IIB5: R => { const a = R.pick([2, 4, 6]);
    return { type: 'num', stem: r`What is the area of the region bounded by $y=${3 * a}x-3x^{2}$ and the $x$-axis?`, ans: a ** 3 / 2, why: r`The curve meets the axis at $x=0$ and $x=${a}$. $\displaystyle\int_{0}^{${a}}\left(${3 * a}x-3x^{2}\right)dx=\left[${frac(3 * a, 2)}x^{2}-x^{3}\right]_{0}^{${a}}=${a ** 3 / 2}$.` }; },
  III1: R => { const a = R.int(35, 70), b = R.int(40, 75);
    return { type: 'num', stem: r`Two angles of a triangle measure $${a}^{\circ}$ and $${b}^{\circ}$. What is the measure, in degrees, of an exterior angle at the third vertex?`, ans: a + b, why: r`An exterior angle equals the sum of the two remote interior angles: $${a}+${b}=${a + b}$.` }; },
  III2: R => { const n = R.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]);
    return { type: 'num', stem: `What is the measure, in degrees, of each interior angle of a regular polygon with ${n} sides?`, ans: 180 - 360 / n, why: r`Each exterior angle is $\dfrac{360}{${n}}=${360 / n}$, so each interior angle is $180-${360 / n}=${180 - 360 / n}$.` }; },
  III3: R => { const A = R.pick([6, 10, 12, 15, 18]), k = R.pick([2, 3, 4]);
    return { type: 'num', stem: `A triangle with area ${A} square units is dilated by a scale factor of ${k}. What is the area of the image, in square units?`, ans: A * k * k, why: r`Area is multiplied by $k^{2}=${k * k}$: $${A}\times${k * k}=${A * k * k}$.` }; },
  III4: R => { const k = R.pick([0, 1, 2]), crit = ['SAS', 'ASA', 'AAS'][k], O = [r`$AC=DF$`, r`$\angle B\cong\angle E$`, r`$\angle C\cong\angle F$`, r`$BC=EF$`];
    return { type: 'one', stem: r`In triangles $ABC$ and $DEF$, $AB=DE$ and $\angle A\cong\angle D$. Which additional fact proves the triangles congruent by ${crit}?`, ...mc(R, O[k], O.filter((_, i) => i !== k)),
      why: ['SAS needs the angle between two pairs of sides, so the second side must be $AC=DF$.', 'ASA needs the side between two pairs of angles, so the second angle must be at $B$ and $E$.', 'AAS needs two angles and a side not between them, so the second angle is at $C$ and $F$.'][k] + ' $BC=EF$ would give SSA, which proves nothing.' }; },
  III5: R => { const [step, ok, wrong] = R.pick([
      [r`Lines $m$ and $n$ are parallel, and $\angle1$ and $\angle2$ are alternate interior angles. Therefore $\angle1\cong\angle2$.`, 'Alternate Interior Angles Theorem', ['Vertical Angles Theorem', 'Corresponding Angles Postulate', 'Linear Pair Postulate']],
      [r`$\triangle ABC\cong\triangle DEF$. Therefore $\angle B\cong\angle E$.`, 'Corresponding parts of congruent triangles are congruent', ['Angle-Side-Angle', 'Reflexive Property', 'Definition of an angle bisector']],
      [r`$M$ is the midpoint of $\overline{AB}$. Therefore $AM=MB$.`, 'Definition of midpoint', ['Segment Addition Postulate', 'Reflexive Property', 'Definition of perpendicular bisector']],
      [r`Triangles $ABD$ and $CBD$ share side $\overline{BD}$. Therefore $BD=BD$.`, 'Reflexive Property', ['Symmetric Property', 'Transitive Property', 'Definition of congruent segments']]]);
    return { type: 'one', stem: `One step of a proof reads: ${step} Which reason justifies this step?`, ...mc(R, ok, wrong), why: `The step is justified by: ${ok.toLowerCase()}. Each line of a proof needs the one reason that directly licenses it.` }; },
  III6: R => { const Ln = R.pick([12, 15, 20, 24]), th = R.pick([50, 55, 62, 68, 70]), v = Math.round(Ln * Math.sin(th * Math.PI / 180) * 10) / 10;
    return { type: 'num', stem: r`A ${Ln}-foot ladder leans against a wall and makes an angle of $${th}^{\circ}$ with the ground. How high up the wall does the ladder reach, in feet? Round to the nearest tenth.`, ans: v, why: r`$\sin${th}^{\circ}=\dfrac{h}{${Ln}}$, so $h=${Ln}\sin${th}^{\circ}\approx${v}$. Use degree mode.` }; },
  III7: R => { const h = R.pick([-4, -3, -2, 2, 3, 5]), k = R.pick([-5, -3, -1, 1, 2, 4]), rr = R.int(2, 6), F = h * h + k * k - rr * rr;
    return { type: 'one', stem: r`What are the center and radius of the circle $x^{2}+y^{2}${sg(-2 * h)}x${sg(-2 * k)}y${sgz(F)}=0$?`, ...mc(R, `Center $(${h},${k})$, radius $${rr}$`, [`Center $(${-h},${-k})$, radius $${rr}$`, `Center $(${h},${k})$, radius $${rr * rr}$`, `Center $(${-h},${-k})$, radius $${rr * rr}$`]),
      why: r`Complete the square: $(${lin(-h)})^{2}+(${lin(-k).replace('x', 'y')})^{2}=${rr * rr}$. The right side is $r^{2}$.` }; },
  III8: R => { const [dx, dy, d] = R.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15]]), x1 = R.int(-5, 4), y1 = R.int(-5, 4), s = R.pick([1, -1]);
    return { type: 'num', stem: `What is the distance between the points $(${x1},${y1})$ and $(${x1 + dx},${y1 + s * dy})$?`, ans: d, why: r`$\sqrt{${dx}^{2}+${dy}^{2}}=\sqrt{${dx * dx + dy * dy}}=${d}$.` }; },
  III9: R => { const b1 = R.int(4, 9), b2 = b1 + 2 * R.int(1, 4), h = R.int(3, 8);
    return { type: 'num', stem: `A trapezoid has parallel sides of lengths ${b1} and ${b2} and a height of ${h}. What is its area?`, ans: (b1 + b2) * h / 2, why: r`$\dfrac12(${b1}+${b2})(${h})=${(b1 + b2) * h / 2}$.` }; },
  III10: R => { const rr = R.int(2, 6), h = R.int(3, 9);
    return { type: 'one', stem: `A cylinder has radius ${rr} and height ${h}. What is its volume?`, ...mc(R, `$${rr * rr * h}\\pi$`, [`$${2 * rr * h}\\pi$`, `$${piT(rr * rr * h, 3)}$`, `$${2 * rr * rr * h}\\pi$`]),
      why: r`$V=\pi r^{2}h=\pi(${rr})^{2}(${h})=${rr * rr * h}\pi$. The option $${2 * rr * h}\pi$ is the lateral surface area.` }; },
  IV1: R => { const [who, topic, list, bad] = R.pick([['A school', 'a later start time', 'the full enrollment list', ['Survey the first 100 students who arrive on Monday', 'Survey every student in one AP class', 'Post an online poll and count whoever responds']], ['A city library', 'longer weekend hours', 'the list of all cardholders', ['Survey people in the library on a Tuesday morning', 'Survey members of the library book club', 'Put a comment box at the front desk']], ['A gym', 'adding a swimming pool', 'the full membership list', ['Survey members who attend the 6 a.m. class', 'Survey members who follow the gym on social media', 'Ask members to email their opinion']]]);
    return { type: 'one', stem: `${who} wants to estimate the proportion of its members who favor ${topic}. Which method is most likely to give a representative sample?`, ...mc(R, `Survey 100 people chosen at random from ${list}`, bad),
      why: `Random selection from the whole population gives every member the same chance of being chosen. The other methods are convenience or voluntary-response samples.` }; },
  IV2: R => { let d = []; let v = R.int(3, 12); for (let i = 0; i < 7; i++) { d.push(v); v += R.int(1, 6); } const ask = R.pick(['median', 'range', 'interquartile range']), ans = ask === 'median' ? d[3] : ask === 'range' ? d[6] - d[0] : d[5] - d[1];
    return { type: 'num', stem: `What is the ${ask} of this data set? ${R.shuffle(d).join(', ')}`, ans, why: `In order: ${d.join(', ')}. ` + (ask === 'median' ? `The middle value is ${d[3]}.` : ask === 'range' ? `$${d[6]}-${d[0]}=${ans}$.` : `$Q_{1}=${d[1]}$ and $Q_{3}=${d[5]}$, so the IQR is ${ans}.`) }; },
  IV3: R => { const n = () => 10 * R.int(2, 7); let a, b, c, d; do { a = n(); b = n(); c = n(); d = 200 - a - b - c; } while (d < 20 || d > 80);
    const [text, num] = R.pick([['are in grade 10 and do not play a sport', d], ['are in grade 9 and play a sport', a], ['play a sport', a + c], ['are in grade 10', c + d]]);
    return { type: 'num', html: tbl(['', 'Plays a sport', 'No sport', 'Total'], [['Grade 9', a, b, a + b], ['Grade 10', c, d, c + d], ['Total', a + c, b + d, 200]]), stem: `What percent of all the students in the table ${text}?`, ans: num / 2, why: r`$\dfrac{${num}}{200}=${num / 2}\%$. "Of all the students" means the grand total is the denominator.` }; },
  IV4: R => { const a = R.pick([8, 12, 15, 20]), b = R.pick([1.5, 2.5, 3.5, 4.5]), x0 = R.pick([4, 6, 8, 10]);
    return { type: 'num', stem: r`The regression line $\hat{y}=${a}+${b}x$ models the cost $y$, in dollars, of a delivery of $x$ miles. What cost does the model predict for a delivery of ${x0} miles?`, ans: a + b * x0, why: `$${a}+${b}(${x0})=${a + b * x0}$ dollars.` }; },
  IV5: R => { const pa = R.pick([0.3, 0.4, 0.5, 0.6]), pb = R.pick([0.2, 0.3, 0.5]), pab = R.pick([0.1, 0.15, 0.2]), v = Math.round((pa + pb - pab) * 100) / 100;
    return { type: 'num', stem: r`$P(A)=${pa}$, $P(B)=${pb}$ and $P(A\cap B)=${pab}$. What is $P(A\cup B)$?`, ans: v, why: `$${pa}+${pb}-${pab}=${v}$.` }; },
  IV6: R => { const n = R.int(7, 10), k = R.int(2, 4), f = x => x <= 1 ? 1 : x * f(x - 1), v = f(n) / (f(k) * f(n - k));
    return { type: 'num', stem: `A committee of ${k} is chosen from ${n} teachers. How many different committees are possible?`, ans: v, why: r`Order does not matter: $\,{}_{${n}}C_{${k}}=\dfrac{${n}!}{${k}!\,${n - k}!}=${v}$.` }; },
  IV7: R => { const [x, p, y] = R.pick([[40, 0.5, 100], [30, 0.25, 100], [20, 0.1, 250], [45, 0.4, 100], [60, 0.75, 100]]), eb = p * y, hi = eb > x ? 'B' : 'A', d = Math.abs(eb - x);
    return { type: 'one', stem: r`Option A pays \$${x} for certain. Option B pays \$${y} with probability ${p} and nothing otherwise. Which option has the greater expected value, and by how much?`,
      ...mc(R, r`Option ${hi}, by \$${d}`, [r`Option ${hi === 'A' ? 'B' : 'A'}, by \$${d}`, r`Option B, by \$${y - x}`, 'The expected values are equal']), why: r`$E(B)=${p}\times${y}=${eb}$ dollars, compared with ${x} for option A.` }; },
  IV8: R => { const mu = R.pick([50, 70, 100, 500]), sd = R.pick([4, 8, 10, 20]), z = R.pick([-2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 2]);
    return { type: 'num', stem: r`A distribution has mean ${mu} and standard deviation ${sd}. What is the $z$-score of the value ${mu + z * sd}?`, ans: z, why: r`$z=\dfrac{${mu + z * sd}-${mu}}{${sd}}=${z}$.` }; },
};

// teaching-task items for tests, tagged by sub-area
const T = (sub, stem, opts, ans, why, type = 'one') => ({ sub, type, teach: true, stem, opts, ans, why });
const teachBank = [
  T('IA', r`A student claims $\sqrt{a^{2}+b^{2}}=a+b$ because "the square root undoes the squares." Which values best show the claim is false?`, [r`$a=0,\ b=5$`, r`$a=3,\ b=4$`, r`$a=2,\ b=0$`, r`$a=0,\ b=0$`], 1, r`$\sqrt{9+16}=5$ but $3+4=7$. When either value is 0 the false rule happens to hold.`),
  T('IA', r`A student writes $2^{-3}=-8$. Which explanation would best help the student correct the idea?`, [`"A negative exponent always gives a negative answer, but the value is $-6$."`, `"Follow the pattern $2^{3}=8,\\ 2^{2}=4,\\ 2^{1}=2,\\ 2^{0}=1$. Each step divides by 2, so $2^{-3}=\\frac18$."`, `"Negative exponents are undefined for whole-number bases."`, `"Just memorize that a negative exponent means flip."`], 1, `The pattern argument explains why the rule holds and connects to what the student already knows.`),
  T('IA', r`A student converts 3 square feet to square inches by computing $3\times12=36$. What should the teacher point out?`, [`The answer is correct`, `Each of the two dimensions converts by 12, so the factor is $12^{2}$ and the answer is 432`, `The student should divide by 12`, `The factor should be $12^{3}$`], 1, `One square foot is a 12 inch by 12 inch square, which is 144 square inches.`),
  T('IA', `Four students make claims about numbers. Which claims are correct? Select <b>all</b> that apply.`, [`"The product of two irrational numbers is always irrational."`, `"$0.999\\ldots$ is equal to 1."`, `"Every integer is a rational number."`, `"$\\sqrt{49}$ is irrational."`], [1, 2], r`$\sqrt2\cdot\sqrt2=2$ is rational, and $\sqrt{49}=7$. Every integer $n$ equals $\frac{n}{1}$.`, 'multi'),
  T('IB', r`A student solves $3(x-4)=18$ as follows. Step 1: $3x-4=18$. Step 2: $3x=22$. Step 3: $x=\dfrac{22}{3}$. Where is the first error?`, [`Step 1, because the 3 was not distributed to the $-4$`, `Step 2, because 4 should have been subtracted`, `Step 3, because the division is wrong`, `There is no error`], 0, `Distributing gives $3x-12=18$, so $x=10$. Steps 2 and 3 follow correctly from the wrong Step 1.`),
  T('IB', `A teacher is sequencing equations for students who are new to solving linear equations. Which order goes from least to most demanding?`, [r`$3x+5=20$; $x+5=12$; $3(x+5)=2x+21$; $3x+5=x+13$`, r`$x+5=12$; $3x+5=20$; $3x+5=x+13$; $3(x+5)=2x+21$`, r`$3(x+5)=2x+21$; $3x+5=x+13$; $3x+5=20$; $x+5=12$`, r`$x+5=12$; $3x+5=x+13$; $3x+5=20$; $3(x+5)=2x+21$`], 1, `One step, then two steps, then variables on both sides, then distribution with variables on both sides.`),
  T('IB', r`A student writes $(x+3)^{2}=x^{2}+9$. Which representation would best help the student see what is missing?`, [`A number line showing $x$ and $x+3$`, `Substituting $x=0$ into both sides`, r`An area model of a square with side $x+3$, split into four regions`, r`The graph of $y=x^{2}$`], 2, r`The area model shows two extra rectangles of area $3x$, giving the missing $6x$. Substituting $x=0$ gives 9 on both sides and hides the error.`),
  T('IB', r`A student graphs $y>2x+1$ by drawing a solid line through $(0,1)$ with slope 2 and shading below the line. Which errors did the student make? Select <b>all</b> that apply.`, [`The boundary should be dashed`, `The region above the line should be shaded`, `The slope of the boundary is wrong`, `The $y$-intercept of the boundary is wrong`], [0, 1], `A strict inequality needs a dashed boundary, and "greater than" shades above. The line itself is drawn correctly.`, 'multi'),
  T('IIA', r`A student says, "$f(x)=x^{2}$ has the inverse function $f^{-1}(x)=\sqrt{x}$ for all real $x$." What is the best response?`, [`The statement is correct`, r`$f$ is not one-to-one on all real numbers, so the domain must be restricted, for example to $x\ge0$`, r`The inverse should be $f^{-1}(x)=\dfrac{1}{x^{2}}$`, r`The inverse should be $f^{-1}(x)=-\sqrt{x}$`], 1, r`Both $2$ and $-2$ map to 4, so the unrestricted function has no inverse function.`),
  T('IIA', r`A student claims $\sin(2x)=2\sin x$ for all $x$. Which value of $x$ best shows the claim is false?`, [r`$x=0$`, r`$x=\pi$`, r`$x=\dfrac{\pi}{2}$`, r`$x=2\pi$`], 2, r`$\sin\pi=0$ but $2\sin\dfrac{\pi}{2}=2$. At $0$, $\pi$ and $2\pi$ both sides equal 0.`),
  T('IIA', r`For $f(x)=2^{x}$, a student says, "Adding 3 to $x$ adds 6 to the output." Which statement is correct?`, [r`$f(x+3)=f(x)+6$`, r`$f(x+3)=f(x)+8$`, r`$f(x+3)=8f(x)$`, r`$f(x+3)=6f(x)$`], 2, r`$2^{x+3}=2^{x}\cdot2^{3}=8\cdot2^{x}$. Equal steps in $x$ multiply the output by a constant factor.`),
  T('IIA', r`A student claims $\log(x+y)=\log x+\log y$. Which pair of values best shows the claim is false?`, [r`$x=2,\ y=2$`, r`$x=3,\ y=\dfrac32$`, r`$x=1,\ y=1$`, r`$x=4,\ y=\dfrac43$`], 2, r`$\log2\neq\log1+\log1=0$. In the other pairs $x+y=xy$, so the false rule happens to give a true statement.`),
  T('IIB', r`A student says, "If $f'(c)=0$, then $f$ has a maximum or minimum at $c$." Which function gives a counterexample at $c=0$?`, [r`$f(x)=x^{2}$`, r`$f(x)=x^{3}$`, r`$f(x)=-x^{2}$`, r`$f(x)=|x|$`], 1, r`For $x^{3}$, $f'(0)=0$ but the function increases through 0. $|x|$ is not differentiable at 0, so it does not meet the hypothesis.`),
  T('IIB', r`A student computes $\displaystyle\int_{-1}^{1}\dfrac{1}{x^{2}}\,dx=\left[-\dfrac1x\right]_{-1}^{1}=-2$. What is wrong with this work?`, [`Nothing, the work is correct`, `The antiderivative should be $\\ln(x^{2})$`, `The integrand is not continuous on $[-1,1]$, so the Fundamental Theorem does not apply`, `The limits were substituted in the wrong order`], 2, `There is a vertical asymptote at $x=0$. A positive function cannot have a negative integral, which is the clue.`),
  T('IIB', r`A student says, "$\displaystyle\lim_{x\to2}f(x)$ always equals $f(2)$." Which function shows this is false?`, [r`$f(x)=x+2$`, r`$f(x)=x^{2}$`, r`$f(x)=|x-2|$`, r`$f(x)=\dfrac{x^{2}-4}{x-2}$ for $x\neq2$, with $f(2)=10$`], 3, `The limit is 4 but the function value is 10. The other three functions are continuous at 2.`),
  T('IIB', r`A student says, "If $f''(c)=0$, then the graph of $f$ has an inflection point at $c$." Which function gives a counterexample at $c=0$?`, [r`$f(x)=x^{3}$`, r`$f(x)=\sin x$`, r`$f(x)=x^{4}$`, r`$f(x)=x^{5}$`], 2, r`For $x^{4}$, $f''(0)=0$ but $f''(x)=12x^{2}$ never changes sign, so the graph stays concave up.`),
  T('III', `A student says, "All rectangles are similar because all of their angles are right angles." Which pair of rectangles is a counterexample?`, [`2 by 3 and 4 by 6`, `Two squares with different side lengths`, `2 by 3 and 2 by 5`, `1 by 2 and 3 by 6`], 2, r`$\frac22\neq\frac53$, so the sides are not proportional even though the angles match. The other pairs are similar.`),
  T('III', `Which definition of a circle is mathematically precise?`, [`A round shape with no corners`, `The set of all points equidistant from a given point`, `The set of all points in a plane that are a given distance from a given point`, `A closed curve`], 2, `Without "in a plane" the definition describes a sphere. Informal descriptions fit ellipses and other curves too.`),
  T('III', r`A triangle has sides 5 and 6 with an included angle of $60^{\circ}$. A student finds the third side as $\sqrt{5^{2}+6^{2}}$. What should the teacher say?`, [`The work is correct`, r`The Pythagorean theorem applies only to right triangles; the Law of Cosines gives $\sqrt{31}$`, r`The student should use the Law of Sines and get $\sqrt{61}$`, r`The student should add the sides and get 11`], 1, r`$c^{2}=25+36-2(5)(6)\cos60^{\circ}=31$.`),
  T('III', `A student claims two triangles are congruent because they have two pairs of congruent sides and one pair of congruent angles. What extra condition makes the claim valid?`, [`The triangles are both acute`, `The congruent angles are included between the congruent sides`, `The congruent angles are opposite the shorter sides`, `No extra condition is needed`], 1, `With the angle between the two sides this is SAS. Otherwise it is SSA, which can give two different triangles.`),
  T('IV', `House prices on a street are \\$210,000, \\$225,000, \\$230,000, \\$240,000 and \\$1,900,000. A student reports the mean as the typical price. What is the best response?`, [`The mean is the best choice because it uses every value`, `The median is better because the one very high price pulls the mean far above most values`, `The mode is better because prices repeat`, `The range is the best measure of a typical price`], 1, `The mean is \\$561,000, higher than four of the five prices. The median, \\$230,000, describes the typical house.`),
  T('IV', r`A student says, "$P(A\text{ or }B)=P(A)+P(B)$ always." Which example with one roll of a die shows the claim is false?`, [`$A$: rolling an even number. $B$: rolling an odd number`, `$A$: rolling a 1. $B$: rolling a 6`, `$A$: rolling an even number. $B$: rolling a number greater than 3`, `$A$: rolling a 2. $B$: rolling a 5`], 2, r`The outcomes 4 and 6 are in both events, so adding gives $\frac36+\frac36=1$ but the true probability is $\frac46$. The other pairs do not overlap.`),
  T('IV', `Monthly ice cream sales and drownings in a town have correlation $r=0.9$. A student concludes that eating ice cream causes drowning. What is the best response?`, [`The conclusion is valid because $r$ is close to 1`, `The conclusion would be valid if $r$ were exactly 1`, `Both variables likely rise with a third variable, hot weather, so correlation alone does not show causation`, `The correlation must have been calculated incorrectly`], 2, `A lurking variable can drive both quantities. Only a randomized experiment supports a causal claim.`),
  T('IV', `A fair coin lands heads five times in a row. A student says, "Tails is due, so the next flip is more likely to be tails." What is the best response?`, [`The student is right, because results even out`, `The flips are independent, so the probability of tails is still $\\frac12$`, `Heads is now more likely, because the coin is on a streak`, `The probability of tails is now $\\frac56$`], 1, `The coin has no memory. Long-run averages even out through many new flips, not by correcting past ones.`),
];
module.exports = { bank, teachBank };
