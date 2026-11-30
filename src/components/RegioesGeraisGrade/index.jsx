import React, {useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {numTex, numText, eqTex} from '../MapaDeNivel/contorno';

// A soma de Riemann numa região que não é retângulo (lição 9.45).
//
// A região R fica dentro de um retângulo Q, dividido em n × n células. Cada
// célula cujo centro está em R é pintada (mais forte onde f é maior) e entra
// na soma com f(centro) × área da célula; as outras entram com f = 0. As
// células que a borda de R corta (achadas testando 7 × 7 pontos de cada
// uma) ficam contornadas em laranja: são elas que fazem a soma errar, e a
// área total delas cai pela metade cada vez que n dobra.
//
// Props: f, inside(x, y), q = {x: [x0, x1], y: [y0, y1]} (o retângulo Q),
// border = {a, b, lo, hi} (a borda de R desenhada como região do tipo I),
// ns (lista de valores de n), exact e unit (LaTeX da unidade), digits.

const toneVar = (t) => (t ? `var(--mv-tone-${t})` : 'var(--mv-guide)');
const INK = 'var(--ifm-color-emphasis-700)';
const PAD = 30;

export default function RegioesGeraisGrade({
  f,
  inside,
  q,
  border,
  ns = [3, 6, 12, 24, 48],
  initial = 1,
  exact,
  unit: un = '',
  areaUnit = '',
  margin = 0.4,
  width = 380,
  caption,
  explorer = 'regioes-gerais-grade',
}) {
  const [k, setK] = useState(initial);
  const n = ns[k];
  const [qx0, qx1] = q.x;
  const [qy0, qy1] = q.y;
  const x0 = qx0 - margin;
  const x1 = qx1 + margin;
  const y0 = Math.min(qy0 - margin, -margin);
  const y1 = qy1 + margin;
  const u = (width - 2 * PAD) / (x1 - x0);
  const H = u * (y1 - y0) + 2 * PAD;
  const X = (v) => PAD + (v - x0) * u;
  const Y = (v) => H - PAD - (v - y0) * u;

  const data = useMemo(() => {
    const dx = (qx1 - qx0) / n;
    const dy = (qy1 - qy0) / n;
    const cells = [];
    let sum = 0;
    let count = 0;
    let cut = 0;
    let fmin = Infinity;
    let fmax = -Infinity;
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < n; j += 1) {
        const cx = qx0 + (i + 0.5) * dx;
        const cy = qy0 + (j + 0.5) * dy;
        const isIn = Boolean(inside(cx, cy));
        let any = false;
        let all = true;
        for (let a = 0; a <= 6; a += 1) {
          for (let b = 0; b <= 6; b += 1) {
            const v = Boolean(inside(qx0 + (i + a / 6) * dx, qy0 + (j + b / 6) * dy));
            any = any || v;
            all = all && v;
          }
        }
        const border2 = any && !all;
        if (border2) cut += 1;
        const fv = isIn ? f(cx, cy) : 0;
        if (isIn) {
          count += 1;
          sum += fv * dx * dy;
          fmin = Math.min(fmin, fv);
          fmax = Math.max(fmax, fv);
        }
        cells.push({i, j, cx, cy, isIn, border: border2, fv});
      }
    }
    return {cells, sum, count, cut, dx, dy, fmin, fmax};
  }, [f, inside, n, qx0, qx1, qy0, qy1]);

  const outline = useMemo(() => {
    const pts = [];
    const N = 120;
    for (let i = 0; i <= N; i += 1) {
      const s = border.a + ((border.b - border.a) * i) / N;
      pts.push([s, border.lo(s)]);
    }
    for (let i = N; i >= 0; i -= 1) {
      const s = border.a + ((border.b - border.a) * i) / N;
      pts.push([s, border.hi(s)]);
    }
    return `${pts.map(([a, b], m) => `${m ? 'L' : 'M'} ${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join(' ')} Z`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [border, width]);

  const {cells, sum, count, cut, dx, dy, fmin, fmax} = data;
  const span = fmax - fmin || 1;
  const cw = dx * u;
  const ch = dy * u;
  const ticksX = [];
  for (let v = Math.ceil(x0); v <= x1 - 0.2; v += 1) if (v !== 0) ticksX.push(v);
  const ticksY = [];
  for (let v = Math.ceil(y0); v <= y1 - 0.2; v += 1) if (v !== 0) ticksY.push(v);

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${width} ${H.toFixed(1)}`}
          style={{display: 'block', width: '100%', maxWidth: `${width}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Retângulo dividido em ${n} por ${n} células; ${count} têm o centro dentro da região e entram na soma.`}
        >
          {cells.map((c) =>
            c.isIn ? (
              <rect
                key={`c${c.i}-${c.j}`}
                x={X(qx0 + c.i * dx)}
                y={Y(qy0 + (c.j + 1) * dy)}
                width={cw}
                height={ch}
                fill={toneVar(1)}
                fillOpacity={0.18 + 0.5 * ((c.fv - fmin) / span)}
              />
            ) : null,
          )}
          {/* malha de Q */}
          {Array.from({length: n + 1}, (_, i) => (
            <line key={`gx${i}`} x1={X(qx0 + i * dx)} y1={Y(qy0)} x2={X(qx0 + i * dx)} y2={Y(qy1)} stroke="var(--ifm-color-emphasis-400)" strokeWidth={n > 24 ? 0.3 : 0.7} />
          ))}
          {Array.from({length: n + 1}, (_, j) => (
            <line key={`gy${j}`} x1={X(qx0)} y1={Y(qy0 + j * dy)} x2={X(qx1)} y2={Y(qy0 + j * dy)} stroke="var(--ifm-color-emphasis-400)" strokeWidth={n > 24 ? 0.3 : 0.7} />
          ))}
          {cells
            .filter((c) => c.border)
            .map((c) => (
              <rect
                key={`b${c.i}-${c.j}`}
                x={X(qx0 + c.i * dx)}
                y={Y(qy0 + (c.j + 1) * dy)}
                width={cw}
                height={ch}
                fill="none"
                stroke={toneVar(2)}
                strokeWidth={n > 24 ? 0.9 : 1.6}
              />
            ))}
          <rect x={X(qx0)} y={Y(qy1)} width={X(qx1) - X(qx0)} height={Y(qy0) - Y(qy1)} fill="none" stroke={INK} strokeWidth={1.2} strokeDasharray="5 4" />
          <path d={outline} fill="none" stroke={toneVar(1)} strokeWidth={2.4} strokeLinejoin="round" />
          {n <= 6 &&
            cells.map((c) => (
              <circle key={`p${c.i}-${c.j}`} cx={X(c.cx)} cy={Y(c.cy)} r={2.6} fill={c.isIn ? INK : 'var(--mv-paper)'} stroke={INK} strokeWidth={1} />
            ))}
          {/* eixos */}
          <line x1={X(x0)} y1={Y(0)} x2={X(x1)} y2={Y(0)} stroke={INK} strokeWidth={1} />
          <line x1={X(0)} y1={Y(y0)} x2={X(0)} y2={Y(y1)} stroke={INK} strokeWidth={1} />
          {ticksX.map((v) => (
            <SvgMath key={`tx${v}`} x={X(v)} y={Y(0) + 13} math={numTex(v)} fontSize={12} space={30} halo />
          ))}
          {ticksY.map((v) => (
            <SvgMath key={`ty${v}`} x={X(0) - 7} y={Y(v)} math={numTex(v)} fontSize={12} anchor="end" space={30} halo />
          ))}
          <SvgMath x={X(qx1) + 4} y={Y(qy1) + 10} math="Q" fontSize={14} anchor="start" space={30} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          Com <Formula math={`n = ${n}`} />: {n * n} células, {count} com o centro em <Formula math="R" />.
        </p>
        <p className={shared.formula}>
          <Formula
            math={`\\sum f(\\text{centro}) \\times \\Delta A ${eqTex(sum, 3)} ${numTex(sum, 3)}${un ? `\\ ${un}` : ''}${exact !== undefined ? `\\quad (\\text{exato: } ${numTex(exact, 3)})` : ''}`}
          />
        </p>
        <p className={shared.formula}>
          Células cortadas pela borda (laranja): {cut}, com área{' '}
          <Formula math={`${eqTex(cut * dx * dy, 2)} ${numTex(cut * dx * dy, 2)}${areaUnit ? `\\ ${areaUnit}` : ''}`} />.
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Células por lado: <strong>n = {numText(n, 0)}</strong>
          </span>
          <input type="range" min={0} max={ns.length - 1} step={1} value={k} onChange={(e) => setK(Number(e.target.value))} aria-label="Número de células por lado" />
        </label>
      </div>
    </div>
  );
}
