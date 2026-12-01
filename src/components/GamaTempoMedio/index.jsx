import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';

// O tempo médio do remédio (lição 9.51).
//
// Concentração c(t) = 10 e^(−kt), k = ln 2 / 6 (meia-vida de 6 h). A área de
// 0 a b (tom 1) é uma placa com o formato da região; o triângulo (tom 2)
// embaixo do eixo é o ponto onde ela se equilibra, a média dos instantes
// pesados pela concentração:
//   t̄_b = ∫_0^b t c(t) dt / ∫_0^b c(t) dt.
// A linha tracejada (tom 3) marca a meia-vida, 6 h.
//   mode="problema": o painel mostra as duas integrais até b e o quociente;
//                    o valor do limite fica em aberto.
//   mode="solucao":  um triângulo vazado marca o limite 1/k ≈ 8,66 h, e o
//                    painel dá o valor exato.
// Deslizante: a ponta b (1 a 72 h). Ao entrar na tela, b anda de 1 até o
// valor inicial.

const toneVar = (n) => `var(--mv-tone-${n})`;
const INK = 'var(--ifm-color-emphasis-800)';
const W = 460;
const H = 280;
const PAD = {l: 40, r: 18, t: 22, b: 58};
const T1 = 74;
const C1 = 11;
const K = Math.log(2) / 6;
const c = (t) => 10 * Math.exp(-K * t);
const area = (b) => (10 / K) * (1 - Math.exp(-K * b));
const momento = (b) => (10 / (K * K)) * (1 - Math.exp(-K * b) * (1 + K * b));
const X = (t) => PAD.l + (t / T1) * (W - PAD.l - PAD.r);
const Y = (y) => PAD.t + ((C1 - y) / C1) * (H - PAD.t - PAD.b);
const n2 = (v) => mathNumber(v, 2);

function Fulcro({t, filled, label}) {
  const x = X(t);
  const y = Y(0) + 2;
  return (
    <g>
      <path
        d={`M ${x.toFixed(1)} ${y} L ${(x - 8).toFixed(1)} ${y + 14} L ${(x + 8).toFixed(1)} ${y + 14} Z`}
        fill={filled ? toneVar(2) : 'none'}
        stroke={toneVar(2)}
        strokeWidth={1.8}
      />
      {label && <SvgMath x={x} y={y + 28} math={label} fontSize={12} tone={2} space={60} halo />}
    </g>
  );
}

export default function GamaTempoMedio({mode = 'problema', initial = 24, caption, explorer}) {
  const [b, setB] = useState(initial);
  const {ref, t, total, playing, play, stop} = useAnimation({duration: 4});
  const bNow = playing ? 1 + (b - 1) * ease(Math.min(1, t / total)) : b;

  const curve = (from, to, n = 160) => {
    const pts = [];
    for (let i = 0; i <= n; i += 1) {
      const s = from + ((to - from) * i) / n;
      pts.push(`${i ? 'L' : 'M'} ${X(s).toFixed(1)} ${Y(c(s)).toFixed(1)}`);
    }
    return pts.join(' ');
  };
  const regiao = `${curve(0, bNow)} L ${X(bNow).toFixed(1)} ${Y(0)} L ${X(0)} ${Y(0)} Z`;
  const A = area(bNow);
  const M = momento(bNow);
  const tbar = M / A;
  const lim = 1 / K;

  const onB = (v) => {
    if (playing) stop();
    setB(v);
  };

  return (
    <div className={shared.wrapper} data-explorer={explorer || `gama-tempo-medio-${mode}`} ref={ref}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Curva da concentração do remédio, que cai pela metade a cada 6 horas, com a área pintada de 0 a ${Math.round(b)} horas e um triângulo embaixo do eixo no ponto de equilíbrio da área, perto de ${n2(tbar).replace('{,}', ',')} horas.`}
        >
          <path d={regiao} fill={toneVar(1)} opacity={0.3} />
          <line x1={X(0)} y1={Y(0)} x2={X(T1)} y2={Y(0)} stroke={INK} strokeWidth={1.2} />
          <line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(C1)} stroke={INK} strokeWidth={1.2} />
          {[12, 24, 36, 48, 60, 72].map((m) => (
            <g key={`t${m}`}>
              <line x1={X(m)} y1={Y(0) - 3} x2={X(m)} y2={Y(0) + 3} stroke={INK} />
              <SvgMath x={X(m)} y={Y(0) + 13} math={String(m)} fontSize={11} space={24} />
            </g>
          ))}
          {[2, 4, 6, 8, 10].map((y) => (
            <g key={`c${y}`}>
              <line x1={X(0) - 3} y1={Y(y)} x2={X(0) + 3} y2={Y(y)} stroke={INK} />
              <SvgMath x={X(0) - 6} y={Y(y)} math={String(y)} anchor="end" fontSize={11} space={30} />
            </g>
          ))}
          <SvgMath x={X(T1)} y={Y(0) + 30} math="t\ \text{(h)}" anchor="end" fontSize={12} space={60} />
          <SvgMath x={X(0) + 8} y={PAD.t - 8} math="c\ \text{(mg/L)}" anchor="start" fontSize={12} space={100} />
          <path d={curve(0, T1)} fill="none" stroke={INK} strokeWidth={2.2} />
          <line x1={X(6)} y1={Y(0)} x2={X(6)} y2={Y(c(6))} stroke={toneVar(3)} strokeWidth={1.8} strokeDasharray="4 3" />
          <SvgMath x={X(6) + 6} y={Y(Math.abs(bNow - 6) < 3 ? 7.8 : 6.1)} math="\text{meia-vida, 6 h}" anchor="start" fontSize={12} tone={3} space={130} halo />
          <line x1={X(bNow)} y1={Y(0)} x2={X(bNow)} y2={Y(c(bNow))} stroke={toneVar(1)} strokeWidth={1.8} />
          <SvgMath x={X(bNow)} y={Y(Math.max(c(bNow), 0)) - 12} math="b" fontSize={12} tone={1} space={20} halo />
          <SvgMath x={X(30)} y={Y(9.2)} math="c(t) = 10\,e^{-kt}" anchor="start" fontSize={14} space={150} halo />
          {mode === 'solucao' && <Fulcro t={lim} filled={false} />}
          <Fulcro t={tbar} filled label="\bar{t}_b" />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`\\int_0^{${Math.round(bNow)}} t\\,c(t)\\,dt \\approx ${n2(M)} \\qquad \\int_0^{${Math.round(bNow)}} c(t)\\,dt \\approx ${n2(A)}`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\bar{t}_b = \\frac{${n2(M)}}{${n2(A)}} \\approx ${n2(tbar)}\\ \\text{h}`} />
        </p>
        {mode === 'solucao' && (
          <p className={shared.formula}>
            <Formula math={`b \\to +\\infty: \\quad \\bar{t} = \\frac{10/k^2}{10/k} = \\frac{1}{k} = \\frac{6}{\\ln 2} \\approx ${n2(lim)}\\ \\text{h} \\quad \\text{(triângulo vazado)}`} />
          </p>
        )}
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Ponta de cima: <strong>b = {Math.round(b)} h</strong>
          </span>
          <input type="range" min={1} max={72} step={1} value={b} onChange={(e) => onB(Number(e.target.value))} aria-label="Ponta de cima b, em horas" />
        </label>
      </div>
      <div className={shared.buttons}>
        {[6, 12, 24, 48, 72].map((v) => (
          <button key={v} type="button" onClick={() => onB(v)}>
            b = {v}
          </button>
        ))}
        <button type="button" onClick={() => { setB(initial); play(); }}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
