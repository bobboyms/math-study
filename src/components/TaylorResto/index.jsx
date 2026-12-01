import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

// O erro de T_n(x) para e^x e o limitante do resto de Lagrange (lição 9.55).
//
// Para cada ordem n = 0 a 14, duas barras em escala logarítmica: o erro de
// verdade, e^x − T_n(x) (azul, tom 1), e o limitante M·x^(n+1)/(n+1)!
// (laranja, tom 2), com M = 2 para x ≤ 0,5 (e^c < √e < 2), M = 3 para
// x ≤ 1 (e^c < e < 3) e M = 9 para 1 < x ≤ 2 (e^c < e² < 9). A linha verde tracejada (tom 3) é
// a tolerância de um milionésimo. O painel diz a primeira ordem em que o
// limitante fica abaixo dela. Deslizante em x, de 0,1 a 2.

const W = 560;
const H = 280;
const PL = 52;
const PR = 12;
const PT = 16;
const PB = 34;
const NMAX = 14;
const LOG0 = -14;
const LOG1 = 1;
const TOL = 1e-6;
const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-600)';

const fat = (k) => {
  let p = 1;
  for (let i = 2; i <= k; i += 1) p *= i;
  return p;
};
const Texp = (n, x) => {
  let s = 0;
  for (let k = 0; k <= n; k += 1) s += x ** k / fat(k);
  return s;
};
const num = (v, d) => String(Number(v.toFixed(d))).replace('.', '{,}');
const sci = (v) => {
  if (v <= 0) return '0';
  if (v >= 1e-3) return num(v, 6);
  const e = Math.floor(Math.log10(v));
  return `${num(v / 10 ** e, 2)} \\times 10^{${e}}`;
};

export default function TaylorResto({inicial = 0.3, caption}) {
  const [x, setX] = useState(inicial);
  const M = x <= 0.5 ? 2 : x <= 1 ? 3 : 9;
  const teto = x <= 0.5 ? 'e^{0{,}5} = \\sqrt{e} < \\sqrt{4} = 2' : x <= 1 ? 'e^{1} < 3' : 'e^{2} < 9';
  const plotW = W - PL - PR;
  const plotH = H - PT - PB;
  const slot = plotW / (NMAX + 1);
  const Xc = (n) => PL + slot * (n + 0.5);
  const Y = (v) => {
    const l = Math.max(LOG0, Math.min(LOG1, Math.log10(Math.max(v, 1e-300))));
    return PT + ((LOG1 - l) / (LOG1 - LOG0)) * plotH;
  };
  const dados = Array.from({length: NMAX + 1}, (_, n) => ({
    n,
    erro: Math.exp(x) - Texp(n, x),
    lim: (M * x ** (n + 1)) / fat(n + 1),
  }));
  const primeiro = dados.find((d) => d.lim < TOL);
  const bw = slot * 0.34;

  return (
    <div className={shared.wrapper} data-explorer="taylor-resto">
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="Barras em escala logarítmica com o erro do polinômio de Taylor de e elevado a x e o limitante do resto, para cada ordem n."
        >
          {[0, -2, -4, -6, -8, -10, -12, -14].map((e) => (
            <g key={e}>
              <line x1={PL} x2={W - PR} y1={Y(10 ** e)} y2={Y(10 ** e)} stroke="var(--ifm-color-emphasis-200)" />
              <SvgMath x={PL - 6} y={Y(10 ** e)} anchor="end" math={e === 0 ? '1' : `10^{${e}}`} fontSize={11} space={46} />
            </g>
          ))}
          <line x1={PL} x2={PL} y1={PT} y2={H - PB} stroke={INK} />
          <line x1={PL} x2={W - PR} y1={H - PB} y2={H - PB} stroke={INK} />
          {dados.map((d) => (
            <g key={d.n}>
              <rect x={Xc(d.n) - bw - 1} y={Y(d.erro)} width={bw} height={Math.max(0.5, H - PB - Y(d.erro))} fill={tone(1)} />
              <rect x={Xc(d.n) + 1} y={Y(d.lim)} width={bw} height={Math.max(0.5, H - PB - Y(d.lim))} fill={tone(2)} opacity={0.8} />
              <SvgMath x={Xc(d.n)} y={H - PB + 13} math={String(d.n)} fontSize={11} space={24} />
            </g>
          ))}
          <SvgMath x={W - PR} y={H - 6} anchor="end" math="n" fontSize={13} space={20} />
          <line x1={PL} x2={W - PR} y1={Y(TOL)} y2={Y(TOL)} stroke={tone(3)} strokeWidth={2} strokeDasharray="7 5" />
          <SvgMath x={W - PR - 2} y={Y(TOL) - 11} anchor="end" math={'\\text{tolerância } 10^{-6}'} fontSize={12} tone={3} space={150} halo />
        </svg>
        <p className={shared.legend} style={{textAlign: 'center', margin: '0.4rem 0 0'}}>
          <span style={{color: tone(1)}}>▮</span> erro de verdade <Formula math="e^x - T_n(x)" /> &nbsp;{' '}
          <span style={{color: tone(2)}}>▮</span> limitante <Formula math={`\\frac{${M}\\,x^{n+1}}{(n+1)!}`} />
        </p>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`M = ${M}, \\text{ porque } e^c < ${teto} \\text{ para } c \\text{ entre } 0 \\text{ e } x = ${num(x, 1)}`} />
        </p>
        {primeiro && (
          <p className={shared.formula}>
            <Formula
              math={`\\text{primeira ordem com limitante abaixo de } 10^{-6}\\text{: } n = ${primeiro.n}`}
            />
          </p>
        )}
        {primeiro && (
          <p className={shared.formula}>
            <Formula
              math={`T_{${primeiro.n}}(${num(x, 1)}) = ${num(Texp(primeiro.n, x), 8)},\\quad e^{${num(x, 1)}} = ${num(Math.exp(x), 8)},\\quad \\text{erro} = ${sci(primeiro.erro)}`}
            />
          </p>
        )}
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Ponto: <Formula math={`x = ${num(x, 1)}`} />
          </span>
          <input type="range" min={0.1} max={2} step={0.1} value={x} onChange={(e) => setX(Math.round(Number(e.target.value) * 10) / 10)} aria-label="ponto x" />
        </label>
      </div>
    </div>
  );
}
