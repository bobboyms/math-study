import React, {useId, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {
  distribuicao,
  probEvento,
  noEvento,
  eventoTex as eventoTexPadrao,
  numTex,
  igualOuAprox,
  marcas,
  phi,
  Phi,
  parametrosTex,
} from '../probabilidade/distribuicoes';

// Barras de uma distribuição discreta (componente-base da Probabilidade,
// lições 12.6 a 12.10 e 12.17).
//
// A distribuição vem por lista (`valores` e `probs`) ou por família:
// binomial (n, p), Bernoulli (p), geométrica (p, contando TENTATIVAS 1, 2,
// 3, …), Poisson (λ) e soma de n parcelas independentes de uma distribuição
// dada (convolução exata: soma de dados, por exemplo). Barras no tom 1; as
// barras de um evento, no tom 2, com a soma no painel; uma segunda
// distribuição por cima, no tom 3 (marcas de altura, ou a curva da normal com
// a mesma média e a mesma variância). Opcionais: a escada da acumulada F num
// segundo gráfico embaixo, a linha da esperança, a faixa μ ± kσ e
// deslizantes nos parâmetros.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const TEXTO = 'var(--ifm-font-color-base)';
const W = 460;
const H = 250;
const PL = 48;
const PR = 14;
const PT = 30;
const PB = 30;
const H2 = 160;

const FAIXAS_PADRAO = {n: [1, 60, 1], p: [0.01, 0.99, 0.01], lambda: [0.5, 15, 0.5]};
const NOME_PARAM = {n: 'n', p: 'p', lambda: '\\lambda'};

function janelaAutomatica(dist) {
  const {valores, probs} = dist;
  if (!dist.infinita && valores.length <= 41) return [valores[0], valores[valores.length - 1]];
  let acum = 0;
  let i0 = 0;
  let i1 = valores.length - 1;
  for (let i = 0; i < valores.length; i += 1) {
    if (acum + probs[i] > 0.0005 && i0 === 0 && acum <= 0.0005) i0 = i;
    acum += probs[i];
    if (acum >= 0.9995) {
      i1 = i;
      break;
    }
  }
  return [valores[i0], valores[i1]];
}

export default function DistribuicaoBarras({
  familia,
  n: nInicial,
  p: pInicial,
  lambda: lambdaInicial,
  valores,
  probs,
  parcela,
  tex,
  nome = 'X',
  x: janelaX,
  yMax: yMaxProp,
  categorias = false,
  rotulos,
  casas = 3,
  rotulosX,
  acumulada = false,
  esperanca = false,
  faixaSigma = false,
  evento,
  eventoTex,
  sobrepor,
  correcao = false,
  deslizantes = [],
  faixas = {},
  legenda = true,
  explorer = 'distribuicao-barras',
  caption,
}) {
  const uid = useId().replace(/:/g, '');
  const [par, setPar] = useState({n: nInicial, p: pInicial, lambda: lambdaInicial});
  const dist = distribuicao({familia, n: par.n, p: par.p, lambda: par.lambda, valores, probs, parcela, tex});
  const distTex = tex === undefined ? dist.tex : tex;

  // ---- janela horizontal e posições das barras
  const [x0, x1] = janelaX ?? janelaAutomatica(dist);
  const vis = [];
  dist.valores.forEach((v, i) => {
    if (v >= x0 - 1e-9 && v <= x1 + 1e-9) vis.push(i);
  });
  const pos = (i) => (categorias ? vis.indexOf(i) : dist.valores[i]);
  let gap = 1;
  if (categorias) gap = 1;
  else if (vis.length > 1) {
    gap = Infinity;
    for (let j = 1; j < vis.length; j += 1) gap = Math.min(gap, dist.valores[vis[j]] - dist.valores[vis[j - 1]]);
  }
  const d0 = (categorias ? 0 : x0) - 0.6 * gap;
  const d1 = (categorias ? vis.length - 1 : x1) + 0.6 * gap;
  const X = (v) => PL + ((v - d0) / (d1 - d0)) * (W - PL - PR);
  const barW = Math.max(1.5, Math.min(42, ((W - PL - PR) * gap) / (d1 - d0) * 0.72));

  // ---- segunda distribuição
  let outra = null;
  let normal = null;
  if (sobrepor === 'normal' || sobrepor?.familia === 'normal') {
    const m = sobrepor?.media ?? dist.media;
    const s = sobrepor?.variancia !== undefined ? Math.sqrt(sobrepor.variancia) : Math.sqrt(dist.variancia);
    normal = {media: m, desvio: s, tex: sobrepor?.tex ?? `\\mathcal{N}(${parametrosTex([Number(m.toFixed(3)), Number((s * s).toFixed(3))])})`};
  } else if (sobrepor === 'poisson') {
    outra = distribuicao({familia: 'poisson', lambda: dist.media});
  } else if (sobrepor) {
    outra = distribuicao(sobrepor);
  }
  const outraTex = outra ? sobrepor?.tex ?? outra.tex : null;
  const yNormal = (v) => (normal ? (gap * phi((v - normal.media) / normal.desvio)) / normal.desvio : 0);

  // ---- escala vertical
  let topo = 0;
  vis.forEach((i) => {
    topo = Math.max(topo, dist.probs[i]);
  });
  if (outra) {
    outra.valores.forEach((v, i) => {
      if (v >= x0 && v <= x1) topo = Math.max(topo, outra.probs[i]);
    });
  }
  if (normal) topo = Math.max(topo, yNormal(normal.media));
  const yMax = yMaxProp ?? (() => {
    const folga = rotulos ? 1.25 : 1.12;
    const passo = marcas(0, topo * folga, 4);
    return passo[passo.length - 1] < topo * (folga - 0.04) ? topo * folga : passo[passo.length - 1];
  })();
  const Y = (v) => PT + (1 - Math.min(v, yMax) / yMax) * (H - PT - PB);
  const yTicks = marcas(0, yMax, 4).filter((v) => v > 0);

  // ---- marcas do eixo horizontal
  let passoX = 1;
  if (vis.length > 13) {
    const lista = categorias ? vis.length : (x1 - x0) / gap;
    passoX = [2, 5, 10, 20, 25, 50, 100, 200, 500].find((k) => lista / k <= 12) ?? 1000;
  }
  const comMarca = (i, j) => {
    if (passoX === 1) return true;
    if (categorias) return j % passoX === 0;
    return Math.abs(Math.round(dist.valores[i] / gap) % passoX) === 0;
  };
  const rotuloX = (i) => (rotulosX ? rotulosX[i] : numTex(dist.valores[i], 3));
  // marcas do eixo: nas categorias e com rotulosX, uma por barra; senão, a
  // grade de passo `gap` da janela inteira (também onde não há barra)
  const marcasEixo = [];
  if (categorias || rotulosX) {
    vis.forEach((i, j) => {
      if (comMarca(i, j)) marcasEixo.push({x: pos(i), m: rotuloX(i)});
    });
  } else {
    for (let v = x0; v <= x1 + 1e-9; v += gap) {
      if (passoX === 1 || Math.abs(Math.round(v / gap) % passoX) === 0) marcasEixo.push({x: v, m: numTex(v, 3)});
    }
  }

  // ---- números
  const mu = dist.media;
  const sigma = Math.sqrt(dist.variancia);
  const kSig = faixaSigma === true ? 1 : Number(faixaSigma) || 0;
  const pEv = evento ? probEvento(dist, evento) : null;
  const pEvOutra = evento && outra ? probEvento(outra, evento) : null;
  const evTex = eventoTex ?? eventoTexPadrao(evento, nome);
  let normalSem = null;
  let normalCom = null;
  if (normal && correcao && evento && !Array.isArray(evento) && typeof evento !== 'function') {
    const a = evento.de ?? -Infinity;
    const b = evento.ate ?? Infinity;
    const P = (lo, hi) => Phi((hi - normal.media) / normal.desvio) - Phi((lo - normal.media) / normal.desvio);
    normalSem = {valor: P(a, b), a, b};
    normalCom = {valor: P(a - gap / 2, b + gap / 2), a: a - gap / 2, b: b + gap / 2};
  }
  const intervaloTex = (a, b) =>
    a === -Infinity ? `P(Y \\le ${numTex(b, 2)})` : b === Infinity ? `P(Y \\ge ${numTex(a, 2)})` : `P(${numTex(a, 2)} \\le Y \\le ${numTex(b, 2)})`;

  // ---- acumulada
  const top2 = H + 14;
  const bot2 = H + H2 - PB;
  const Y2 = (v) => top2 + (1 - v) * (bot2 - top2);
  let antes = 0;
  dist.valores.forEach((v, i) => {
    if (v < x0 - 1e-9) antes += dist.probs[i];
  });
  const degraus = [];
  if (acumulada) {
    let F = antes;
    vis.forEach((i, j) => {
      const Fantes = F;
      F += dist.probs[i];
      const xa = X(pos(i));
      const xb = j + 1 < vis.length ? X(pos(vis[j + 1])) : W - PR;
      degraus.push({xa, xb, F, Fantes});
    });
  }
  const altura = acumulada ? H + H2 : H;

  const mudar = (nomeP, v) => setPar((velho) => ({...velho, [nomeP]: v}));
  const curvaNormal = () => {
    const pts = [];
    for (let k = 0; k <= 300; k += 1) {
      const v = d0 + ((d1 - d0) * k) / 300;
      const xv = categorias ? v : v;
      pts.push(`${k ? 'L' : 'M'} ${X(xv).toFixed(1)} ${Y(yNormal(xv)).toFixed(1)}`);
    }
    return pts.join(' ');
  };
  const muX = Math.min(Math.max(X(mu), PL + 56), W - PR - 56);

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${altura}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Gráfico de barras da distribuição de ${nome}${acumulada ? ', com a função acumulada embaixo' : ''}.`}
        >
          <defs>
            <clipPath id={`area${uid}`}>
              <rect x={PL} y={PT - 2} width={W - PL - PR} height={H - PT - PB + 2} />
            </clipPath>
          </defs>
          {/* faixa μ ± kσ */}
          {kSig > 0 && !categorias && (
            <rect
              x={Math.max(PL, X(mu - kSig * sigma))}
              y={PT}
              width={Math.max(0, Math.min(W - PR, X(mu + kSig * sigma)) - Math.max(PL, X(mu - kSig * sigma)))}
              height={H - PT - PB}
              fill="var(--ifm-color-emphasis-300)"
              opacity={0.45}
            />
          )}
          {/* malha e eixo vertical */}
          {yTicks.map((v) => (
            <g key={`y${v}`}>
              <line x1={PL} x2={W - PR} y1={Y(v)} y2={Y(v)} stroke={GRID} strokeWidth={0.8} />
              <SvgMath x={PL - 6} y={Y(v)} anchor="end" math={numTex(v, 4)} fontSize={11} space={44} />
            </g>
          ))}
          <line x1={PL} x2={PL} y1={PT} y2={H - PB} stroke={INK} />
          <line x1={PL} x2={W - PR} y1={Y(0)} y2={Y(0)} stroke={INK} />
          {/* barras */}
          {vis.map((i) => {
            const v = pos(i);
            const dentro = evento ? noEvento(evento, dist.valores[i]) : false;
            const pr = dist.probs[i];
            return (
              <rect
                key={`b${i}`}
                x={X(v) - barW / 2}
                y={Y(pr)}
                width={barW}
                height={Math.max(0, Y(0) - Y(pr))}
                fill={dentro ? tone(2) : tone(1)}
                opacity={evento && !dentro ? 0.38 : 0.85}
              />
            );
          })}
          {/* números em cima das barras */}
          {rotulos &&
            (Array.isArray(rotulos) || vis.length <= 16) &&
            vis.map((i) => {
              const pr = dist.probs[i];
              const m = Array.isArray(rotulos) ? rotulos[i] : numTex(pr, casas);
              if (m === undefined || m === null) return null;
              return <SvgMath key={`r${i}`} x={X(pos(i))} y={Math.max(PT - 6, Y(pr) - 11)} math={m} fontSize={Array.isArray(rotulos) ? 11 : 10} halo space={60} />;
            })}
          {/* segunda distribuição */}
          <g clipPath={`url(#area${uid})`}>
            {normal && <path d={curvaNormal()} fill="none" stroke={tone(3)} strokeWidth={2.4} />}
            {outra &&
              outra.valores.map((v, i) =>
                v >= x0 - 1e-9 && v <= x1 + 1e-9 && !categorias ? (
                  <g key={`o${i}`}>
                    <line x1={X(v) - barW / 2 - 3} x2={X(v) + barW / 2 + 3} y1={Y(outra.probs[i])} y2={Y(outra.probs[i])} stroke={tone(3)} strokeWidth={2.6} />
                    <circle cx={X(v)} cy={Y(outra.probs[i])} r={3} fill={tone(3)} />
                  </g>
                ) : null,
              )}
          </g>
          {/* esperança */}
          {(esperanca || kSig > 0) && !categorias && (
            <g>
              <line x1={X(mu)} x2={X(mu)} y1={PT - 4} y2={Y(0)} stroke={TEXTO} strokeWidth={1.5} strokeDasharray="5 4" />
              {esperanca && (
                <SvgMath x={muX} y={PT - 15} math={`\\mathbb{E}[${nome}] ${igualOuAprox(mu, 3)} ${numTex(mu, 3)}`} fontSize={12} halo space={140} />
              )}
            </g>
          )}
          {/* eixo horizontal */}
          {marcasEixo.map((t) => (
            <SvgMath key={`x${t.x}`} x={X(t.x)} y={H - PB + 13} math={t.m} fontSize={11} space={50} />
          ))}
          {/* acumulada */}
          {acumulada && (
            <g>
              {[0, 0.5, 1].map((v) => (
                <g key={`f${v}`}>
                  <line x1={PL} x2={W - PR} y1={Y2(v)} y2={Y2(v)} stroke={v === 0 ? INK : GRID} strokeWidth={v === 0 ? 1 : 0.8} />
                  <SvgMath x={PL - 6} y={Y2(v)} anchor="end" math={numTex(v)} fontSize={11} space={40} />
                </g>
              ))}
              <line x1={PL} x2={PL} y1={top2} y2={bot2} stroke={INK} />
              <SvgMath x={PL + 6} y={top2 + 2} anchor="start" math="F(x)" fontSize={12} tone={1} halo space={80} />
              {degraus.length > 0 && (
                <line x1={PL} x2={degraus[0].xa} y1={Y2(antes)} y2={Y2(antes)} stroke={tone(1)} strokeWidth={2.2} />
              )}
              {degraus.map((g, j) => (
                <g key={`g${j}`}>
                  <line x1={g.xa} x2={g.xb} y1={Y2(g.F)} y2={Y2(g.F)} stroke={tone(1)} strokeWidth={2.2} />
                  <line x1={g.xa} x2={g.xa} y1={Y2(g.Fantes)} y2={Y2(g.F)} stroke={tone(1)} strokeWidth={0.8} strokeDasharray="2 3" />
                  <circle cx={g.xa} cy={Y2(g.Fantes)} r={3} fill="var(--mv-paper)" stroke={tone(1)} strokeWidth={1.6} />
                  <circle cx={g.xa} cy={Y2(g.F)} r={3.2} fill={tone(1)} />
                </g>
              ))}
              {marcasEixo.map((t) => (
                <SvgMath key={`x2${t.x}`} x={X(t.x)} y={bot2 + 13} math={t.m} fontSize={11} space={50} />
              ))}
            </g>
          )}
        </svg>
        {legenda && (
          <p className={shared.legend} style={{textAlign: 'center', margin: '0.4rem 0 0'}}>
            <span style={{color: tone(1)}}>▮</span> <Formula math="p(x)" />
            {evento && (
              <>
                {' '}&nbsp; <span style={{color: tone(2)}}>▮</span> evento
              </>
            )}
            {(outra || normal) && (
              <>
                {' '}&nbsp; <span style={{color: tone(3)}}>{normal ? '━' : '▬'}</span> <Formula math={normal ? normal.tex : outraTex} />
              </>
            )}
            {kSig > 0 && !categorias && (
              <>
                {' '}&nbsp; <span style={{color: 'var(--ifm-color-emphasis-500)'}}>▮</span> faixa <Formula math={kSig === 1 ? '\\mu \\pm \\sigma' : `\\mu \\pm ${numTex(kSig)}\\sigma`} />
              </>
            )}
          </p>
        )}
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        {distTex && (
          <p className={shared.formula}>
            <Formula math={`${nome} \\sim ${distTex}`} />
          </p>
        )}
        {(esperanca || kSig > 0) && (
          <p className={shared.formula}>
            <Formula
              math={`\\mathbb{E}[${nome}] ${igualOuAprox(mu, 4)} ${numTex(mu, 4)},\\quad \\operatorname{Var}(${nome}) ${igualOuAprox(dist.variancia, 4)} ${numTex(dist.variancia, 4)},\\quad \\sigma ${igualOuAprox(sigma, 4)} ${numTex(sigma, 4)}`}
            />
          </p>
        )}
        {evento && (
          <p className={shared.formula} style={{color: tone(2)}}>
            <Formula math={`${evTex} ${igualOuAprox(pEv, 4)} ${numTex(pEv, 4, true)}`} />
          </p>
        )}
        {pEvOutra !== null && (
          <p className={shared.formula} style={{color: tone(3)}}>
            <Formula math={`\\text{com } ${outraTex}:\\ ${evTex} ${igualOuAprox(pEvOutra, 4)} ${numTex(pEvOutra, 4, true)}`} />
          </p>
        )}
        {normalSem && (
          <p className={shared.formula} style={{color: tone(3)}}>
            <Formula math={`\\text{normal, sem correção: } ${intervaloTex(normalSem.a, normalSem.b)} \\approx ${numTex(normalSem.valor, 4, true)}`} />
            <br />
            <Formula math={`\\text{com a correção de meio ponto: } ${intervaloTex(normalCom.a, normalCom.b)} \\approx ${numTex(normalCom.valor, 4, true)}`} />
          </p>
        )}
      </div>

      {deslizantes.length > 0 && (
        <div className={shared.controls}>
          {deslizantes.map((nm) => {
            const [mn, mx, ps] = faixas[nm] ?? FAIXAS_PADRAO[nm];
            const v = par[nm];
            return (
              <label key={nm} className={shared.control}>
                <span>
                  <Formula math={`${NOME_PARAM[nm]} = ${numTex(v, 3)}`} />
                  {familia === 'binomial' && lambdaInicial !== undefined && nm === 'n' && (
                    <>
                      {', '}
                      <Formula math={`p = \\tfrac{${numTex(par.lambda)}}{${v}} ${igualOuAprox(dist.p, 4)} ${numTex(dist.p, 4)}`} />
                    </>
                  )}
                </span>
                <input
                  type="range"
                  min={mn}
                  max={mx}
                  step={ps}
                  value={v}
                  onChange={(e) => mudar(nm, Number(e.target.value))}
                  aria-label={`parâmetro ${nm}`}
                />
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
