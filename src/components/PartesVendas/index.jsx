import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';

// As vendas do produto lançado (lição 9.49).
//
// Taxa de vendas v(t) = t e^(−t/2) mil unidades por mês, t em meses. A área
// de 0 a T (tom 1) é o total vendido até o mês T. Na animação, a área varre
// de 0 até T.
//   mode="problema": barras de um mês (tom 2), com a altura do meio do mês,
//                    e a soma da planilha no painel; o valor exato fica em
//                    aberto.
//   mode="solucao":  o painel dá o valor exato pela primitiva
//                    −2(t + 2) e^(−t/2), achada por partes.
// Deslizante: o prazo T.

const toneVar = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-800)';
const W = 460;
const H = 270;
const PAD = {l: 46, r: 16, t: 18, b: 40};
const WIN = {t1: 10.4, v1: 0.85};
const v = (t) => t * Math.exp(-t / 2);
const F = (t) => 4 - 2 * (t + 2) * Math.exp(-t / 2);
const X = (t) => PAD.l + (t / WIN.t1) * (W - PAD.l - PAD.r);
const Y = (y) => PAD.t + ((WIN.v1 - y) / WIN.v1) * (H - PAD.t - PAD.b);
const n3 = (x) => mathNumber(x, 3);

export default function PartesVendas({mode = 'problema', initialT = 6, caption, explorer}) {
  const [T, setT] = useState(initialT);
  const {ref, t, play} = useAnimation({duration: 2.6});
  const Tnow = T * ease(t / 2.4);

  const curve = (to, n = 120) => {
    const pts = [];
    for (let i = 0; i <= n; i += 1) {
      const x = (to * i) / n;
      pts.push(`${i ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(v(x)).toFixed(1)}`);
    }
    return pts.join(' ');
  };
  const area = Tnow > 0.01 ? `${curve(Tnow)} L ${X(Tnow).toFixed(1)} ${Y(0)} L ${X(0)} ${Y(0)} Z` : '';
  const months = Math.floor(T + 1e-9);
  const bars = Array.from({length: months}, (_, k) => k);
  const planilha = bars.reduce((s, k) => s + v(k + 0.5), 0);
  const shownBars = bars.filter((k) => k + 1 <= Tnow + 1e-6);

  return (
    <div className={shared.wrapper} data-explorer={explorer || `partes-vendas-${mode}`}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Gráfico da taxa de vendas v(t) = t e elevado a menos t sobre 2, que sobe até o mês 2 e depois cai; área pintada de 0 a ${T} meses.`}
        >
          {mode === 'problema' &&
            shownBars.map((k) => (
              <rect
                key={`b${k}`}
                x={X(k) + 1}
                y={Y(v(k + 0.5))}
                width={X(1) - X(0) - 2}
                height={Y(0) - Y(v(k + 0.5))}
                fill="none"
                stroke={toneVar(2)}
                strokeWidth={1.4}
              />
            ))}
          {area && <path d={area} fill={toneVar(1)} opacity={0.3} />}
          <line x1={X(0)} y1={Y(0)} x2={X(WIN.t1)} y2={Y(0)} stroke={INK} strokeWidth={1.2} />
          <line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(WIN.v1)} stroke={INK} strokeWidth={1.2} />
          {[2, 4, 6, 8, 10].map((m) => (
            <g key={`t${m}`}>
              <line x1={X(m)} y1={Y(0) - 3} x2={X(m)} y2={Y(0) + 3} stroke={INK} />
              <SvgMath x={X(m)} y={Y(0) + 14} math={String(m)} fontSize={11} space={24} />
            </g>
          ))}
          <SvgMath x={X(0) - 6} y={Y(0) + 12} math="0" anchor="end" fontSize={11} space={20} />
          <SvgMath x={X(WIN.t1)} y={Y(0) + 30} math="t\ \text{(meses)}" anchor="end" fontSize={12} space={120} />
          {[0.2, 0.4, 0.6, 0.8].map((y) => (
            <g key={`v${y}`}>
              <line x1={X(0) - 3} y1={Y(y)} x2={X(0) + 3} y2={Y(y)} stroke={INK} />
              <SvgMath x={X(0) - 6} y={Y(y)} math={mathNumber(y, 1)} anchor="end" fontSize={11} space={32} />
            </g>
          ))}
          <SvgMath x={X(0) + 8} y={Y(WIN.v1) + 4} math="v(t)\ \text{(mil por mês)}" anchor="start" fontSize={12} space={170} />
          <path d={curve(WIN.t1 - 0.2)} fill="none" stroke={INK} strokeWidth={2.2} />
          <line x1={X(Tnow)} y1={Y(0)} x2={X(Tnow)} y2={Y(v(Tnow))} stroke={toneVar(1)} strokeWidth={1.8} />
          <SvgMath x={X(Tnow)} y={Y(0) - 12} math={`T`} fontSize={12} tone={1} space={20} halo />
          <SvgMath x={X(6.6)} y={Y(0.62)} math="v(t) = t\,e^{-t/2}" anchor="start" fontSize={14} space={150} halo />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        {mode === 'problema' ? (
          <>
            <p className={shared.formula}>
              <Formula
                math={`\\text{planilha (meio de cada mês)} : \\ ${months === 0 ? '0' : bars.map((k) => `v(${mathNumber(k + 0.5, 1)})`).slice(0, 3).join(' + ') + (months > 3 ? ' + \\ldots' : '')} \\approx ${n3(planilha)}\\ \\text{mil}`}
              />
            </p>
            <p className={shared.formula}>
              <Formula math={`\\text{valor exato: } \\int_0^{${mathNumber(T, 1)}} t\\,e^{-t/2}\\,dt = \\ ?`} />
            </p>
          </>
        ) : (
          <>
            <p className={shared.formula}>
              <Formula math={`\\int_0^{T} t\\,e^{-t/2}\\,dt = \\Big[-2\\,(t + 2)\\,e^{-t/2}\\Big]_0^{T} = 4 - 2\\,(T + 2)\\,e^{-T/2}`} />
            </p>
            <p className={shared.formula}>
              <Formula math={`T = ${mathNumber(T, 1)}:\\quad 4 - 2 \\times ${mathNumber(T + 2, 1)} \\times e^{-${mathNumber(T / 2, 2)}} \\approx ${mathNumber(F(T), 4)}\\ \\text{mil unidades}`} />
            </p>
          </>
        )}
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Prazo: <strong>T = {String(T).replace('.', ',')} meses</strong>
          </span>
          <input
            type="range"
            min={mode === 'problema' ? 1 : 0.5}
            max={10}
            step={mode === 'problema' ? 1 : 0.5}
            value={T}
            onChange={(e) => setT(Number(e.target.value))}
            aria-label="Prazo T em meses"
          />
        </label>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
