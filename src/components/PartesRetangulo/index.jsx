import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';

// A integração por partes como área (lição 9.49).
//
// No plano u × v, a curva (u(x), v(x)) vai do ponto P(a) ao ponto P(b).
// O retângulo grande [0, u(b)] × [0, v(b)], menos o pequeno [0, u(a)] × [0, v(a)],
// fica dividido pela curva em duas regiões:
//   - à esquerda da curva (tom 1), a integral de u dv;
//   - abaixo da curva (tom 2), a integral de v du.
// A animação percorre a curva de a até b e preenche as duas regiões; o
// retângulo tracejado do ponto que anda cresce pelo L da regra do produto.
// Deslizantes: as pontas a e b. O desenho exige u e v crescentes e positivos;
// a fórmula não exige.

const toneVar = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-800)';
const SOFT = 'var(--ifm-color-emphasis-400)';
const W = 440;
const H = 380;
const PAD = {l: 46, r: 18, t: 16, b: 38};
const WIN = {u1: 1.6, v1: 4.6};

const CASOS = {
  exp: {
    min: 0,
    max: 1.5,
    step: 0.05,
    a: 0,
    b: 1,
    u: (x) => x,
    v: (x) => Math.exp(x),
    uTex: 'u = x',
    vTex: 'v = e^x',
    dvTex: 'x\\,e^x\\,dx',
    duTex: 'e^x\\,dx',
    intA: (a, b) => (b - 1) * Math.exp(b) - (a - 1) * Math.exp(a),
    intB: (a, b) => Math.exp(b) - Math.exp(a),
    param: 'x',
    vTicks: [1, 2, 3, 4],
    uTicks: [0.5, 1, 1.5],
  },
  ln: {
    min: 1,
    max: 4.4,
    step: 0.01,
    a: 1,
    b: Math.E,
    u: (x) => Math.log(x),
    v: (x) => x,
    uTex: 'u = \\ln x',
    vTex: 'v = x',
    dvTex: '\\ln x\\,dx',
    duTex: 'x \\times \\tfrac{1}{x}\\,dx',
    intA: (a, b) => b * Math.log(b) - b - (a * Math.log(a) - a),
    intB: (a, b) => b - a,
    param: 'x',
    vTicks: [1, 2, 3, 4],
    uTicks: [0.5, 1, 1.5],
  },
};

const X = (u) => PAD.l + (u / WIN.u1) * (W - PAD.l - PAD.r);
const Y = (v) => PAD.t + ((WIN.v1 - v) / WIN.v1) * (H - PAD.t - PAD.b);
function Swatch({tone}) {
  return (
    <span
      aria-hidden="true"
      style={{display: 'inline-block', width: '0.8em', height: '0.8em', marginRight: '0.45em', borderRadius: '2px', background: toneVar(tone), opacity: 0.55, verticalAlign: '-0.05em'}}
    />
  );
}

const n3 = (v) => mathNumber(v, 3);
const pTex = (x) => (Math.abs(x - Math.E) < 1e-9 ? 'e' : mathNumber(x, 2));
const pTxt = (x) => (Math.abs(x - Math.E) < 1e-9 ? 'e ≈ 2,72' : String(Number(x.toFixed(2))).replace('.', ','));

