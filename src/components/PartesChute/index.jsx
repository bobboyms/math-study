import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

// Conferir um chute de primitiva derivando (lição 9.49).
//
// Alvo: f(x) = x e^x (tom 1). Botões escolhem o chute F: o produto das
// primitivas, (x²/2) e^x, ou a primitiva certa, (x − 1) e^x. A curva tom 2 é a
// derivada do chute. Com o chute errado sobra a faixa entre as duas curvas,
// que é (x²/2) e^x; com o certo, as duas curvas coincidem. Deslizante: o
// ponto x em que o painel compara os números.

const toneVar = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-800)';
const W = 440;
const H = 280;
const PAD = {l: 40, r: 14, t: 14, b: 30};
const WIN = {x0: -2.5, x1: 1.5, y0: -1, y1: 12};
const f = (x) => x * Math.exp(x);
const CHUTES = {
  produto: {
    tex: 'F(x) = \\tfrac{x^2}{2}\\,e^x',
    dTex: "F'(x) = x\\,e^x + \\tfrac{x^2}{2}\\,e^x",
    d: (x) => x * Math.exp(x) + ((x * x) / 2) * Math.exp(x),
    label: 'chute: (x²/2) eˣ',
  },
  certo: {
    tex: 'F(x) = (x - 1)\\,e^x',
    dTex: "F'(x) = 1 \\times e^x + (x - 1)\\,e^x = x\\,e^x",
    d: (x) => x * Math.exp(x),
    label: 'chute: (x − 1) eˣ',
  },
};
const X = (x) => PAD.l + ((x - WIN.x0) / (WIN.x1 - WIN.x0)) * (W - PAD.l - PAD.r);
const Y = (y) => PAD.t + ((WIN.y1 - y) / (WIN.y1 - WIN.y0)) * (H - PAD.t - PAD.b);

export default function PartesChute({initial = 'produto', initialX = 1, caption, explorer = 'partes-chute'}) {
  const [chute, setChute] = useState(initial);
  const [x0, setX0] = useState(initialX);
  const C = CHUTES[chute];
  const path = (g) => {
    const out = [];
    for (let i = 0; i <= 140; i += 1) {
      const x = WIN.x0 + ((WIN.x1 - WIN.x0) * i) / 140;
      const y = Math.min(g(x), WIN.y1 + 1);
      out.push(`${i ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(y).toFixed(1)}`);
    }
    return out.join(' ');
  };
  const gap = () => {
    if (chute === 'certo') return '';
    const top = [];
    const bot = [];
    for (let i = 0; i <= 140; i += 1) {
      const x = WIN.x0 + ((WIN.x1 - WIN.x0) * i) / 140;
      top.push(`${X(x).toFixed(1)} ${Y(Math.min(C.d(x), WIN.y1)).toFixed(1)}`);
      bot.unshift(`${X(x).toFixed(1)} ${Y(Math.min(f(x), WIN.y1)).toFixed(1)}`);
    }
    return `M ${top.join(' L ')} L ${bot.join(' L ')} Z`;
  };
  const fv = f(x0);
  const dv = C.d(x0);

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Gráfico do alvo x e elevado a x e da derivada do ${C.label}.`}
        >
          {gap() && <path d={gap()} fill={toneVar(2)} opacity={0.18} />}
          <line x1={X(WIN.x0)} y1={Y(0)} x2={X(WIN.x1)} y2={Y(0)} stroke={INK} strokeWidth={1.1} />
          <line x1={X(0)} y1={Y(WIN.y0)} x2={X(0)} y2={Y(WIN.y1)} stroke={INK} strokeWidth={1.1} />
          {[-2, -1, 1].map((x) => (
            <g key={`x${x}`}>
              <line x1={X(x)} y1={Y(0) - 3} x2={X(x)} y2={Y(0) + 3} stroke={INK} />
              <SvgMath x={X(x)} y={Y(0) + 13} math={String(x)} fontSize={11} space={24} />
            </g>
          ))}
          {[4, 8].map((y) => (
            <g key={`y${y}`}>
              <line x1={X(0) - 3} y1={Y(y)} x2={X(0) + 3} y2={Y(y)} stroke={INK} />
              <SvgMath x={X(0) - 6} y={Y(y)} math={String(y)} anchor="end" fontSize={11} space={24} />
            </g>
          ))}
          <path d={path(f)} fill="none" stroke={toneVar(1)} strokeWidth={chute === 'certo' ? 5 : 2.4} opacity={chute === 'certo' ? 0.55 : 1} />
          <path d={path(C.d)} fill="none" stroke={toneVar(2)} strokeWidth={2.2} strokeDasharray={chute === 'certo' ? '7 5' : undefined} />
          <line x1={X(x0)} y1={Y(Math.min(fv, WIN.y1))} x2={X(x0)} y2={Y(Math.min(dv, WIN.y1))} stroke={INK} strokeWidth={1.2} strokeDasharray="3 3" />
          <circle cx={X(x0)} cy={Y(fv)} r={4} fill={toneVar(1)} />
          <circle cx={X(x0)} cy={Y(Math.min(dv, WIN.y1))} r={4} fill={toneVar(2)} />
          <SvgMath x={X(-2.4)} y={Y(10.8)} math="\text{alvo: } x\,e^x" anchor="start" tone={1} fontSize={13} space={150} halo />
          <SvgMath x={X(-2.4)} y={Y(9.2)} math={"\\text{derivada do chute: } F'(x)"} anchor="start" tone={2} fontSize={13} space={220} halo />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`${C.tex},\\qquad ${C.dTex}`} />
        </p>
        <p className={shared.formula}>
          <Formula
            math={`x = ${mathNumber(x0, 2)}:\\quad \\text{alvo } ${mathNumber(fv, 3)},\\quad F'(x) = ${mathNumber(dv, 3)},\\quad \\text{sobra } ${mathNumber(dv - fv, 3)}`}
          />
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Ponto: <strong>x = {String(x0).replace('.', ',').replace('-', '−')}</strong>
          </span>
          <input type="range" min={-2} max={1.5} step={0.25} value={x0} onChange={(e) => setX0(Number(e.target.value))} aria-label="Ponto x" />
        </label>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => setChute('produto')} aria-pressed={chute === 'produto'}>
          Chute: (x²/2) eˣ
        </button>
        <button type="button" onClick={() => setChute('certo')} aria-pressed={chute === 'certo'}>
          Chute: (x − 1) eˣ
        </button>
      </div>
    </div>
  );
}
