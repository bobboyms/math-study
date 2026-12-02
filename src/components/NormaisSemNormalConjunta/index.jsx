import React, {useId, useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {criarSorteio} from '../probabilidade/sorteio';
import {numTex, phi} from '../probabilidade/distribuicoes';

// 12.15 Vetores aleatórios e normal multivariada: duas normais que não formam
// uma normal multivariada.
//
// X é normal padrão e S vale 1 ou -1 com chance 1/2 cada, independente de X;
// Y = SX. Em cima, a nuvem dos pares (X, Y), que fica sobre as retas y = x e
// y = -x, com o histograma de X por cima do quadro e o de Y à direita (os dois
// com a densidade normal padrão). Embaixo, o histograma de X + Y: metade dos
// pontos dá exatamente 0 (barra cheia no tom 2, com a contagem), e a outra
// metade se espalha como 2X. O painel mostra a correlação dos pontos sorteados
// (perto de 0) e quantos têm X + Y = 0.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const TEXTO = 'var(--ifm-font-color-base)';
const P = 260;
const PL = 34;
const MARG = 48;
const HH = 130;
const R = 3.5;

export default function NormaisSemNormalConjunta({n = 400, seed = 12, explorer = 'normais-sem-normal-conjunta', caption}) {
  const uid = useId().replace(/:/g, '');
  const [semente, setSemente] = useState(seed);
  const pts = useMemo(() => {
    const r = criarSorteio(semente);
    return Array.from({length: n}, () => {
      const x = r.normal();
      const s = r.bernoulli(0.5) ? 1 : -1;
      return [x, s * x];
    });
  }, [semente, n]);

  const PT = MARG + 8;
  const W = PL + P + MARG + 64;
  const H = PT + P + 34;
  const X = (x) => PL + ((x + R) / (2 * R)) * P;
  const Y = (y) => PT + ((R - y) / (2 * R)) * P;
  const ticks = [-3, -2, -1, 0, 1, 2, 3];

  // marginais
  const nb = 20;
  const bw = (2 * R) / nb;
  const histo = (k) => {
    const c = new Array(nb).fill(0);
    pts.forEach((p) => {
      const b = Math.floor((p[k] + R) / bw);
      if (b >= 0 && b < nb) c[b] += 1;
    });
    return c.map((v) => v / (n * bw));
  };
  const hx = histo(0);
  const hy = histo(1);
  const topoM = Math.max(phi(0), ...hx, ...hy) * 1.05;
  const curvaM = (eixo) => {
    const out = [];
    for (let i = 0; i <= 100; i += 1) {
      const v = -R + (2 * R * i) / 100;
      const d = (phi(v) / topoM) * (MARG - 6);
      out.push(eixo === 0 ? `${i ? 'L' : 'M'} ${X(v).toFixed(1)} ${(PT - 4 - d).toFixed(1)}` : `${i ? 'L' : 'M'} ${(PL + P + 4 + d).toFixed(1)} ${Y(v).toFixed(1)}`);
    }
    return out.join(' ');
  };

  // soma X + Y
  const somas = pts.map((p) => p[0] + p[1]);
  const zeros = somas.filter((s) => Math.abs(s) < 1e-12).length;
  const RS = 7;
  const nbS = 28;
  const bwS = (2 * RS) / nbS;
  const cS = new Array(nbS).fill(0);
  somas.forEach((s) => {
    if (Math.abs(s) < 1e-12) return;
    const b = Math.floor((s + RS) / bwS);
    if (b >= 0 && b < nbS) cS[b] += 1;
  });
  const dS = cS.map((v) => v / (n * bwS));
  // parte espalhada: chance 1/2 de ser 2X, densidade (1/2)·φ(s/2)/2
  const topoS = Math.max(0.25 * phi(0), ...dS) * 1.15;
  const SX = (s) => PL + ((s + RS) / (2 * RS)) * P;
  const SY = (v) => 26 + (1 - Math.min(v, topoS) / topoS) * (HH - 46);
  const curvaS = [];
  for (let i = 0; i <= 140; i += 1) {
    const s = -RS + (2 * RS * i) / 140;
    curvaS.push(`${i ? 'L' : 'M'} ${SX(s).toFixed(1)} ${SY(0.25 * phi(s / 2)).toFixed(1)}`);
  }

  const mx = pts.reduce((a, p) => a + p[0], 0) / n;
  const my = pts.reduce((a, p) => a + p[1], 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  pts.forEach(([x, y]) => {
    sxy += (x - mx) * (y - my);
    sxx += (x - mx) ** 2;
    syy += (y - my) ** 2;
  });
  const r = sxy / Math.sqrt(sxx * syy);

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{display: 'block', width: '100%', maxWidth: `${W + 30}px`, height: 'auto', margin: '0 auto'}} role="img" aria-label="Nuvem dos pares (X, SX) sobre as duas diagonais, com os histogramas de X e de Y nas bordas.">
          <defs>
            <clipPath id={`c${uid}`}>
              <rect x={PL} y={PT} width={P} height={P} />
            </clipPath>
          </defs>
          {ticks.map((v) => (
            <g key={`t${v}`}>
              <line x1={X(v)} x2={X(v)} y1={PT} y2={PT + P} stroke={GRID} strokeWidth={0.7} />
              <line x1={PL} x2={PL + P} y1={Y(v)} y2={Y(v)} stroke={GRID} strokeWidth={0.7} />
              <SvgMath x={X(v)} y={PT + P + 12} math={numTex(v)} fontSize={11} space={30} />
              <SvgMath x={PL - 5} y={Y(v)} anchor="end" math={numTex(v)} fontSize={11} space={28} />
            </g>
          ))}
          <rect x={PL} y={PT} width={P} height={P} fill="none" stroke={INK} strokeWidth={1} />
          <g clipPath={`url(#c${uid})`}>
            {pts.map((p, i) => (
              <circle key={i} cx={X(p[0])} cy={Y(p[1])} r={2.3} fill={p[0] * p[1] >= 0 ? tone(1) : tone(2)} opacity={0.6} />
            ))}
          </g>
          {hx.map((d, i) => {
            const h = (d / topoM) * (MARG - 6);
            return <rect key={`hx${i}`} x={X(-R + i * bw) + 0.5} y={PT - 4 - h} width={P / nb - 1} height={h} fill={INK} opacity={0.3} />;
          })}
          {hy.map((d, i) => {
            const h = (d / topoM) * (MARG - 6);
            return <rect key={`hy${i}`} x={PL + P + 4} y={Y(-R + (i + 1) * bw) + 0.5} width={h} height={P / nb - 1} fill={INK} opacity={0.3} />;
          })}
          <path d={curvaM(0)} fill="none" stroke={TEXTO} strokeWidth={1.3} />
          <path d={curvaM(1)} fill="none" stroke={TEXTO} strokeWidth={1.3} />
          <SvgMath x={PL + 4} y={12} anchor="start" math="X \sim \mathcal{N}(0, 1)" fontSize={12} space={140} />
          <SvgMath x={PL + P + 6} y={PT - 12} anchor="start" math="Y \sim \mathcal{N}(0, 1)" fontSize={12} space={110} />
          <SvgMath x={PL + P - 4} y={PT + P + 24} anchor="end" math="x" fontSize={13} space={20} />
          <SvgMath x={PL - 24} y={PT + 2} anchor="start" math="y" fontSize={13} space={20} />
        </svg>
        <svg viewBox={`0 0 ${W} ${HH}`} style={{display: 'block', width: '100%', maxWidth: `${W + 30}px`, height: 'auto', margin: '0.6rem auto 0'}} role="img" aria-label="Histograma de X + Y: metade dos pontos dá exatamente zero.">
          {dS.map((v, i) => (
            <rect key={`s${i}`} x={SX(-RS + i * bwS) + 0.5} y={SY(v)} width={P / nbS - 1} height={Math.max(0, SY(0) - SY(v))} fill={tone(1)} opacity={0.45} />
          ))}
          <path d={curvaS.join(' ')} fill="none" stroke={tone(1)} strokeWidth={1.6} />
          <line x1={SX(0)} x2={SX(0)} y1={SY(0)} y2={22} stroke={tone(2)} strokeWidth={6} />
          <polygon points={`${SX(0)},12 ${SX(0) - 7},24 ${SX(0) + 7},24`} fill={tone(2)} />
          <SvgMath x={SX(0) + 12} y={18} anchor="start" math={`\\text{em } 0:\\ ${zeros} \\text{ de } ${n}`} fontSize={12} tone={2} halo space={150} />
          <line x1={PL} x2={PL + P} y1={SY(0)} y2={SY(0)} stroke={INK} strokeWidth={1} />
          {[-6, -4, -2, 0, 2, 4, 6].map((v) => (
            <SvgMath key={`u${v}`} x={SX(v)} y={SY(0) + 11} math={numTex(v)} fontSize={11} space={26} />
          ))}
          <SvgMath x={PL} y={14} anchor="start" math="X + Y" fontSize={13} space={60} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          Nos <Formula math={numTex(n)} /> pontos sorteados: correlação <Formula math={`r \\approx ${numTex(r, 2, true)}`} />;{' '}
          <span style={{color: tone(2)}}>
            <Formula math={`${zeros}`} /> com <Formula math="X + Y = 0" />
          </span>
          .
        </p>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => setSemente((v) => v + 1)}>
          Sortear de novo
        </button>
      </div>
    </div>
  );
}
