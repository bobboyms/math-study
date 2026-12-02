import React, {useId, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {densidade, probIntervalo, simpson, numTex, igualOuAprox, marcas, passoRedondo, pctTex} from '../probabilidade/distribuicoes';

// Curva de densidade e a área entre a e b (componente-base da Probabilidade,
// lições 12.11, 12.12 e 12.17).
//
// Família uniforme U(inicio, fim), exponencial pela TAXA λ, normal pela média
// e pela VARIÂNCIA (ou pelo desvio), ou uma função dada. A área entre a e b
// sai pintada (tom 1) e o valor de P(a ≤ X ≤ b) vai para o painel: pela
// fórmula fechada nas três famílias (a normal pela erf, com erro abaixo de
// 1e-15) e por Simpson com 4 000 faixas numa função dada. Opcionais:
// deslizantes em a, b e nos parâmetros, as faixas de 1, 2 e 3 desvios (chaves
// embaixo do eixo, com a porcentagem de cada uma), a padronização no painel
// e uma segunda curva tracejada por cima (tom 2).

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const TEXTO = 'var(--ifm-font-color-base)';
const W = 460;
const H0 = 250;
const PL = 52;
const PR = 14;
const PT = 16;
const PB = 30;
const LINHA_FAIXA = 17;

const NOMES = {a: 'a', b: 'b', media: '\\mu', desvio: '\\sigma', taxa: '\\lambda', inicio: '\\text{início}', fim: '\\text{fim}'};

export default function DensidadeArea({
  familia,
  inicio = 0,
  fim = 1,
  taxa = 1,
  media = 0,
  variancia,
  desvio,
  funcao,
  funcaoTex,
  parametros,
  a: aInicial = -Infinity,
  b: bInicial = Infinity,
  deslizantes = [],
  faixas = {},
  x: janela,
  yMax: yMaxProp,
  marcasX,
  faixasDesvio = false,
  padronizar = false,
  sobrepor,
  sobreporTex,
  nome = 'X',
  rotulo = 'p(x)',
  rotuloEm,
  casas = 4,
  explorer = 'densidade-area',
  caption,
}) {
  const uid = useId().replace(/:/g, '');
  const desvio0 = desvio ?? Math.sqrt(variancia ?? 1);
  const [v, setV] = useState({a: aInicial, b: bInicial, media, desvio: desvio0, taxa, inicio, fim});
  const [par, setPar] = useState(() => {
    const o = {};
    Object.entries(parametros ?? {}).forEach(([k, d]) => {
      o[k] = d.valor;
    });
    return o;
  });

  const dens = familia ? densidade({familia, inicio: v.inicio, fim: v.fim, taxa: v.taxa, media: v.media, desvio: v.desvio}) : null;
  const f = dens ? dens.f : (x) => funcao(x, par);
  const saltos = dens ? dens.saltos : [];

  // janela: a das props, ou a da família com os parâmetros INICIAIS (fixa
  // enquanto o aluno mexe nos deslizantes, para a mudança aparecer)
  const ini = familia ? densidade({familia, inicio, fim, taxa, media, desvio: desvio0}) : null;
  const [d0, d1] = janela ?? (() => {
    if (familia === 'uniforme') {
      const L = fim - inicio;
      return [inicio - 0.3 * L, fim + 0.3 * L];
    }
    if (familia === 'exponencial') return [-0.4 / taxa, 5 / taxa];
    if (familia === 'normal') return [media - 4 * desvio0, media + 4 * desvio0];
    return [-4, 4];
  })();
  const amostras = [];
  for (let k = 0; k <= 500; k += 1) amostras.push(d0 + ((d1 - d0) * k) / 500);
  saltos.forEach((s) => {
    if (s > d0 && s < d1) amostras.push(s - 1e-9 * (d1 - d0), s + 1e-9 * (d1 - d0));
  });
  amostras.sort((p, q) => p - q);

  let topo = 0;
  if (yMaxProp === undefined) {
    const fIni = ini ? ini.f : f;
    amostras.forEach((x) => {
      const y = fIni(x);
      if (Number.isFinite(y)) topo = Math.max(topo, y);
    });
  }
  const yMax = yMaxProp ?? topo * 1.15;
  const nFaixas = faixasDesvio === true ? [1, 2, 3] : Array.isArray(faixasDesvio) ? faixasDesvio : [];
  const H = H0 + (nFaixas.length ? nFaixas.length * LINHA_FAIXA + 8 : 0);
  const eixoY = H0 - PB;
  const X = (x) => PL + ((x - d0) / (d1 - d0)) * (W - PL - PR);
  const Y = (y) => PT + (1 - Math.min(y, yMax * 1.02) / yMax) * (eixoY - PT);
  const yTicks = marcas(0, yMax, 4).filter((t) => t > 0 && t <= yMax);

  // curva, quebrada nos saltos
  const perto = (x, y) => saltos.some((s) => (x - s) * (y - s) < 0);
  const caminho = (g) => {
    const out = [];
    let ant = null;
    amostras.forEach((x) => {
      const y = g(x);
      if (!Number.isFinite(y)) {
        ant = null;
        return;
      }
      const cmd = ant === null || perto(ant, x) ? 'M' : 'L';
      out.push(`${cmd} ${X(x).toFixed(1)} ${Y(y).toFixed(1)}`);
      ant = x;
    });
    return out.join(' ');
  };

  // área entre a e b
  const aa = Math.max(v.a, d0);
  const bb = Math.min(v.b, d1);
  let areaPath = '';
  if (bb > aa) {
    const pts = [aa, ...amostras.filter((x) => x > aa && x < bb), bb];
    areaPath = `M ${X(aa).toFixed(1)} ${Y(0).toFixed(1)} ${pts.map((x) => `L ${X(x).toFixed(1)} ${Y(f(Math.min(Math.max(x, aa + 1e-12), bb - 1e-12))).toFixed(1)}`).join(' ')} L ${X(bb).toFixed(1)} ${Y(0).toFixed(1)} Z`;
  }
  const prob = dens ? probIntervalo(dens, v.a, v.b) : simpson(f, aa, bb, 4000);

  // marcas do eixo horizontal (as que caem perto de a ou de b saem)
  const ticks = (marcasX ?? marcas(d0, d1, 6)).filter(
    (t) => [v.a, v.b].every((e) => !Number.isFinite(e) || Math.abs(X(t) - X(e)) > 26),
  );

  // faixas de desvios
  const mu = dens ? dens.media : null;
  const sd = dens ? dens.desvio : null;

  // textos do painel
  const fmt = (x) => numTex(x, 3);
  let probTex;
  if (v.a === -Infinity && v.b === Infinity) probTex = `P(-\\infty \\lt ${nome} \\lt +\\infty)`;
  else if (v.a === -Infinity) probTex = `P(${nome} \\le ${fmt(v.b)})`;
  else if (v.b === Infinity) probTex = `P(${nome} \\ge ${fmt(v.a)})`;
  else probTex = `P(${fmt(v.a)} \\le ${nome} \\le ${fmt(v.b)})`;
  let zTex = null;
  if (padronizar && familia === 'normal') {
    const za = (v.a - v.media) / v.desvio;
    const zb = (v.b - v.media) / v.desvio;
    const z = (q) => numTex(q, 2);
    if (v.a === -Infinity) zTex = `P(Z \\le ${z(zb)}) = \\Phi(${z(zb)})`;
    else if (v.b === Infinity) zTex = `P(Z \\ge ${z(za)}) = 1 - \\Phi(${z(za)})`;
    else zTex = `P(${z(za)} \\le Z \\le ${z(zb)}) = \\Phi(${z(zb)}) - \\Phi(${z(za)})`;
  }
  const distTex = dens ? `${nome} \\sim ${dens.tex}` : funcaoTex ? `p(x) = ${funcaoTex}` : null;

  const outra = sobrepor
    ? typeof sobrepor === 'function'
      ? (x) => sobrepor(x, par)
      : densidade(sobrepor).f
    : null;
  const outraTex = sobrepor ? sobreporTex ?? (typeof sobrepor === 'function' ? null : densidade(sobrepor).tex) : null;

  const rot = rotuloEm ?? (familia === 'exponencial' ? [1.2 / taxa, yMax * 0.7] : [d0 + 0.03 * (d1 - d0), yMax * 0.93]);

  const faixaPadrao = (nm) => {
    const span = d1 - d0;
    if (nm === 'a' || nm === 'b') return [d0, d1, passoRedondo(span, 100)];
    if (nm === 'media') return [d0, d1, passoRedondo(span, 100)];
    // mínimo múltiplo do passo, para o deslizante passar pelos valores redondos
    if (nm === 'desvio') {
      const ps = passoRedondo(desvio0, 20);
      return [Math.ceil(desvio0 / 4 / ps) * ps, desvio0 * 2.5, ps];
    }
    if (nm === 'taxa') {
      const ps = passoRedondo(taxa, 20);
      return [Math.ceil(taxa / 4 / ps) * ps, taxa * 3, ps];
    }
    return [d0, d1, passoRedondo(span, 100)];
  };
  const mudar = (nm, valor) =>
    setV((velho) => {
      const novo = {...velho, [nm]: valor};
      if (nm === 'a' && novo.a > novo.b) novo.b = novo.a;
      if (nm === 'b' && novo.b < novo.a) novo.a = novo.b;
      if (nm === 'inicio' && novo.inicio >= novo.fim) novo.inicio = novo.fim - faixaPadrao('inicio')[2];
      if (nm === 'fim' && novo.fim <= novo.inicio) novo.fim = novo.inicio + faixaPadrao('fim')[2];
      return novo;
    });

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Curva de densidade de ${nome} com a área entre a e b pintada.`}
        >
          <defs>
            <clipPath id={`c${uid}`}>
              <rect x={PL} y={PT - 2} width={W - PL - PR} height={eixoY - PT + 2} />
            </clipPath>
          </defs>
          {yTicks.map((t) => (
            <g key={`y${t}`}>
              <line x1={PL} x2={W - PR} y1={Y(t)} y2={Y(t)} stroke={GRID} strokeWidth={0.8} />
              <SvgMath x={PL - 6} y={Y(t)} anchor="end" math={numTex(t, 6)} fontSize={11} space={50} />
            </g>
          ))}
          <g clipPath={`url(#c${uid})`}>
            {areaPath && <path d={areaPath} fill={tone(1)} opacity={0.32} />}
            {saltos.map((s) =>
              s > d0 && s < d1 ? (
                <line key={`s${s}`} x1={X(s)} x2={X(s)} y1={Y(0)} y2={Y(Math.max(f(s - 1e-9), f(s + 1e-9)))} stroke={TEXTO} strokeWidth={1} strokeDasharray="3 3" />
              ) : null,
            )}
            {nFaixas.map((k) =>
              [-1, 1].map((sg) => {
                const xk = mu + sg * k * sd;
                return xk > d0 && xk < d1 ? (
                  <line key={`fd${k}${sg}`} x1={X(xk)} x2={X(xk)} y1={Y(0)} y2={Y(f(xk))} stroke={INK} strokeWidth={1} strokeDasharray="2 3" />
                ) : null;
              }),
            )}
            {outra && <path d={caminho(outra)} fill="none" stroke={tone(2)} strokeWidth={2.2} strokeDasharray="7 4" />}
            <path d={caminho(f)} fill="none" stroke={TEXTO} strokeWidth={2.2} />
            {[v.a, v.b].map((e, j) =>
              Number.isFinite(e) && e >= d0 && e <= d1 ? (
                <line key={`ab${j}`} x1={X(e)} x2={X(e)} y1={Y(0)} y2={Y(f(bb > aa ? Math.min(Math.max(e, aa + 1e-9), bb - 1e-9) : e))} stroke={tone(1)} strokeWidth={1.8} />
              ) : null,
            )}
          </g>
          <line x1={PL} x2={PL} y1={PT} y2={eixoY} stroke={INK} />
          <line x1={PL} x2={W - PR} y1={eixoY} y2={eixoY} stroke={INK} />
          {ticks.map((t) => (
            <g key={`x${t}`}>
              <line x1={X(t)} x2={X(t)} y1={eixoY} y2={eixoY + 3} stroke={INK} />
              <SvgMath x={X(t)} y={eixoY + 13} math={numTex(t, 3)} fontSize={11} space={50} />
            </g>
          ))}
          {[v.a, v.b].map((e, j) =>
            Number.isFinite(e) && e >= d0 && e <= d1 ? (
              <SvgMath key={`ra${j}`} x={X(e)} y={eixoY + 13} math={numTex(e, 3)} fontSize={11} tone={1} halo space={56} />
            ) : null,
          )}
          <SvgMath x={X(rot[0])} y={Y(rot[1])} anchor="start" math={rotulo} fontSize={13} halo space={180} />
          {outra && outraTex && (
            <SvgMath x={X(rot[0])} y={Y(rot[1]) + 20} anchor="start" math={outraTex} fontSize={12} tone={2} halo space={200} />
          )}
          {nFaixas.map((k, j) => {
            const y = eixoY + 30 + j * LINHA_FAIXA;
            const xa = Math.max(PL, X(mu - k * sd));
            const xb = Math.min(W - PR, X(mu + k * sd));
            const pk = probIntervalo(dens, mu - k * sd, mu + k * sd);
            return (
              <g key={`b${k}`}>
                <line x1={xa} x2={xb} y1={y} y2={y} stroke={INK} strokeWidth={1.2} />
                <line x1={xa} x2={xa} y1={y - 4} y2={y + 4} stroke={INK} strokeWidth={1.2} />
                <line x1={xb} x2={xb} y1={y - 4} y2={y + 4} stroke={INK} strokeWidth={1.2} />
                <SvgMath x={X(mu)} y={y} math={pctTex(pk)} fontSize={11} halo space={70} />
                <SvgMath x={Math.max(PL - 2, xa - 4)} y={y} anchor="end" math={`\\pm ${k === 1 ? '' : k}\\sigma`} fontSize={11} space={44} />
              </g>
            );
          })}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        {distTex && (
          <p className={shared.formula}>
            <Formula math={distTex} />
            {familia === 'normal' && <Formula math={`\\qquad \\mu = ${numTex(v.media, 3)},\\ \\sigma = ${numTex(v.desvio, 3)}`} />}
          </p>
        )}
        <p className={shared.formula} style={{color: tone(1)}}>
          <Formula math={`${probTex} ${zTex ? `= ${zTex}` : ''} ${igualOuAprox(prob, casas)} ${numTex(prob, casas, true)}`} />
        </p>
      </div>

      {(deslizantes.length > 0 || parametros) && (
        <div className={shared.controls}>
          {deslizantes.map((nm) => {
            const [mn, mx, ps] = faixas[nm] ?? faixaPadrao(nm);
            return (
              <label key={nm} className={shared.control}>
                <span>
                  <Formula math={`${NOMES[nm]} = ${numTex(v[nm], 3)}`} />
                </span>
                <input type="range" min={mn} max={mx} step={ps} value={v[nm]} onChange={(e) => mudar(nm, Number(e.target.value))} aria-label={`valor de ${nm}`} />
              </label>
            );
          })}
          {Object.entries(parametros ?? {}).map(([k, d]) => (
            <label key={k} className={shared.control}>
              <span>
                <Formula math={`${d.tex ?? k} = ${numTex(par[k], 3)}`} />
              </span>
              <input
                type="range"
                min={d.min}
                max={d.max}
                step={d.passo ?? 1}
                value={par[k]}
                onChange={(e) => setPar((velho) => ({...velho, [k]: Number(e.target.value)}))}
                aria-label={`parâmetro ${k}`}
              />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
