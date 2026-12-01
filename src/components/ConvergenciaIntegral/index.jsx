import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {texNum} from '../SerieGeoSomas/fmt';

// O teste da integral (lição 9.54): os termos 1/kᵖ como retângulos de base 1
// encostados na curva y = 1/xᵖ (tom 1).
//
// "Por cima": o termo k é o retângulo de [k, k + 1] com altura f(k). Como a
// curva desce, cada retângulo cobre a faixa da curva embaixo dele, e a soma
// dos n primeiros termos é pelo menos a área de 1 até n + 1.
// "Por baixo": o termo k é o retângulo de [k − 1, k] com altura f(k), que
// cabe embaixo da curva. Do termo 2 ao n, os retângulos ficam dentro da área
// de 1 até n; o termo 1 (de 0 a 1, tom 3) fica fora da comparação.
// Deslizantes: o número de termos n e, opcionalmente, o expoente p.

const toneVar = (t) => `var(--mv-tone-${t})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const W = 460;
const H = 262;
const PL = 36;
const PR = 14;
const PT = 14;
const PB = 30;
const YMAX = 1.15;

const integral = (b, p) => (Math.abs(p - 1) < 1e-9 ? Math.log(b) : (b ** (1 - p) - 1) / (1 - p));

export default function ConvergenciaIntegral({
  pInicial = 1,
  pSlider,
  nInicial = 5,
  nMax = 12,
  modoInicial = 'cima',
  caption,
  explorer = 'teste-integral',
}) {
  const [n, setN] = useState(nInicial);
  const [p, setP] = useState(pInicial);
  const [modo, setModo] = useState(modoInicial);
  const f = (x) => x ** -p;

  const xMax = nMax + 1.3;
  const plotW = W - PL - PR;
  const plotH = H - PT - PB;
  const X = (x) => PL + (x / xMax) * plotW;
  const Y = (v) => PT + (1 - Math.min(v, YMAX) / YMAX) * plotH;
  const Y0 = Y(0);

  const x0 = (1 / YMAX) ** (1 / p);
  const pts = [];
  for (let i = 0; i <= 240; i++) {
    const x = x0 + ((xMax - x0) * i) / 240;
    pts.push(`${X(x).toFixed(2)},${Y(f(x)).toFixed(2)}`);
  }

  const retangulos = [];
  if (modo === 'cima') {
    for (let k = 1; k <= n; k++) retangulos.push({k, a: k, b: k + 1, h: f(k), tone: 2});
  } else {
    retangulos.push({k: 1, a: 0, b: 1, h: 1, tone: 3});
    for (let k = 2; k <= n; k++) retangulos.push({k, a: k - 1, b: k, h: f(k), tone: 2});
  }
  const ia = 1;
  const ib = modo === 'cima' ? n + 1 : n;
  const area = [];
  for (let i = 0; i <= 80; i++) {
    const x = ia + ((ib - ia) * i) / 80;
    area.push(`${X(x).toFixed(2)},${Y(f(x)).toFixed(2)}`);
  }
  const areaPath = ib > ia ? `M ${X(ia)} ${Y0} L ${area.join(' L ')} L ${X(ib)} ${Y0} Z` : '';

  const S = Array.from({length: n}, (_, i) => f(i + 1)).reduce((a, b) => a + b, 0);
  const I = integral(ib, p);
  const um = Math.abs(p - 1) < 1e-9;
  const pTex = texNum(p, 1);
  const termoTex = um ? '\\frac{1}{k}' : `\\frac{1}{k^{${pTex}}}`;
  const intTex = um ? '\\frac{1}{x}' : `\\frac{1}{x^{${pTex}}}`;
  const fechado = um ? `\\ln ${ib}` : '';
  const conv = p > 1 + 1e-9;

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Curva y = 1/x elevado a ${pTex} e ${n} retângulos de base 1 com as alturas dos termos, ${modo === 'cima' ? 'por cima' : 'por baixo'} da curva.`}
        >
          {[0.5, 1].map((v) => (
            <g key={v}>
              <line x1={PL} y1={Y(v)} x2={W - PR} y2={Y(v)} stroke={GRID} strokeWidth={0.8} />
              <SvgMath x={PL - 6} y={Y(v)} math={String(v).replace('.', '{,}')} fontSize={11} anchor="end" space={32} />
            </g>
          ))}
          {areaPath && <path d={areaPath} fill={toneVar(1)} fillOpacity={0.16} />}
          {retangulos.map((r) => (
            <rect
              key={r.k}
              x={X(r.a)}
              y={Y(r.h)}
              width={X(r.b) - X(r.a)}
              height={Y0 - Y(r.h)}
              fill={toneVar(r.tone)}
              fillOpacity={0.3}
              stroke={toneVar(r.tone)}
              strokeWidth={1.1}
            />
          ))}
          <polyline points={pts.join(' ')} fill="none" stroke={toneVar(1)} strokeWidth={2.2} />
          <line x1={PL} y1={Y0} x2={W - PR} y2={Y0} stroke={INK} strokeWidth={1.1} />
          <line x1={PL} y1={PT} x2={PL} y2={Y0} stroke={INK} strokeWidth={1.1} />
          {Array.from({length: nMax + 1}, (_, i) => i + 1).map((k) => (
            <g key={`t${k}`}>
              <line x1={X(k)} y1={Y0} x2={X(k)} y2={Y0 + 4} stroke={INK} strokeWidth={1} />
              <SvgMath x={X(k)} y={Y0 + 14} math={String(k)} fontSize={10} space={26} />
            </g>
          ))}
          <SvgMath x={X(Math.min(xMax - 2.2, 7.5))} y={Y(0.62)} math={`y = ${intTex}`} fontSize={13} tone={1} halo space={110} />
          {modo === 'baixo' && (
            <SvgMath x={X(0.5)} y={Y(1) - 10} math="1" fontSize={12} tone={3} halo space={30} />
          )}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        {modo === 'cima' ? (
          <>
            <p className={shared.formula}>
              <Formula math={`S_{${n}} = \\sum_{k=1}^{${n}} ${termoTex} \\approx ${texNum(S, 4)} \\;\\ge\\; \\int_1^{${ib}} ${intTex}\\,dx ${fechado ? `= ${fechado} ` : ''}\\approx ${texNum(I, 4)}`} />
            </p>
            <p>Cada retângulo cobre a faixa da curva embaixo dele, então a soma dos termos é pelo menos a área sombreada.</p>
          </>
        ) : (
          <>
            <p className={shared.formula}>
              <Formula math={`S_{${n}} = 1 + \\sum_{k=2}^{${n}} ${termoTex} \\approx ${texNum(S, 4)} \\;\\le\\; 1 + \\int_1^{${ib}} ${intTex}\\,dx \\approx ${texNum(1 + I, 4)}`} />
            </p>
            <p>
              {conv ? (
                <>
                  Os retângulos do termo 2 em diante cabem embaixo da curva. Como a área de 1 até o infinito é{' '}
                  <Formula math={`\\frac{1}{p - 1} = ${texNum(1 / (p - 1), 3)}`} />, toda soma parcial fica abaixo de{' '}
                  <Formula math={`1 + ${texNum(1 / (p - 1), 3)} = ${texNum(1 + 1 / (p - 1), 3)}`} />.
                </>
              ) : (
                'Os retângulos do termo 2 em diante cabem embaixo da curva. Aqui a área embaixo da curva cresce sem limite, então este teto não segura a soma.'
              )}
            </p>
          </>
        )}
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Termos somados: <strong>n = {n}</strong>
          </span>
          <input type="range" min={1} max={nMax} step={1} value={n} onChange={(e) => setN(Number(e.target.value))} aria-label="Número de termos" />
        </label>
        {pSlider && (
          <label className={shared.control}>
            <span>
              Expoente: <strong><Formula math={`p = ${pTex}`} /></strong>
            </span>
            <input type="range" min={pSlider[0]} max={pSlider[1]} step={pSlider[2]} value={p} onChange={(e) => setP(Math.round(Number(e.target.value) * 10) / 10)} aria-label="Expoente p" />
          </label>
        )}
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => setModo('cima')} aria-pressed={modo === 'cima'}>
          Retângulos por cima
        </button>
        <button type="button" onClick={() => setModo('baixo')} aria-pressed={modo === 'baixo'}>
          Retângulos por baixo
        </button>
      </div>
    </div>
  );
}
