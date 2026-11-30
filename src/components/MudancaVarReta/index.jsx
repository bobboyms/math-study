import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import {numTex, eqTex} from '../MapaDeNivel/contorno';

// A troca de variável na reta (lição 9.47).
//
// Em cima, a reta u com pedaços iguais; embaixo, a reta x, na mesma régua.
// Na animação, cada marca desce de u até x = g(u), e o pedaço destacado
// (tom 1) estica ou encolhe. A seta laranja (tom 2) mostra o sentido em que o
// pedaço é percorrido: quando g é decrescente, ela vira para a esquerda.
// Deslizante: qual pedaço destacar. Botões: g crescente (u²) ou decrescente
// (3 − 2u).

const toneVar = (t) => `var(--mv-tone-${t})`;
const INK = 'var(--ifm-color-emphasis-700)';
const W = 420;
const H = 178;
const PAD = 26;
const YU = 44;
const YX = 134;

const CASOS = {
  quadrado: {
    label: 'g(u) = u²',
    tex: 'g(u) = u^2',
    g: (u) => u * u,
    dg: (u) => 2 * u,
    dgTex: (u) => `2 \\times ${numTex(u, 2)}`,
    us: [1, 1.5, 2, 2.5, 3],
    labels: [1, 2, 3],
    win: [0, 9.6],
    ticks: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  },
  decrescente: {
    label: 'g(u) = 3 − 2u',
    tex: 'g(u) = 3 - 2u',
    g: (u) => 3 - 2 * u,
    dg: () => -2,
    dgTex: () => '',
    us: [0, 0.25, 0.5, 0.75, 1],
    labels: [0, 0.5, 1],
    win: [-0.2, 3.4],
    ticks: [0, 1, 2, 3],
  },
};

function Head({x, y, dir, tone}) {
  return <path d={`M ${x} ${y} L ${x - 8 * dir} ${y - 4.5} L ${x - 8 * dir} ${y + 4.5} Z`} fill={toneVar(tone)} />;
}

