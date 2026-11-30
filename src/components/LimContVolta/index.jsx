import React, {useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {numText, numTex} from '../MapaDeNivel/contorno';

// Uma volta em torno da origem (lição 9.32).
//
// À esquerda, a vista de cima: o círculo de raio r em volta da origem. À
// direita, o que se lê dando uma volta nesse círculo: a altura f no ponto
// (r cos θ, r sen θ), desenhada contra o ângulo θ, de 0° a 360°. A linha
// tracejada verde é o candidato a limite L; as linhas tracejadas laranja,
// quando a função tem `parede`, são as paredes −p(r) e p(r) do confronto
// (|f − L| ≤ p(r) em todo o círculo). O deslizante encolhe o círculo; o
// painel escreve a maior distância entre f e L nessa volta.
//
// Com mais de uma função, botões trocam a função.

const toneVar = (t) => (t ? `var(--mv-tone-${t})` : 'var(--mv-guide)');
const INK = 'var(--ifm-color-emphasis-700)';

const MAPA = 190; // lado do painel do mapa
const GW = 270; // largura do painel do gráfico
const H = 214;
const PAD = 24;
const N = 1440;

export default function LimContVolta({
  funcoes,
  rRange = [0.05, 0.6],
  rStep = 0.01,
  rInicial = 0.5,
  janela = 0.7,
  zRange = [-0.6, 0.6],
  zTicks = [-0.5, 0.5],
  zTickTex = ['-\\tfrac{1}{2}', '\\tfrac{1}{2}'],
  caption,
  explorer = 'lim-cont-volta',
}) {
  const [ifn, setIfn] = useState(0);
  const [r, setR] = useState(rInicial);
  const fn = funcoes[ifn];
  const L = fn.L ?? 0;

  const MX = (x) => PAD + ((x + janela) / (2 * janela)) * (MAPA - 2 * PAD);
  const MY = (y) => H - PAD - ((y + janela) / (2 * janela)) * (H - 2 * PAD);
  const RPX = (r / (2 * janela)) * (MAPA - 2 * PAD);

  const OX = MAPA + 26;
  const GX = (deg) => OX + 10 + (deg / 360) * (GW - 20);
  const GZ = (z) => H - PAD - ((z - zRange[0]) / (zRange[1] - zRange[0])) * (H - 2 * PAD);

  const {d, maior} = useMemo(() => {
    let path = '';
    let m = 0;
    let pen = false;
    for (let k = 0; k <= N; k += 1) {
      const a = (2 * Math.PI * k) / N;
      const z = fn.f(r * Math.cos(a), r * Math.sin(a));
      if (Number.isFinite(z)) m = Math.max(m, Math.abs(z - L));
      if (!Number.isFinite(z) || z < zRange[0] || z > zRange[1]) {
        pen = false;
        continue;
      }
      path += `${pen ? 'L' : 'M'} ${GX((360 * k) / N).toFixed(2)} ${GZ(z).toFixed(2)} `;
      pen = true;
    }
    return {d: path, maior: m};
  }, [fn, r, L]);

  const parede = fn.parede ? fn.parede(r) : null;
  const paredeVisivel = parede !== null && L + parede <= zRange[1] && L - parede >= zRange[0];

  const svg = (
    <svg
      viewBox={`0 0 ${OX + GW + 14} ${H}`}
      style={{display: 'block', width: '100%', maxWidth: 560, height: 'auto', margin: '0 auto'}}
      role="img"
      aria-label={`À esquerda, um círculo de raio ${numText(r, 2)} em volta da origem. À direita, o valor de ${fn.nome ?? 'f'} ao longo de uma volta nesse círculo.`}
    >
      {/* mapa */}
      <rect x={MX(-janela)} y={MY(janela)} width={MX(janela) - MX(-janela)} height={MY(-janela) - MY(janela)} fill="none" stroke="var(--mv-guide)" />
      <line x1={MX(-janela)} y1={MY(0)} x2={MX(janela)} y2={MY(0)} stroke={INK} strokeWidth={1} />
      <line x1={MX(0)} y1={MY(-janela)} x2={MX(0)} y2={MY(janela)} stroke={INK} strokeWidth={1} />
      <SvgMath x={MX(janela) + 9} y={MY(0)} math="x" fontSize={14} />
      <SvgMath x={MX(0)} y={MY(janela) - 10} math="y" fontSize={14} />
      <circle cx={MX(0)} cy={MY(0)} r={RPX} fill={toneVar(1)} fillOpacity={0.08} stroke={toneVar(1)} strokeWidth={2.4} />
      <line x1={MX(0)} y1={MY(0)} x2={MX(0) + RPX} y2={MY(0)} stroke={toneVar(1)} strokeWidth={1.4} strokeDasharray="3 3" />
      {RPX > 22 && <SvgMath x={MX(0) + RPX / 2} y={MY(0) + 12} math="r" fontSize={13} tone={1} />}
      <circle cx={MX(0)} cy={MY(0)} r={3.5} fill={INK} />

      {/* gráfico da volta */}
      <rect x={GX(0)} y={GZ(zRange[1])} width={GX(360) - GX(0)} height={GZ(zRange[0]) - GZ(zRange[1])} fill="none" stroke="var(--mv-guide)" />
      <line x1={GX(0)} y1={GZ(0)} x2={GX(360)} y2={GZ(0)} stroke={INK} strokeWidth={1} />
      {zTicks.map((z, k) => (
        <SvgMath key={`zt${k}`} x={GX(0) - 4} y={GZ(z)} math={zTickTex[k]} anchor="end" fontSize={12} />
      ))}
      {[90, 180, 270, 360].map((g) => (
        <g key={`g${g}`}>
          <line x1={GX(g)} y1={GZ(0) - 3} x2={GX(g)} y2={GZ(0) + 3} stroke={INK} />
          <SvgMath x={GX(g)} y={GZ(zRange[0]) + 11} math={`${g}^\\circ`} fontSize={11} />
        </g>
      ))}
      <SvgMath x={GX(0)} y={GZ(zRange[0]) + 11} math="0^\circ" fontSize={11} />
      {paredeVisivel && (
        <g>
          <line x1={GX(0)} y1={GZ(L + parede)} x2={GX(360)} y2={GZ(L + parede)} stroke={toneVar(2)} strokeWidth={1.6} strokeDasharray="6 4" />
          <line x1={GX(0)} y1={GZ(L - parede)} x2={GX(360)} y2={GZ(L - parede)} stroke={toneVar(2)} strokeWidth={1.6} strokeDasharray="6 4" />
        </g>
      )}
      <line x1={GX(0)} y1={GZ(L)} x2={GX(360)} y2={GZ(L)} stroke={toneVar(3)} strokeWidth={1.6} strokeDasharray="2 3" />
      <path d={d} fill="none" stroke={toneVar(1)} strokeWidth={2.2} strokeLinejoin="round" />
      <SvgMath x={(GX(0) + GX(360)) / 2} y={9} math={`\\text{uma volta: } ${fn.nome ?? 'f'} \\text{ no ângulo } \\theta`} fontSize={13} />
    </svg>
  );

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: '0 0 0.75rem'}}>
        {svg}
        {caption && (
          <figcaption className={shared.caption} style={{textAlign: 'center'}}>
            {caption}
          </figcaption>
        )}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`${fn.nome ?? 'f'}(x, y) = ${fn.tex}`} />, candidato a limite{' '}
          <Formula math={`L = ${numTex(L, 2)}`} />, volta de raio <Formula math={`r = ${numTex(r, 2)}`} />.
        </p>
        <p className={shared.formula}>
          Maior distância entre <Formula math={fn.nome ?? 'f'} /> e <Formula math="L" /> nesta volta:{' '}
          <Formula math={`\\approx ${numTex(maior, 3)}`} />.
          {parede !== null && (
            <>
              {' '}
              Paredes do confronto: <Formula math={`${fn.paredeTex ?? 'r'} = ${numTex(parede, 2)}`} />.
            </>
          )}
        </p>
      </div>
      {funcoes.length > 1 && (
        <div className={shared.buttons} role="group" aria-label="Escolher a função">
          {funcoes.map((g, k) => (
            <button
              key={`f${k}`}
              type="button"
              onClick={() => setIfn(k)}
              aria-pressed={k === ifn}
              style={k === ifn ? {borderColor: toneVar(1), fontWeight: 700} : undefined}
            >
              {g.botao}
            </button>
          ))}
        </div>
      )}
      <div className={shared.controls} style={{marginTop: '0.6rem'}}>
        <label className={shared.control}>
          <span>
            Raio da volta: <strong>r = {numText(r, 2)}</strong>
          </span>
          <input
            type="range"
            min={rRange[0]}
            max={rRange[1]}
            step={rStep}
            value={r}
            onChange={(e) => setR(Number(e.target.value))}
            aria-label="Raio da volta"
          />
        </label>
      </div>
    </div>
  );
}
