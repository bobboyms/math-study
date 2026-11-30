import React, {useRef, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';

// O domínio de uma função de duas variáveis é uma região do plano (lição
// 9.29). Três funções, escolhidas por botões:
//   √(1 − x² − y²): o disco x² + y² ≤ 1, com a borda (linha cheia);
//   √(y − x²): a região acima da parábola y = x², com a borda;
//   1/(x − y): o plano inteiro menos a reta y = x (tracejada: fica de fora).
// O aluno arrasta o ponto P (ou usa os deslizantes). O painel faz o teste da
// restrição com os números de P e diz se P está no domínio; se está, calcula
// o valor da função.

const W = 340;
const PAD = 26;
const R = 2;
const UNIT = (W - 2 * PAD) / (2 * R);
const toneVar = (k) => `var(--mv-tone-${k})`;
const sx = (x) => PAD + (x + R) * UNIT;
const sy = (y) => PAD + (R - y) * UNIT;

const clean = (v) => {
  const r = Math.round(v * 1e6) / 1e6;
  return Object.is(r, -0) ? 0 : r;
};
const num = (v, digits = 2) => {
  const r = Number(clean(v).toFixed(digits));
  return String(Object.is(r, -0) ? 0 : r).replace('.', '{,}');
};
const sq = (v) => (v < 0 ? `(${num(v)})^2` : `${num(v)}^2`);
const pairTex = (x, y) => {
  const a = num(x);
  const b = num(y);
  const sep = a.includes('{,}') || b.includes('{,}') ? ';' : ',';
  return `(${a}${sep}\\ ${b})`;
};

const CASOS = {
  disco: {
    botao: '√(1 − x² − y²)',
    nome: 'f(x,\\ y) = \\sqrt{1 - x^2 - y^2}',
    regra: '1 - x^2 - y^2 \\ge 0',
    teste: (x, y) => clean(1 - x * x - y * y),
    conta: (x, y, v) => `1 - x^2 - y^2 = 1 - ${sq(x)} - ${sq(y)} = ${num(v)}`,
    dentro: (v) => v >= 0,
    valor: (v) => (Number.isInteger(Math.sqrt(v) * 100) || Math.abs(Math.sqrt(v) * 100 - Math.round(Math.sqrt(v) * 100)) < 1e-9
      ? `f(P) = \\sqrt{${num(v)}} = ${num(Math.sqrt(v))}`
      : `f(P) = \\sqrt{${num(v)}} \\approx ${num(Math.sqrt(v))}`),
    nao: 'a raiz de um número negativo não existe nos reais',
  },
  parabola: {
    botao: '√(y − x²)',
    nome: 'g(x,\\ y) = \\sqrt{y - x^2}',
    regra: 'y - x^2 \\ge 0',
    teste: (x, y) => clean(y - x * x),
    conta: (x, y, v) => `y - x^2 = ${num(y)} - ${sq(x)} = ${num(v)}`,
    dentro: (v) => v >= 0,
    valor: (v) => (Math.abs(Math.sqrt(v) * 100 - Math.round(Math.sqrt(v) * 100)) < 1e-9
      ? `g(P) = \\sqrt{${num(v)}} = ${num(Math.sqrt(v))}`
      : `g(P) = \\sqrt{${num(v)}} \\approx ${num(Math.sqrt(v))}`),
    nao: 'a raiz de um número negativo não existe nos reais',
  },
  reta: {
    botao: '1/(x − y)',
    nome: 'h(x,\\ y) = \\frac{1}{x - y}',
    regra: 'x - y \\ne 0',
    teste: (x, y) => clean(x - y),
    conta: (x, y, v) => `x - y = ${num(x)} - ${y < 0 ? `(${num(y)})` : num(y)} = ${num(v)}`,
    dentro: (v) => v !== 0,
    valor: (v) => {
      const h = 1 / v;
      const exact = Math.abs(h * 100 - Math.round(h * 100)) < 1e-9;
      return `h(P) = \\frac{1}{${num(v)}} ${exact ? '=' : '\\approx'} ${num(h)}`;
    },
    nao: 'não existe divisão por zero',
  },
};
const ORDEM = ['disco', 'parabola', 'reta'];

function regiao(caso) {
  if (caso === 'disco') {
    return (
      <>
        <circle cx={sx(0)} cy={sy(0)} r={UNIT} fill={toneVar(1)} fillOpacity={0.22} />
        <circle cx={sx(0)} cy={sy(0)} r={UNIT} fill="none" stroke={toneVar(1)} strokeWidth={2.2} />
      </>
    );
  }
  if (caso === 'parabola') {
    const top = Math.sqrt(R);
    const curve = [];
    for (let k = 0; k <= 80; k += 1) {
      const x = -top + (2 * top * k) / 80;
      curve.push([sx(x), sy(x * x)]);
    }
    const poly = curve.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
    return (
      <>
        <polygon points={poly} fill={toneVar(1)} fillOpacity={0.22} />
        <polyline points={poly} fill="none" stroke={toneVar(1)} strokeWidth={2.2} />
      </>
    );
  }
  return (
    <>
      <rect x={sx(-R)} y={sy(R)} width={2 * R * UNIT} height={2 * R * UNIT} fill={toneVar(1)} fillOpacity={0.22} />
      <line x1={sx(-R)} y1={sy(-R)} x2={sx(R)} y2={sy(R)} stroke="var(--mv-paper)" strokeWidth={5} />
      <line x1={sx(-R)} y1={sy(-R)} x2={sx(R)} y2={sy(R)} stroke={toneVar(3)} strokeWidth={2.2} strokeDasharray="7 5" />
    </>
  );
}

export default function FuncVariasDominio({inicio = [0.6, 0.7], caso: casoInicial = 'disco', caption, explorer = 'func-varias-dominio'}) {
  const [caso, setCaso] = useState(casoInicial);
  const [p, setP] = useState(inicio);
  const svgRef = useRef(null);
  const dragging = useRef(false);
  const C = CASOS[caso];
  const [x, y] = p;
  const v = C.teste(x, y);
  const ok = C.dentro(v);

  const moveTo = (evt) => {
    const svg = svgRef.current;
    if (!svg) return;
    const box = svg.getBoundingClientRect();
    const px = ((evt.clientX - box.left) / box.width) * W;
    const py = ((evt.clientY - box.top) / box.height) * W;
    const nx = Math.max(-R, Math.min(R, Math.round(((px - PAD) / UNIT - R) * 10) / 10));
    const ny = Math.max(-R, Math.min(R, Math.round((R - (py - PAD) / UNIT) * 10) / 10));
    setP([clean(nx), clean(ny)]);
  };

  const ticks = [-1, 1];
  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <div className={shared.buttons} style={{marginTop: 0, marginBottom: '0.6rem'}}>
        {ORDEM.map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={caso === k}
            style={caso === k ? {borderColor: 'var(--mv-tone-1)', borderWidth: 2, fontWeight: 600} : undefined}
            onClick={() => setCaso(k)}
          >
            {CASOS[k].botao}
          </button>
        ))}
      </div>
      <figure className={geo.figure} style={{margin: 0}}>
        <svg
          ref={svgRef}
          className={geo.svg}
          viewBox={`0 0 ${W} ${W}`}
          style={{maxWidth: `${W}px`, touchAction: 'none', cursor: 'pointer'}}
          role="img"
          aria-label="Plano xy com o domínio da função pintado e um ponto P que pode ser arrastado."
          onPointerDown={(e) => {
            dragging.current = true;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            moveTo(e);
          }}
          onPointerMove={(e) => dragging.current && moveTo(e)}
          onPointerUp={() => {
            dragging.current = false;
          }}
        >
          {[-2, -1, 0, 1, 2].map((k) => (
            <g key={`g${k}`}>
              <line x1={sx(k)} x2={sx(k)} y1={sy(-R)} y2={sy(R)} stroke="var(--mv-guide)" strokeWidth={0.6} strokeOpacity={0.5} />
              <line y1={sy(k)} y2={sy(k)} x1={sx(-R)} x2={sx(R)} stroke="var(--mv-guide)" strokeWidth={0.6} strokeOpacity={0.5} />
            </g>
          ))}
          {regiao(caso)}
          <line x1={sx(-R)} x2={sx(R) + 8} y1={sy(0)} y2={sy(0)} stroke="var(--ifm-font-color-base)" strokeWidth={1.2} />
          <line y1={sy(-R)} y2={sy(R) - 8} x1={sx(0)} x2={sx(0)} stroke="var(--ifm-font-color-base)" strokeWidth={1.2} />
          <path d={`M ${sx(R) + 12} ${sy(0)} l -9 -4.5 l 0 9 Z`} fill="var(--ifm-font-color-base)" />
          <path d={`M ${sx(0)} ${sy(R) - 12} l -4.5 9 l 9 0 Z`} fill="var(--ifm-font-color-base)" />
          <SvgMath x={sx(R) + 4} y={sy(0) + 14} anchor="end" fontSize={14} math="x" />
          <SvgMath x={sx(0) + 10} y={sy(R) - 4} anchor="start" fontSize={14} math="y" />
          {/* Os números ficam fora do círculo de raio 1: em cima dele, o halo
              apagaria pedaços da borda do disco. */}
          {ticks.map((k) => (
            <g key={`t${k}`}>
              <SvgMath x={sx(k) + 5 * k} y={sy(0) + 12} anchor={k > 0 ? 'start' : 'end'} fontSize={12} math={`${k}`} halo />
              <SvgMath x={sx(0) - 6} y={sy(k) - 10 * k} anchor="end" fontSize={12} math={`${k}`} halo />
            </g>
          ))}
          <circle
            cx={sx(x)}
            cy={sy(y)}
            r={7}
            fill={ok ? toneVar(2) : 'var(--mv-paper)'}
            stroke={ok ? 'var(--mv-paper)' : toneVar(3)}
            strokeWidth={ok ? 1.5 : 3}
          />
          <SvgMath
            x={sx(x) + (x > 1.2 ? -12 : 12)}
            y={sy(y) + (y > 1.6 ? 16 : -14)}
            anchor={x > 1.2 ? 'end' : 'start'}
            fontSize={15}
            tone={ok ? 2 : 3}
            halo
            math="P"
          />
        </svg>
        {caption && <figcaption className={geo.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>x de P: {String(x).replace('.', ',').replace('-', '−')}</span>
          <input type="range" min={-R} max={R} step={0.1} value={x} onChange={(e) => setP([clean(Number(e.target.value)), y])} />
        </label>
        <label className={shared.control}>
          <span>y de P: {String(y).replace('.', ',').replace('-', '−')}</span>
          <input type="range" min={-R} max={R} step={0.1} value={y} onChange={(e) => setP([x, clean(Number(e.target.value))])} />
        </label>
      </div>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`${C.nome} \\qquad \\text{exige } ${C.regra}`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`P = ${pairTex(x, y)}: \\quad ${C.conta(x, y, v)}`} />
        </p>
        <p style={{color: ok ? toneVar(2) : toneVar(3), fontWeight: 600}}>
          {ok ? 'P está no domínio.' : `P está fora do domínio: ${C.nao}.`}
        </p>
        {ok && (
          <p className={shared.formula}>
            <Formula math={C.valor(v)} />
          </p>
        )}
      </div>
    </div>
  );
}
