import React, {useId, useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {criarSorteio} from '../probabilidade/sorteio';
import {numTex, igualOuAprox, marcas, phi} from '../probabilidade/distribuicoes';

// Nuvem de pontos de uma normal de duas variáveis (componente-base da
// Probabilidade, 12.14 e 12.15).
//
// Os pontos são x = μ + A z, com z formado por duas normais padrão
// independentes, sorteadas com semente fixa. A vem da correlação ρ e dos
// desvios (A é a fatoração de Cholesky de Σ) ou é dada (`matriz`). Opcionais:
// elipses de nível (a imagem por A dos círculos de raio k), os eixos nos
// autovetores de Σ = AAᵀ, os histogramas das marginais nas bordas, os
// quadrantes em volta das médias pintados pelo sinal de (x - μx)(y - μy), e a
// animação da nuvem circular de z indo para a nuvem elíptica. As duas escalas
// são iguais: só assim a elipse tem a forma certa e os autovetores saem
// perpendiculares.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const TEXTO = 'var(--ifm-font-color-base)';
const P = 300;
const PL = 40;
const MARG = 54;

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

const matTex = (M) => `\\begin{bmatrix} ${numTex(M[0][0], 3)} & ${numTex(M[0][1], 3)} \\\\ ${numTex(M[1][0], 3)} & ${numTex(M[1][1], 3)} \\end{bmatrix}`;

export default function NuvemDePontos({
  rho: rhoInicial = 0.6,
  desvios = [1, 1],
  medias = [0, 0],
  matriz,
  deslizante = false,
  faixaMatriz = [-2, 2, 0.1],
  n = 400,
  seed = 1,
  elipse = false,
  autovetores = false,
  marginais = false,
  quadrantes = false,
  animar = false,
  janela,
  nomes = ['x', 'y'],
  explorer = 'nuvem-de-pontos',
  caption,
}) {
  const uid = useId().replace(/:/g, '');
  const [rho, setRho] = useState(rhoInicial);
  const [A, setA] = useState(matriz);
  const [semente, setSemente] = useState(seed);
  const anim = useAnimation({duration: 3.2, autoplay: animar});
  const s = animar ? stage(anim.t, 0.6, 2.8) : 1;

  const modoMatriz = Boolean(matriz);
  const [sx, sy] = desvios;
  const Afinal = modoMatriz ? A : [[sx, 0], [rho * sy, sy * Math.sqrt(Math.max(0, 1 - rho * rho))]];
  const Sigma = [
    [Afinal[0][0] ** 2 + Afinal[0][1] ** 2, Afinal[0][0] * Afinal[1][0] + Afinal[0][1] * Afinal[1][1]],
    [0, Afinal[1][0] ** 2 + Afinal[1][1] ** 2],
  ];
  Sigma[1][0] = Sigma[0][1];
  const M = [
    [1 - s + s * Afinal[0][0], s * Afinal[0][1]],
    [s * Afinal[1][0], 1 - s + s * Afinal[1][1]],
  ];
  const mu = [s * medias[0], s * medias[1]];
  const leva = (z) => [mu[0] + M[0][0] * z[0] + M[0][1] * z[1], mu[1] + M[1][0] * z[0] + M[1][1] * z[1]];

  const zs = useMemo(() => {
    const r = criarSorteio(semente);
    return Array.from({length: n}, () => [r.normal(), r.normal()]);
  }, [semente, n]);
  const pts = zs.map(leva);

  // janela quadrada (escalas iguais)
  let [x0, x1, y0, y1] = janela ?? (() => {
    const meia = 3.3 * Math.max(Math.sqrt(Sigma[0][0]), Math.sqrt(Sigma[1][1]), animar ? 1 : 0, 0.3);
    let cx = medias[0];
    let cy = medias[1];
    let h = meia;
    if (animar) {
      cx = medias[0] / 2;
      cy = medias[1] / 2;
      h = meia + Math.max(Math.abs(medias[0]), Math.abs(medias[1])) / 2;
    }
    return [cx - h, cx + h, cy - h, cy + h];
  })();
  const span = Math.max(x1 - x0, y1 - y0);
  [x0, x1] = [(x0 + x1) / 2 - span / 2, (x0 + x1) / 2 + span / 2];
  [y0, y1] = [(y0 + y1) / 2 - span / 2, (y0 + y1) / 2 + span / 2];
  const PT = marginais ? MARG + 8 : 26;
  const W = PL + P + (marginais ? MARG + 8 : 14);
  const H = PT + P + 30;
  const X = (x) => PL + ((x - x0) / span) * P;
  const Y = (y) => PT + ((y1 - y) / span) * P;
  const ticks = marcas(x0, x1, 5);
  const yTicks = marcas(y0, y1, 5);

  // amostra: correlação e sinais dos produtos
  const mx = pts.reduce((a, p) => a + p[0], 0) / n;
  const my = pts.reduce((a, p) => a + p[1], 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  let positivos = 0;
  pts.forEach(([x, y]) => {
    sxy += (x - mx) * (y - my);
    sxx += (x - mx) ** 2;
    syy += (y - my) ** 2;
    if ((x - mu[0]) * (y - mu[1]) > 0) positivos += 1;
  });
  const rAmostra = sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : NaN;

  const ks = elipse === true ? [1, 2] : Array.isArray(elipse) ? elipse : [];
  const elipsePath = (k) => {
    const out = [];
    for (let i = 0; i <= 120; i += 1) {
      const t = (2 * Math.PI * i) / 120;
      const [x, y] = leva([k * Math.cos(t), k * Math.sin(t)]);
      out.push(`${i ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(y).toFixed(1)}`);
    }
    return out.join(' ');
  };
  const ev = autos(Sigma);
  const kMax = ks.length ? Math.max(...ks) : 2;

  // marginais
  const histo = (eixo) => {
    const nb = 24;
    const lo = eixo ? y0 : x0;
    const bw = span / nb;
    const c = new Array(nb).fill(0);
    pts.forEach((p) => {
      const b = Math.floor((p[eixo] - lo) / bw);
      if (b >= 0 && b < nb) c[b] += 1;
    });
    const dens = c.map((v) => v / (n * bw));
    const sd = Math.sqrt(eixo ? M[1][0] ** 2 + M[1][1] ** 2 : M[0][0] ** 2 + M[0][1] ** 2);
    const pico = sd > 0 ? phi(0) / sd : 0;
    const topo = Math.max(pico, ...dens) * 1.05 || 1;
    return {dens, bw, lo, sd, topo, m: mu[eixo]};
  };
  const hx = marginais ? histo(0) : null;
  const hy = marginais ? histo(1) : null;
  const curvaMarg = (h, eixo) => {
    if (!(h.sd > 0)) return '';
    const out = [];
    for (let i = 0; i <= 120; i += 1) {
      const v = h.lo + (span * i) / 120;
      const d = (phi((v - h.m) / h.sd) / h.sd / h.topo) * (MARG - 6);
      out.push(eixo === 0 ? `${i ? 'L' : 'M'} ${X(v).toFixed(1)} ${(PT - 4 - d).toFixed(1)}` : `${i ? 'L' : 'M'} ${(PL + P + 4 + d).toFixed(1)} ${Y(v).toFixed(1)}`);
    }
    return out.join(' ');
  };

  const cor = (p) => (quadrantes ? ((p[0] - mu[0]) * (p[1] - mu[1]) > 0 ? tone(1) : tone(2)) : tone(1));
  const setEntrada = (i, j, v) =>
    setA((velho) => {
      const novo = velho.map((linha) => linha.slice());
      novo[i][j] = v;
      return novo;
    });

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={anim.ref} style={{margin: 0}}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{display: 'block', width: '100%', maxWidth: `${W + 40}px`, height: 'auto', margin: '0 auto'}} role="img" aria-label={`Nuvem de ${n} pontos sorteados de uma normal de duas variáveis.`}>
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
              <SvgMath x={PL - 5} y={Y(v)} anchor="end" math={numTex(v, 2)} fontSize={11} space={36} />
            </g>
          ))}
          <rect x={PL} y={PT} width={P} height={P} fill="none" stroke={INK} strokeWidth={1} />
          <g clipPath={`url(#c${uid})`}>
            {quadrantes && (
              <g opacity={0.13}>
                <rect x={X(mu[0])} y={PT} width={Math.max(0, PL + P - X(mu[0]))} height={Math.max(0, Y(mu[1]) - PT)} fill={tone(1)} />
                <rect x={PL} y={Y(mu[1])} width={Math.max(0, X(mu[0]) - PL)} height={Math.max(0, PT + P - Y(mu[1]))} fill={tone(1)} />
                <rect x={PL} y={PT} width={Math.max(0, X(mu[0]) - PL)} height={Math.max(0, Y(mu[1]) - PT)} fill={tone(2)} />
                <rect x={X(mu[0])} y={Y(mu[1])} width={Math.max(0, PL + P - X(mu[0]))} height={Math.max(0, PT + P - Y(mu[1]))} fill={tone(2)} />
              </g>
            )}
            {quadrantes && (
              <g>
                <line x1={X(mu[0])} x2={X(mu[0])} y1={PT} y2={PT + P} stroke={INK} strokeDasharray="4 3" />
                <line x1={PL} x2={PL + P} y1={Y(mu[1])} y2={Y(mu[1])} stroke={INK} strokeDasharray="4 3" />
              </g>
            )}
            {pts.map((p, i) => (
              <circle key={i} cx={X(p[0])} cy={Y(p[1])} r={2.3} fill={cor(p)} opacity={0.62} />
            ))}
            {ks.map((k) => (
              <path key={`e${k}`} d={elipsePath(k)} fill="none" stroke={tone(3)} strokeWidth={2.2} />
            ))}
            {autovetores && s > 0.02 && (
              <g opacity={s}>
                {[
                  [ev.v1, ev.l1],
                  [ev.v2, ev.l2],
                ].map(([v, l], j) => {
                  const c = kMax * Math.sqrt(l);
                  return (
                    <line key={`a${j}`} x1={X(medias[0] - c * v[0])} y1={Y(medias[1] - c * v[1])} x2={X(medias[0] + c * v[0])} y2={Y(medias[1] + c * v[1])} stroke={TEXTO} strokeWidth={1.6} strokeDasharray="7 4" />
                  );
                })}
              </g>
            )}
          </g>
          {autovetores && s > 0.9 &&
            [
              [ev.v1, ev.l1, '\\mathbf{v}_1'],
              [ev.v2, ev.l2, '\\mathbf{v}_2'],
            ].map(([v, l, nome]) => {
              const c = kMax * Math.sqrt(l);
              const px = Math.min(PL + P - 14, Math.max(PL + 14, X(medias[0] + c * v[0]) + 16 * v[0]));
              const py = Math.min(PT + P - 10, Math.max(PT + 10, Y(medias[1] + c * v[1]) - 16 * v[1]));
              return l > 1e-9 ? <SvgMath key={nome} x={px} y={py} math={nome} fontSize={14} halo space={40} /> : null;
            })}
          {quadrantes && (
            <g>
              <SvgMath x={PL + P - 12} y={PT + 13} math="+" fontSize={16} tone={1} halo space={24} />
              <SvgMath x={PL + 12} y={PT + P - 13} math="+" fontSize={16} tone={1} halo space={24} />
              <SvgMath x={PL + 12} y={PT + 13} math="-" fontSize={16} tone={2} halo space={24} />
              <SvgMath x={PL + P - 12} y={PT + P - 13} math="-" fontSize={16} tone={2} halo space={24} />
            </g>
          )}
          {marginais && (
            <g>
              {hx.dens.map((d, i) => {
                const h = (d / hx.topo) * (MARG - 6);
                return <rect key={`hx${i}`} x={X(hx.lo + i * hx.bw) + 0.5} y={PT - 4 - h} width={(P / 24) - 1} height={h} fill={tone(1)} opacity={0.45} />;
              })}
              {hy.dens.map((d, i) => {
                const h = (d / hy.topo) * (MARG - 6);
                return <rect key={`hy${i}`} x={PL + P + 4} y={Y(hy.lo + (i + 1) * hy.bw) + 0.5} width={h} height={(P / 24) - 1} fill={tone(1)} opacity={0.45} />;
              })}
              <path d={curvaMarg(hx, 0)} fill="none" stroke={TEXTO} strokeWidth={1.3} />
              <path d={curvaMarg(hy, 1)} fill="none" stroke={TEXTO} strokeWidth={1.3} />
            </g>
          )}
          <SvgMath x={PL + P - 4} y={PT + P + 24} anchor="end" math={nomes[0]} fontSize={13} space={40} />
          <SvgMath x={PL - 28} y={marginais ? PT + 2 : PT - 11} anchor="start" math={nomes[1]} fontSize={13} space={30} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        {modoMatriz ? (
          <>
            <p className={shared.formula}>
              <Formula math={`\\mathbf{x} = \\boldsymbol{\\mu} + A\\mathbf{z},\\quad A = ${matTex(Afinal)},\\quad \\Sigma = AA^{\\mathsf{T}} = ${matTex(Sigma)}`} />
            </p>
            <p className={shared.formula}>
              <Formula
                math={`\\det \\Sigma ${igualOuAprox(Sigma[0][0] * Sigma[1][1] - Sigma[0][1] ** 2, 3)} ${numTex(Sigma[0][0] * Sigma[1][1] - Sigma[0][1] ** 2, 3)},\\quad \\lambda_1 ${igualOuAprox(ev.l1, 3)} ${numTex(ev.l1, 3)},\\quad \\lambda_2 ${igualOuAprox(ev.l2, 3)} ${numTex(ev.l2, 3)}`}
              />
            </p>
          </>
        ) : (
          <p className={shared.formula}>
            <Formula math={`\\rho = ${numTex(rho, 2)},\\quad \\Sigma = ${matTex(Sigma)}`} />
          </p>
        )}
        <p className={shared.formula}>
          Nos <Formula math={numTex(n)} /> pontos sorteados: correlação{' '}
          <Formula math={Number.isFinite(rAmostra) ? `r ${igualOuAprox(rAmostra, 2)} ${numTex(rAmostra, 2, true)}` : 'r \\text{ não definida}'} />
          {quadrantes && (
            <>
              ; <span style={{color: tone(1)}}>{positivos} com produto positivo</span>,{' '}
              <span style={{color: tone(2)}}>{n - positivos} com produto negativo</span>
            </>
          )}
          .
        </p>
      </div>

      {deslizante && !modoMatriz && (
        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              Correlação: <Formula math={`\\rho = ${numTex(rho, 2)}`} />
            </span>
            <input type="range" min={-1} max={1} step={0.05} value={rho} onChange={(e) => setRho(Number(e.target.value))} aria-label="correlação rho" />
          </label>
        </div>
      )}
      {deslizante && modoMatriz && (
        <div className={shared.parameterGrid}>
          {[
            [0, 0],
            [0, 1],
            [1, 0],
            [1, 1],
          ].map(([i, j]) => (
            <label key={`${i}${j}`} className={shared.control}>
              <span>
                <Formula math={`a_{${i + 1}${j + 1}} = ${numTex(A[i][j], 2)}`} />
              </span>
              <input type="range" min={faixaMatriz[0]} max={faixaMatriz[1]} step={faixaMatriz[2]} value={A[i][j]} onChange={(e) => setEntrada(i, j, Number(e.target.value))} aria-label={`entrada a${i + 1}${j + 1} da matriz A`} />
            </label>
          ))}
        </div>
      )}
      <div className={shared.buttons}>
        <button type="button" onClick={() => setSemente((v) => v + 1)}>
          Sortear de novo
        </button>
        {animar && (
          <button type="button" onClick={() => anim.play()}>
            Ver de novo
          </button>
        )}
      </div>
    </div>
  );
}
