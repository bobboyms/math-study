import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';

// A máquina de várias entradas (lição 9.29): o preço da corrida como função
// do par (d, t), e, com `entradas={3}`, da tripla (d, t, m), em que m é o
// multiplicador da tarifa dinâmica. Cada entrada tem o seu deslizante; a
// máquina mostra a fórmula, e a saída é um número só. O painel escreve a conta
// com os números trocados no lugar das letras.

const W = 480;
const toneVar = (k) => `var(--mv-tone-${k})`;

const num = (v, digits = 2) => {
  const r = Number(v.toFixed(digits));
  return String(Object.is(r, -0) ? 0 : r).replace('.', '{,}');
};
const money = (v) => v.toFixed(2).replace('.', '{,}');
const tuple = (vals) => {
  const parts = vals.map((v) => num(v));
  const sep = parts.some((p) => p.includes('{,}')) ? ';' : ',';
  return `(${parts.join(`${sep}\\ `)})`;
};

function arrowHead(x1, y1, x2, y2, size = 9) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const bx = x2 - ux * size;
  const by = y2 - uy * size;
  const nx = -uy * size * 0.5;
  const ny = ux * size * 0.5;
  return `M ${x2.toFixed(1)} ${y2.toFixed(1)} L ${(bx + nx).toFixed(1)} ${(by + ny).toFixed(1)} L ${(bx - nx).toFixed(1)} ${(by - ny).toFixed(1)} Z`;
}

const INPUTS = {
  d: {name: 'd', unit: '\\text{km}', text: 'Distância d (km)', min: 0, max: 20, step: 0.5},
  t: {name: 't', unit: '\\text{min}', text: 'Tempo t (min)', min: 0, max: 60, step: 1},
  m: {name: 'm', unit: '', text: 'Multiplicador m', min: 1, max: 2, step: 0.1},
};

export default function FuncVariasMaquina({entradas = 2, inicio, caption, explorer}) {
  const keys = entradas === 3 ? ['d', 't', 'm'] : ['d', 't'];
  const start = inicio ?? (entradas === 3 ? [10, 15, 1.6] : [10, 15]);
  const [vals, setVals] = useState(start);
  const v = Object.fromEntries(keys.map((k, i) => [k, vals[i]]));
  const base = 5 + 2 * v.d + 0.5 * v.t;
  const price = entradas === 3 ? v.m * base : base;

  const H = entradas === 3 ? 190 : 150;
  const midY = H / 2;
  const chipW = 112;
  const chipH = 34;
  const gap = 48;
  const ys = keys.map((_, i) => midY + (i - (keys.length - 1) / 2) * gap);
  const box = {x: 162, w: 196, h: entradas === 3 ? 96 : 76};
  const outX = 384;
  const outW = 90;

  const name = entradas === 3 ? 'P(d,\\ t,\\ m)' : 'P(d,\\ t)';
  const rule = entradas === 3 ? 'm \\times (5 + 2d + 0{,}5t)' : '5 + 2d + 0{,}5t';
  const conta =
    entradas === 3
      ? `P${tuple([v.d, v.t, v.m])} = ${num(v.m)} \\times (5 + 2 \\times ${num(v.d)} + 0{,}5 \\times ${num(v.t)}) = ${money(price)}`
      : `P${tuple([v.d, v.t])} = 5 + 2 \\times ${num(v.d)} + 0{,}5 \\times ${num(v.t)} = ${money(price)}`;

  return (
    <div className={shared.wrapper} data-explorer={explorer ?? `func-varias-maquina-${entradas}`}>
      <figure className={geo.figure} style={{margin: 0}}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label={`Máquina com ${entradas} entradas e uma saída: o preço da corrida.`}
        >
          {keys.map((k, i) => {
            const y = ys[i];
            const inp = INPUTS[k];
            return (
              <g key={k}>
                <rect
                  x={8}
                  y={y - chipH / 2}
                  width={chipW}
                  height={chipH}
                  rx={6}
                  fill={toneVar(1)}
                  fillOpacity={0.1}
                  stroke={toneVar(1)}
                  strokeWidth={1.5}
                  strokeDasharray="5 4"
                />
                <SvgMath
                  x={8 + chipW / 2}
                  y={y}
                  fontSize={15}
                  math={`${inp.name} = ${num(v[k])}${inp.unit ? `\\ ${inp.unit}` : ''}`}
                />
                <line
                  x1={8 + chipW + 4}
                  y1={y}
                  x2={box.x - 2}
                  y2={midY + (y - midY) * 0.35}
                  stroke="var(--mv-guide)"
                  strokeWidth={1.6}
                />
                <path
                  d={arrowHead(8 + chipW + 4, y, box.x - 1, midY + (y - midY) * 0.35)}
                  fill="var(--mv-guide)"
                />
              </g>
            );
          })}
          <rect
            x={box.x}
            y={midY - box.h / 2}
            width={box.w}
            height={box.h}
            rx={10}
            fill="var(--ifm-color-emphasis-100)"
            stroke="var(--ifm-color-emphasis-500)"
            strokeWidth={1.5}
          />
          <SvgMath x={box.x + box.w / 2} y={midY - 15} fontSize={15} math={name} />
          <SvgMath x={box.x + box.w / 2} y={midY + 15} fontSize={15} math={`= ${rule}`} />
          <line x1={box.x + box.w} y1={midY} x2={outX - 4} y2={midY} stroke="var(--mv-guide)" strokeWidth={1.6} />
          <path d={arrowHead(box.x + box.w, midY, outX - 1, midY)} fill="var(--mv-guide)" />
          <rect
            x={outX}
            y={midY - chipH / 2}
            width={outW}
            height={chipH}
            rx={6}
            fill={toneVar(2)}
            fillOpacity={0.12}
            stroke={toneVar(2)}
            strokeWidth={1.8}
          />
          <SvgMath x={outX + outW / 2} y={midY} fontSize={15} tone={2} math={`\\text{R\\$ } ${money(price)}`} />
        </svg>
        {caption && <figcaption className={geo.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.controls}>
        {keys.map((k, i) => {
          const inp = INPUTS[k];
          return (
            <label key={k} className={shared.control}>
              <span>
                {inp.text}: {String(Number(vals[i].toFixed(2))).replace('.', ',')}
              </span>
              <input
                type="range"
                min={inp.min}
                max={inp.max}
                step={inp.step}
                value={vals[i]}
                onChange={(e) => {
                  const next = vals.slice();
                  next[i] = Number(e.target.value);
                  setVals(next);
                }}
              />
            </label>
          );
        })}
      </div>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={conta} />
        </p>
      </div>
    </div>
  );
}
