import React, {useId, useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {criarSorteio} from '../probabilidade/sorteio';
import {numTex, igualOuAprox, marcas, phi} from '../probabilidade/distribuicoes';

// 12.15 Vetores aleatórios e normal multivariada: a variância numa direção.
//
// Pontos sorteados de uma normal de duas variáveis com média `medias` e
// covariância `sigma` (x = μ + A z, A triangular com AAᵀ = Σ, semente fixa).
// Uma direção u = (cos θ, sen θ), escolhida no deslizante, passa por μ; cada
// ponto é projetado na reta (pontos no tom 1 sobre ela), e o segmento de
// μ - σ_u u a μ + σ_u u (tom 3) mostra um desvio-padrão da projeção, com
// σ_u² = uᵀΣu. O painel dá uᵀΣu exato e a variância das projeções dos pontos
// sorteados. Opcionais: `autovetores` (as retas de v₁ e v₂ tracejadas) e
// `histograma` (embaixo, o histograma das projeções uᵀ(x - μ) com a densidade
// normal N(0, uᵀΣu) por cima).

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const TEXTO = 'var(--ifm-font-color-base)';
const P = 300;
const PL = 36;
const PT = 14;
const HH = 120;

function autos(S) {
  const [[a, b], [, c]] = S;
  const m = (a + c) / 2;
  const r = Math.sqrt(((a - c) / 2) ** 2 + b * b);
  const l1 = m + r;
  const l2 = Math.max(0, m - r);
  let v1;
  if (Math.abs(b) > 1e-12) {
    const n = Math.hypot(l1 - c, b);
    v1 = [(l1 - c) / n, b / n];
  } else v1 = a >= c ? [1, 0] : [0, 1];
  return {l1, l2, v1, v2: [-v1[1], v1[0]]};
}

export default function VarianciaNaDirecao({
  sigma = [[2, 1], [1, 2]],
  medias = [0, 0],
  angulo = 0,
  n = 400,
  seed = 3,
  histograma = false,
  autovetores = false,
  nomes = ['x_1', 'x_2'],
  explorer = 'variancia-na-direcao',
  caption,
}) {
  const uid = useId().replace(/:/g, '');
  const [theta, setTheta] = useState(angulo);
  const [semente, setSemente] = useState(seed);
  const [[a, b], [, c]] = sigma;
  const a11 = Math.sqrt(a);
  const a21 = a11 > 0 ? b / a11 : 0;
  const a22 = Math.sqrt(Math.max(0, c - a21 * a21));

  const pts = useMemo(() => {
    const r = criarSorteio(semente);
    return Array.from({length: n}, () => {
      const z1 = r.normal();
      const z2 = r.normal();
      return [medias[0] + a11 * z1, medias[1] + a21 * z1 + a22 * z2];
    });
  }, [semente, n, a11, a21, a22, medias]);

  const rad = (theta * Math.PI) / 180;
  const u = [Math.cos(rad), Math.sin(rad)];
  const varU = u[0] * u[0] * a + 2 * u[0] * u[1] * b + u[1] * u[1] * c;
  const sdU = Math.sqrt(Math.max(0, varU));
  const proj = pts.map((p) => u[0] * (p[0] - medias[0]) + u[1] * (p[1] - medias[1]));
  const mProj = proj.reduce((s, v) => s + v, 0) / n;
  const varAmostra = proj.reduce((s, v) => s + (v - mProj) ** 2, 0) / n;
  const ev = autos(sigma);

  const meia = 3.3 * Math.sqrt(Math.max(ev.l1, 1e-6));
  const [x0, x1, y0, y1] = [medias[0] - meia, medias[0] + meia, medias[1] - meia, medias[1] + meia];
  const span = 2 * meia;
  const W = PL + P + 14;
  const H = PT + P + 30;
  const X = (x) => PL + ((x - x0) / span) * P;
  const Y = (y) => PT + ((y1 - y) / span) * P;
  const ticks = marcas(x0, x1, 5);
  const yTicks = marcas(y0, y1, 5);
  const L = 2 * meia;
  const fx = (t) => X(medias[0] + t * u[0]);
  const fy = (t) => Y(medias[1] + t * u[1]);
  const graus = theta;

  // ponta da seta u (comprimento fixo na tela)
  const uTela = 48;
  const ux = X(medias[0]) + uTela * u[0];
  const uy = Y(medias[1]) - uTela * u[1];
  const hx = ux - 9 * u[0];
  const hy = uy + 9 * u[1];

  // histograma das projeções
  const nb = 26;
  const bw = span / nb;
  const cont = new Array(nb).fill(0);
  proj.forEach((t) => {
    const k = Math.floor((t + meia) / bw);
    if (k >= 0 && k < nb) cont[k] += 1;
  });
  const dens = cont.map((v) => v / (n * bw));
  const pico = sdU > 1e-9 ? phi(0) / sdU : 0;
  const topo = Math.max(pico, ...dens, 1e-9) * 1.08;
  const HX = (t) => PL + ((t + meia) / span) * P;
  const HY = (v) => 8 + (1 - v / topo) * (HH - 26);
  const curva = [];
  if (sdU > 1e-9) {
    for (let i = 0; i <= 160; i += 1) {
      const t = -meia + (span * i) / 160;
      curva.push(`${i ? 'L' : 'M'} ${HX(t).toFixed(1)} ${HY(phi(t / sdU) / sdU).toFixed(1)}`);
    }
  }
  const hTicks = marcas(-meia, meia, 5);

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{display: 'block', width: '100%', maxWidth: `${W + 40}px`, height: 'auto', margin: '0 auto'}} role="img" aria-label="Nuvem de pontos com uma direção e as projeções dos pontos sobre ela.">
          <defs>
            <clipPath id={`c${uid}`}>
              <rect x={PL} y={PT} width={P} height={P} />
            </clipPath>
          </defs>
          {ticks.map((v) => (
            <g key={`x${v}`}>
              <line x1={X(v)} x2={X(v)} y1={PT} y2={PT + P} stroke={GRID} strokeWidth={0.7} />
              <SvgMath x={X(v)} y={PT + P + 12} math={numTex(v, 2)} fontSize={11} space={40} />
            </g>
          ))}
          {yTicks.map((v) => (
            <g key={`y${v}`}>
              <line x1={PL} x2={PL + P} y1={Y(v)} y2={Y(v)} stroke={GRID} strokeWidth={0.7} />
              <SvgMath x={PL - 5} y={Y(v)} anchor="end" math={numTex(v, 2)} fontSize={11} space={32} />
            </g>
          ))}
          <rect x={PL} y={PT} width={P} height={P} fill="none" stroke={INK} strokeWidth={1} />
          <g clipPath={`url(#c${uid})`}>
            {pts.map((p, i) => (
              <circle key={i} cx={X(p[0])} cy={Y(p[1])} r={2} fill={INK} opacity={0.32} />
            ))}
            {autovetores &&
              [ev.v1, ev.v2].map((v, j) => (
                <line key={`a${j}`} x1={X(medias[0] - L * v[0])} y1={Y(medias[1] - L * v[1])} x2={X(medias[0] + L * v[0])} y2={Y(medias[1] + L * v[1])} stroke={TEXTO} strokeWidth={1.2} strokeDasharray="6 4" opacity={0.75} />
              ))}
            <line x1={fx(-L)} y1={fy(-L)} x2={fx(L)} y2={fy(L)} stroke={tone(1)} strokeWidth={1.4} />
            {proj.map((t, i) => (
              <circle key={`f${i}`} cx={fx(t)} cy={fy(t)} r={2.2} fill={tone(1)} opacity={0.4} />
            ))}
            <line x1={fx(-sdU)} y1={fy(-sdU)} x2={fx(sdU)} y2={fy(sdU)} stroke={tone(3)} strokeWidth={5} strokeLinecap="round" opacity={0.9} />
            <line x1={X(medias[0])} y1={Y(medias[1])} x2={hx} y2={hy} stroke={TEXTO} strokeWidth={2.2} />
            <polygon points={`${ux},${uy} ${hx - 4 * u[1]},${hy - 4 * u[0]} ${hx + 4 * u[1]},${hy + 4 * u[0]}`} fill={TEXTO} />
          </g>
          <SvgMath x={ux + 13 * u[0] - 10 * u[1]} y={uy - 13 * u[1] - 10 * u[0]} math="\mathbf{u}" fontSize={14} halo space={30} />
          {autovetores &&
            [
              [ev.v1, '\\mathbf{v}_1'],
              [ev.v2, '\\mathbf{v}_2'],
            ].map(([v, nome]) => {
              const r = 0.86 * meia;
              const px = Math.min(PL + P - 14, Math.max(PL + 14, X(medias[0] + r * v[0]) + 12 * v[1]));
              const py = Math.min(PT + P - 10, Math.max(PT + 10, Y(medias[1] + r * v[1]) + 12 * v[0]));
              return <SvgMath key={nome} x={px} y={py} math={nome} fontSize={13} halo space={30} />;
            })}
          <SvgMath x={PL + P - 4} y={PT + P + 24} anchor="end" math={nomes[0]} fontSize={13} space={40} />
          <SvgMath x={PL - 26} y={PT + 2} anchor="start" math={nomes[1]} fontSize={13} space={30} />
        </svg>
        {histograma && (
          <svg viewBox={`0 0 ${W} ${HH + 6}`} style={{display: 'block', width: '100%', maxWidth: `${W + 40}px`, height: 'auto', margin: '0.4rem auto 0'}} role="img" aria-label="Histograma das projeções dos pontos na direção u, com a densidade normal por cima.">
            {dens.map((v, i) => (
              <rect key={`h${i}`} x={HX(-meia + i * bw) + 0.5} y={HY(v)} width={P / nb - 1} height={Math.max(0, HY(0) - HY(v))} fill={tone(1)} opacity={0.45} />
            ))}
            <path d={curva.join(' ')} fill="none" stroke={tone(3)} strokeWidth={2.2} />
            <line x1={PL} x2={PL + P} y1={HY(0)} y2={HY(0)} stroke={INK} strokeWidth={1} />
            {hTicks.map((v) => (
              <SvgMath key={`t${v}`} x={HX(v)} y={HY(0) + 11} math={numTex(v, 2)} fontSize={11} space={36} />
            ))}
            <SvgMath x={PL + P} y={14} anchor="end" math={`\\text{projeções } \\mathbf{u}^{\\mathsf{T}}(\\mathbf{x} - \\boldsymbol{\\mu})`} fontSize={12} space={P} />
          </svg>
        )}
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`\\theta = ${numTex(graus, 0)}^\\circ,\\quad \\mathbf{u} ${Math.abs(u[0] - Number(u[0].toFixed(3))) < 1e-9 && Math.abs(u[1] - Number(u[1].toFixed(3))) < 1e-9 ? '=' : '\\approx'} (${numTex(u[0], 3)};\\ ${numTex(u[1], 3)}),\\quad \\operatorname{Var}(\\mathbf{u}^{\\mathsf{T}}\\mathbf{x}) = \\mathbf{u}^{\\mathsf{T}}\\Sigma\\mathbf{u} ${igualOuAprox(varU, 3)} ${numTex(varU, 3)},\\quad \\text{desvio} ${igualOuAprox(sdU, 3)} ${numTex(sdU, 3)}`} />
        </p>
        {autovetores && (
          <p className={shared.formula}>
            <Formula math={`\\lambda_1 ${igualOuAprox(ev.l1, 3)} ${numTex(ev.l1, 3)}\\ \\text{(direção de } \\mathbf{v}_1),\\qquad \\lambda_2 ${igualOuAprox(ev.l2, 3)} ${numTex(ev.l2, 3)}\\ \\text{(direção de } \\mathbf{v}_2)`} />
          </p>
        )}
        <p className={shared.formula}>
          Nos <Formula math={numTex(n)} /> pontos sorteados: variância das projeções{' '}
          <Formula math={`\\approx ${numTex(varAmostra, 2, true)}`} />.
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Direção: <Formula math={`\\theta = ${numTex(graus, 0)}^\\circ`} />
          </span>
          <input type="range" min={0} max={175} step={5} value={theta} onChange={(e) => setTheta(Number(e.target.value))} aria-label="ângulo da direção u, em graus" />
        </label>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => setSemente((v) => v + 1)}>
          Sortear de novo
        </button>
      </div>
    </div>
  );
}