export default function PartesRetangulo({
  caso = 'exp',
  initialA,
  initialB,
  sliders = true,
  caption,
  explorer = 'partes-retangulo',
}) {
  const C = CASOS[caso];
  const [a, setA] = useState(initialA ?? C.a);
  const [b, setB] = useState(initialB ?? C.b);
  const {ref, t, play, playing} = useAnimation({duration: 4});
  const s = a + (b - a) * ease(t / 3.4);
  const moving = playing && t < 3.4;

  const curve = (from, to, n = 80) => {
    const pts = [];
    for (let i = 0; i <= n; i += 1) {
      const x = from + ((to - from) * i) / n;
      pts.push([X(C.u(x)), Y(C.v(x))]);
    }
    return pts;
  };
  const path = (pts) => pts.map(([px, py], i) => `${i ? 'L' : 'M'} ${px.toFixed(1)} ${py.toFixed(1)}`).join(' ');
  const traced = curve(a, s);
  const ua = C.u(a);
  const va = C.v(a);
  const us = C.u(s);
  const vs = C.v(s);
  const ub = C.u(b);
  const vb = C.v(b);

  // região à esquerda da curva: do eixo v até a curva, de v(a) a v(s)
  const regA = `M ${X(0)} ${Y(va)} ${traced.map(([px, py]) => `L ${px.toFixed(1)} ${py.toFixed(1)}`).join(' ')} L ${X(0)} ${Y(vs)} Z`;
  // região abaixo da curva: do eixo u até a curva, de u(a) a u(s)
  const regB = `M ${X(ua)} ${Y(0)} ${traced.map(([px, py]) => `L ${px.toFixed(1)} ${py.toFixed(1)}`).join(' ')} L ${X(us)} ${Y(0)} Z`;

  const big = ub * vb;
  const small = ua * va;
  const IA = C.intA(a, b);
  const IB = C.intB(a, b);

  // posições dos rótulos das regiões (só no quadro parado)
  const sA = a + 0.62 * (b - a);
  const labA = [X(C.u(sA) / 2), Y((C.v(sA) + vb) / 2)];
  const wideA = X(C.u(sA)) - X(0) > 70 && Y(va) - Y(vb) > 40;
  const sB = a + 0.55 * (b - a);
  const labB = [X(C.u(sB)), Y(C.v(sB) / 2)];
  const wideB = X(ub) - X(ua) > 60;

  const setEnd = (which, value) => {
    if (which === 'a') setA(Math.min(value, b - 0.3));
    else setB(Math.max(value, a + 0.3));
  };

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Plano u por v com a curva (u, v) de ${C.uTex} e ${C.vTex}, de ${C.param} = ${pTxt(a)} a ${C.param} = ${pTxt(b)}. A região à esquerda da curva é a integral de u dv; a de baixo, a integral de v du; juntas formam o retângulo grande menos o pequeno.`}
        >
          {/* retângulo pequeno u(a) v(a) */}
          {small > 1e-9 && (
            <g>
              <rect x={X(0)} y={Y(va)} width={X(ua) - X(0)} height={Y(0) - Y(va)} fill={SOFT} opacity={0.35} />
              <rect x={X(0)} y={Y(va)} width={X(ua) - X(0)} height={Y(0) - Y(va)} fill="none" stroke={INK} strokeWidth={1} strokeDasharray="3 3" />
            </g>
          )}
          <path d={regA} fill={toneVar(1)} opacity={0.32} />
          <path d={regB} fill={toneVar(2)} opacity={0.32} />
          {/* retângulo do ponto que anda (o grande, no fim) */}
          <rect x={X(0)} y={Y(vs)} width={X(us) - X(0)} height={Y(0) - Y(vs)} fill="none" stroke={INK} strokeWidth={1.3} strokeDasharray="6 4" />
          {/* eixos */}
          <line x1={X(0)} y1={Y(0)} x2={X(WIN.u1)} y2={Y(0)} stroke={INK} strokeWidth={1.2} />
          <line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(WIN.v1)} stroke={INK} strokeWidth={1.2} />
          <SvgMath x={X(WIN.u1) - 2} y={Y(0) - 14} math="u" anchor="end" fontSize={15} space={20} />
          <SvgMath x={X(0) - 10} y={Y(WIN.v1) + 4} math="v" anchor="end" fontSize={15} space={20} />
          {C.uTicks.map((u) => (
            <g key={`u${u}`}>
              <line x1={X(u)} y1={Y(0) - 3} x2={X(u)} y2={Y(0) + 3} stroke={INK} />
              <SvgMath x={X(u)} y={Y(0) + 15} math={mathNumber(u, 1)} fontSize={11} space={30} />
            </g>
          ))}
          <SvgMath x={X(0) - 6} y={Y(0) + 13} math="0" anchor="end" fontSize={11} space={20} />
          {C.vTicks.map((v) => (
            <g key={`v${v}`}>
              <line x1={X(0) - 3} y1={Y(v)} x2={X(0) + 3} y2={Y(v)} stroke={INK} />
              <SvgMath x={X(0) - 7} y={Y(v)} math={String(v)} anchor="end" fontSize={11} space={24} />
            </g>
          ))}
          {/* curva inteira (clara) e trecho percorrido */}
          <path d={path(curve(C.min, C.max))} fill="none" stroke={SOFT} strokeWidth={1.2} strokeDasharray="4 4" />
          <path d={path(traced)} fill="none" stroke={INK} strokeWidth={2.4} />
          <circle cx={X(ua)} cy={Y(va)} r={3.8} fill={INK} />
          <circle cx={X(us)} cy={Y(vs)} r={4.2} fill={INK} />
          {!moving && (
            <g>
              <SvgMath x={X(ua) + 8} y={Y(va) + 12} math={`P(${pTex(a)})`} anchor="start" fontSize={12} space={70} halo />
              <SvgMath x={X(ub) - 8} y={Y(vb) - 12} math={`P(${pTex(b)})`} anchor="end" fontSize={12} space={70} halo />
              {wideA && <SvgMath x={labA[0]} y={labA[1]} math="\int u\,dv" tone={1} fontSize={14} space={90} halo />}
              {wideB && <SvgMath x={labB[0]} y={labB[1]} math="\int v\,du" tone={2} fontSize={14} space={90} halo />}
            </g>
          )}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`${C.uTex},\\quad ${C.vTex},\\qquad ${C.param} \\text{ de } ${pTex(a)} \\text{ a } ${pTex(b)}`} />
        </p>
        <p className={shared.formula}>
          <Formula
            math={`\\Big[u\\,v\\Big]_{${pTex(a)}}^{${pTex(b)}} = ${n3(ub)} \\times ${n3(vb)} - ${n3(ua)} \\times ${n3(va)} = ${n3(big)} - ${n3(small)} = ${n3(big - small)}`}
          />
        </p>
        <p className={shared.formula}>
          <Swatch tone={2} />
          <Formula math={`\\int v\\,du = \\int_{${pTex(a)}}^{${pTex(b)}} ${C.duTex} = ${n3(IB)}`} />
        </p>
        <p className={shared.formula}>
          <Swatch tone={1} />
          <Formula
            math={`\\int u\\,dv = \\int_{${pTex(a)}}^{${pTex(b)}} ${C.dvTex} = ${n3(big - small)} - ${n3(IB)} = ${n3(IA)}`}
          />
        </p>
      </div>

      {sliders && (
        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              Ponta de baixo: <strong>{C.param} = {pTxt(a)}</strong>
            </span>
            <input type="range" min={C.min} max={C.max} step={C.step} value={a} onChange={(e) => setEnd('a', Number(e.target.value))} aria-label="Ponta de baixo" />
          </label>
          <label className={shared.control}>
            <span>
              Ponta de cima: <strong>{C.param} = {pTxt(b)}</strong>
            </span>
            <input type="range" min={C.min} max={C.max} step={C.step} value={b} onChange={(e) => setEnd('b', Number(e.target.value))} aria-label="Ponta de cima" />
          </label>
        </div>
      )}
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