export default function MudancaVarReta({initialCase = 'quadrado', initialPiece = 2, caption, explorer = 'mudanca-reta'}) {
  const [caso, setCaso] = useState(initialCase);
  const [piece, setPiece] = useState(initialPiece);
  const {ref, t, play, playing} = useAnimation({duration: 3});
  const C = CASOS[caso];
  const [w0, w1] = C.win;
  const sc = (W - 2 * PAD) / (w1 - w0);
  const P = (a) => PAD + (a - w0) * sc;
  const s = ease(t / 2.4);
  const rest = !playing;
  const k = Math.min(piece, C.us.length - 2);
  const ua = C.us[k];
  const ub = C.us[k + 1];
  const xa = C.g(ua);
  const xb = C.g(ub);
  const pos = (u) => {
    const x = C.g(u);
    return [P(u) + (P(x) - P(u)) * s, YU + (YX - YU) * s];
  };
  const [pax, pay] = pos(ua);
  const [pbx, pby] = pos(ub);
  const dirDown = Math.sign(xb - xa) || 1;
  const du = ub - ua;
  const dx = xb - xa;

  const choose = (c) => {
    setCaso(c);
    setPiece(c === 'quadrado' ? 2 : 1);
    play();
  };

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Reta u em cima e reta x embaixo, na mesma escala; cada marca de u desce até x = ${C.label}.`}
        >
          {/* eixos */}
          <line x1={PAD - 6} y1={YU} x2={W - PAD + 6} y2={YU} stroke={INK} strokeWidth={1.2} />
          <line x1={PAD - 6} y1={YX} x2={W - PAD + 6} y2={YX} stroke={INK} strokeWidth={1.2} />
          <SvgMath x={W - 4} y={YU - 12} math="u" fontSize={14} anchor="end" space={20} />
          <SvgMath x={W - 4} y={YX - 12} math="x" fontSize={14} anchor="end" space={20} />
          {C.ticks.map((v) => (
            <g key={`t${v}`}>
              <line x1={P(v)} y1={YX - 3} x2={P(v)} y2={YX + 3} stroke={INK} strokeWidth={1} />
              <SvgMath x={P(v)} y={YX + 15} math={numTex(v)} fontSize={11} space={24} />
            </g>
          ))}
          {/* fios: de u até g(u) */}
          {C.us.map((u) => (
            <line key={`f${u}`} x1={P(u)} y1={YU} x2={P(C.g(u))} y2={YX} stroke="var(--ifm-color-emphasis-400)" strokeWidth={0.9} strokeDasharray="3 3" />
          ))}
          {/* marcas de u */}
          {C.us.map((u) => (
            <g key={`u${u}`}>
              <line x1={P(u)} y1={YU - 5} x2={P(u)} y2={YU + 5} stroke={INK} strokeWidth={1.4} />
              {C.labels.includes(u) && <SvgMath x={P(u)} y={YU - 15} math={numTex(u)} fontSize={11} space={30} />}
            </g>
          ))}
          {/* pedaço destacado em u */}
          <line x1={P(ua)} y1={YU} x2={P(ub)} y2={YU} stroke={toneVar(1)} strokeWidth={5} strokeLinecap="round" />
          {/* marcas viajando */}
          {C.us.map((u) => {
            const [px, py] = pos(u);
            return <circle key={`m${u}`} cx={px} cy={py} r={3.2} fill={INK} />;
          })}
          {/* pedaço viajando (fica no x no fim) */}
          <line x1={pax} y1={pay} x2={pbx} y2={pby} stroke={toneVar(1)} strokeWidth={5} strokeLinecap="round" opacity={0.9} />
          {rest && (
            <g>
              <Head x={P(ub) + 2} y={YU + 16} dir={1} tone={2} />
              <line x1={P(ua)} y1={YU + 16} x2={P(ub) - 6} y2={YU + 16} stroke={toneVar(2)} strokeWidth={1.8} />
              <line x1={P(xa)} y1={YX - 16} x2={P(xb) - 6 * dirDown} y2={YX - 16} stroke={toneVar(2)} strokeWidth={1.8} />
              <Head x={P(xb) + 2 * dirDown} y={YX - 16} dir={dirDown} tone={2} />
            </g>
          )}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`${C.tex}:\\quad \\Delta u = ${numTex(du)},\\qquad \\Delta x = g(${numTex(ub)}) - g(${numTex(ua)}) = ${numTex(xb)} - ${numTex(xa)} = ${numTex(dx, 4)}`} />
        </p>
        <p className={shared.formula}>
          {caso === 'quadrado' ? (
            <Formula
              math={`\\frac{\\Delta x}{\\Delta u} = ${numTex(dx / du, 3)},\\qquad g'(${numTex(ua)}) = ${C.dgTex(ua)} = ${numTex(C.dg(ua), 3)},\\qquad g'(${numTex(ub)}) = ${numTex(C.dg(ub), 3)}`}
            />
          ) : (
            <Formula
              math={`\\frac{\\Delta x}{\\Delta u} = ${numTex(dx / du, 3)} = g'(u),\\qquad \\text{comprimento: } \\lvert \\Delta x \\rvert = ${numTex(Math.abs(dx), 3)} ${eqTex(Math.abs(dx), 3)} \\lvert g'(u) \\rvert \\times \\Delta u`}
            />
          )}
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Pedaço destacado: de <strong>u = {String(ua).replace('.', ',')}</strong> a <strong>u = {String(ub).replace('.', ',')}</strong>
          </span>
          <input type="range" min={0} max={C.us.length - 2} step={1} value={k} onChange={(e) => setPiece(Number(e.target.value))} aria-label="Pedaço destacado" />
        </label>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => choose('quadrado')} aria-pressed={caso === 'quadrado'}>
          g crescente: u²
        </button>
        <button type="button" onClick={() => choose('decrescente')} aria-pressed={caso === 'decrescente'}>
          g decrescente: 3 − 2u
        </button>
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
