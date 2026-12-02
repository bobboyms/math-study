import React, {useId, useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation from '../mathviz/useAnimation';
import {criarSorteio, misturarSemente} from '../probabilidade/sorteio';
import {numTex, igualOuAprox, marcas, simpson, noEvento} from '../probabilidade/distribuicoes';

// Média acumulada (ou frequência) de sorteios repetidos, em função de n
// (componente-base da Probabilidade, 12.2 e 12.16).
//
// Cada trajetória é uma sequência de sorteios com a sua semente (tons 1, 2 e
// 3; da quarta em diante, cinza). A linha tracejada é a esperança μ, e a faixa
// cinza opcional é μ ± kσ/√n, que se estreita. A figura estática (build,
// captura, menos movimento) já mostra `inicial` sorteios; com movimento, as
// trajetórias crescem até lá quando a figura entra na tela. Botões: +1, +10,
// +100 sorteios, recomeçar (volta a zero, mesmos sorteios) e sortear de novo
// (troca a semente). Os números do painel vêm da simulação: o texto da lição
// só cita os que o painel mostra.

const tone = (k) => (k ? `var(--mv-tone-${k})` : 'var(--ifm-color-emphasis-500)');
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const TEXTO = 'var(--ifm-font-color-base)';
const W = 460;
const H = 260;
const PL = 46;
const PR = 16;
const PT = 16;
const PB = 34;

const ESCALA_LINEAR = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];

function fonteInfo({fonte, p, taxa, media, desvio, g, evento}) {
  let sorteia;
  let mu;
  let variancia;
  let faixaY;
  let discreta = null;
  if (fonte === 'dado') discreta = {valores: [1, 2, 3, 4, 5, 6], probs: Array(6).fill(1 / 6)};
  else if (fonte === 'moeda') discreta = {valores: [0, 1], probs: [0.5, 0.5]};
  else if (fonte === 'bernoulli') discreta = {valores: [0, 1], probs: [1 - p, p]};
  else if (fonte && typeof fonte === 'object') discreta = fonte;

  if (discreta && evento) {
    const pe = discreta.valores.reduce((s, v, i) => s + (noEvento(evento, v) ? discreta.probs[i] : 0), 0);
    sorteia = (s) => (noEvento(evento, s.escolha(discreta.valores, discreta.probs)) ? 1 : 0);
    return {sorteia, mu: pe, variancia: pe * (1 - pe), faixaY: [0, 1], frequencia: true};
  }
  if (discreta) {
    const {valores, probs} = discreta;
    mu = valores.reduce((s, v, i) => s + v * probs[i], 0);
    variancia = valores.reduce((s, v, i) => s + (v - mu) ** 2 * probs[i], 0);
    sorteia = fonte === 'dado' ? (s) => s.inteiro(1, 6) : (s) => s.escolha(valores, probs);
    faixaY = [Math.min(...valores), Math.max(...valores)];
    return {sorteia, mu, variancia, faixaY, frequencia: fonte === 'moeda' || fonte === 'bernoulli'};
  }
  if (fonte === 'uniforme') {
    if (g) {
      mu = simpson(g, 0, 1, 4000);
      variancia = simpson((u) => (g(u) - mu) ** 2, 0, 1, 4000);
      const sd = Math.sqrt(variancia);
      return {sorteia: (s) => g(s.uniforme()), mu, variancia, faixaY: [mu - 3 * sd, mu + 3 * sd]};
    }
    return {sorteia: (s) => s.uniforme(), mu: 0.5, variancia: 1 / 12, faixaY: [0, 1]};
  }
  if (fonte === 'exponencial') {
    return {sorteia: (s) => s.exponencial(taxa), mu: 1 / taxa, variancia: 1 / (taxa * taxa), faixaY: [0, 3 / taxa]};
  }
  // normal
  return {sorteia: (s) => s.normal(media, desvio), mu: media, variancia: desvio * desvio, faixaY: [media - 3 * desvio, media + 3 * desvio]};
}

export default function SimulacaoMedia({
  fonte = 'dado',
  p = 0.5,
  taxa = 1,
  media = 0,
  desvio = 1,
  g,
  evento,
  mu: muProp,
  sigma: sigmaProp,
  trajetorias = 1,
  seed = 1,
  inicial = 100,
  nMax = 10000,
  faixa = 0,
  escala = 'linear',
  y: yProp,
  rotuloY,
  rotuloMu,
  animar = true,
  explorer = 'simulacao-media',
  caption,
}) {
  const uid = useId().replace(/:/g, '');
  const [semente, setSemente] = useState(seed);
  const [n, setN] = useState(inicial);
  const [mexeu, setMexeu] = useState(false);
  const anim = useAnimation({duration: 2.6, autoplay: animar});

  const info = fonteInfo({fonte, p, taxa, media, desvio, g, evento});
  const mu = muProp ?? info.mu;
  const sigma = sigmaProp ?? Math.sqrt(info.variancia);
  const frequencia = info.frequencia;

  // médias acumuladas de cada trajetória, até nMax (sorteadas uma vez por
  // semente; os botões só mostram mais delas)
  const medias = useMemo(() => {
    const lista = [];
    for (let j = 0; j < trajetorias; j += 1) {
      const s = criarSorteio(misturarSemente(semente, j));
      const m = new Float64Array(nMax + 1);
      let soma = 0;
      for (let i = 1; i <= nMax; i += 1) {
        soma += info.sorteia(s);
        m[i] = soma / i;
      }
      lista.push(m);
    }
    return lista;
    // a fonte não muda depois de montada
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [semente, trajetorias, nMax]);

  const nMostrado = animar && !mexeu ? Math.max(1, Math.round(inicial ** (anim.t / anim.total))) : n;

  // eixo de n
  const log = escala === 'log';
  const xFim = log
    ? 10 ** Math.max(1, Math.ceil(Math.log10(Math.max(nMostrado, inicial, 10)) - 1e-9))
    : ESCALA_LINEAR.find((v) => v >= Math.max(nMostrado, inicial)) ?? nMax;
  const X = log
    ? (i) => PL + (Math.log10(i) / Math.log10(xFim)) * (W - PL - PR)
    : (i) => PL + (i / xFim) * (W - PL - PR);
  const [y0, y1] = yProp ?? info.faixaY;
  const Y = (v) => PT + ((y1 - v) / (y1 - y0)) * (H - PT - PB);
  const xTicks = log
    ? Array.from({length: Math.round(Math.log10(xFim)) + 1}, (_, k) => 10 ** k)
    : marcas(0, xFim, 5);
  const yTicks = marcas(y0, y1, 5);

  const trajeto = (m) => {
    const out = [];
    let ultimo = -1;
    for (let i = 1; i <= nMostrado; i += 1) {
      const xp = X(i);
      if (Math.floor(xp * 2) === ultimo && i !== nMostrado) continue;
      ultimo = Math.floor(xp * 2);
      out.push(`${out.length ? 'L' : 'M'} ${xp.toFixed(1)} ${Y(m[i]).toFixed(1)}`);
    }
    return out.join(' ');
  };

  // faixa μ ± kσ/√n
  let faixaPath = '';
  if (faixa > 0) {
    const ns = [];
    const inicio = 1;
    for (let k = 0; k <= 200; k += 1) {
      const i = log ? 10 ** ((Math.log10(xFim) * k) / 200) : inicio + ((xFim - inicio) * k) / 200;
      ns.push(Math.max(1, i));
    }
    const cima = ns.map((i) => `${X(i).toFixed(1)} ${Y(Math.min(y1 + (y1 - y0), mu + (faixa * sigma) / Math.sqrt(i))).toFixed(1)}`);
    const baixo = ns.map((i) => `${X(i).toFixed(1)} ${Y(Math.max(y0 - (y1 - y0), mu - (faixa * sigma) / Math.sqrt(i))).toFixed(1)}`).reverse();
    faixaPath = `M ${cima.join(' L ')} L ${baixo.join(' L ')} Z`;
  }

  const somar = (k) => {
    setMexeu(true);
    anim.stop();
    setN(Math.min(nMax, (mexeu ? n : nMostrado) + k));
  };
  const nomeY = rotuloY ?? (frequencia ? '\\text{frequência}' : '\\overline{X}_n');
  const muTex = rotuloMu ?? `\\mu = ${numTex(mu, 4)}`;
  const kTex = faixa === 1 ? '' : numTex(faixa);

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={anim.ref} style={{margin: 0}}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}} role="img" aria-label={`Média acumulada de ${nMostrado} sorteios, em função do número de sorteios.`}>
          <defs>
            <clipPath id={`c${uid}`}>
              <rect x={PL} y={PT} width={W - PL - PR} height={H - PT - PB} />
            </clipPath>
          </defs>
          {yTicks.map((v) => (
            <g key={`y${v}`}>
              <line x1={PL} x2={W - PR} y1={Y(v)} y2={Y(v)} stroke={GRID} strokeWidth={0.8} />
              <SvgMath x={PL - 6} y={Y(v)} anchor="end" math={numTex(v, 3)} fontSize={11} space={42} />
            </g>
          ))}
          <g clipPath={`url(#c${uid})`}>
            {faixaPath && <path d={faixaPath} fill="var(--ifm-color-emphasis-300)" opacity={0.5} />}
            <line x1={PL} x2={W - PR} y1={Y(mu)} y2={Y(mu)} stroke={TEXTO} strokeWidth={1.4} strokeDasharray="6 4" />
            {nMostrado > 0 &&
              medias.map((m, j) => (
                <g key={`t${j}`}>
                  <path d={trajeto(m)} fill="none" stroke={tone(j < 3 ? j + 1 : 0)} strokeWidth={j < 3 ? 1.8 : 1.2} opacity={j < 3 ? 1 : 0.8} strokeLinejoin="round" />
                  <circle cx={X(nMostrado)} cy={Y(m[nMostrado])} r={3.2} fill={tone(j < 3 ? j + 1 : 0)} />
                </g>
              ))}
          </g>
          <line x1={PL} x2={PL} y1={PT} y2={H - PB} stroke={INK} />
          <line x1={PL} x2={W - PR} y1={H - PB} y2={H - PB} stroke={INK} />
          {xTicks.map((v) => (
            <g key={`x${v}`}>
              <line x1={X(Math.max(v, log ? 1 : 0))} x2={X(Math.max(v, log ? 1 : 0))} y1={H - PB} y2={H - PB + 3} stroke={INK} />
              <SvgMath x={X(Math.max(v, log ? 1 : 0)) + (v === xTicks[xTicks.length - 1] ? 4 : 0)} y={H - PB + 14} anchor={v === xTicks[xTicks.length - 1] ? 'end' : 'middle'} math={numTex(v)} fontSize={11} space={50} />
            </g>
          ))}
          <SvgMath x={W - PR} y={H - 6} anchor="end" math={log ? 'n \\ (\\text{escala log})' : 'n'} fontSize={12} space={140} />
          <SvgMath x={PL + 6} y={PT + 9} anchor="start" math={nomeY} fontSize={12} halo space={120} />
          <SvgMath x={W - PR - 4} y={Y(mu) - 11} anchor="end" math={muTex} fontSize={12} halo space={140} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p>
          {nMostrado === 0 ? 'Nenhum sorteio ainda.' : <>Depois de <strong>{numTex(nMostrado).replace(/\\,/g, ' ')}</strong> sorteio{nMostrado > 1 ? 's' : ''}{trajetorias > 1 ? ' em cada trajetória' : ''}:</>}
        </p>
        {nMostrado > 0 && (
          <p className={shared.formula}>
            {medias.slice(0, 3).map((m, j) => (
              <span key={j} style={{color: tone(j + 1), marginRight: '1.2em', whiteSpace: 'nowrap'}}>
                <Formula math={`${frequencia ? '\\text{freq.}' : `\\overline{X}_{${nMostrado}}`} = ${numTex(m[nMostrado], 4, true)}`} />
              </span>
            ))}
            {trajetorias > 3 && <span>(e mais {trajetorias - 3} em cinza)</span>}
          </p>
        )}
        {faixa > 0 && nMostrado > 0 && (
          <p className={shared.formula}>
            <Formula
              math={`\\mu \\pm \\frac{${kTex}\\sigma}{\\sqrt{n}} = ${numTex(mu, 4)} \\pm ${numTex((faixa * sigma) / Math.sqrt(nMostrado), 4)}`}
            />
          </p>
        )}
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => somar(1)}>+1 sorteio</button>
        <button type="button" onClick={() => somar(10)}>+10</button>
        <button type="button" onClick={() => somar(100)}>+100</button>
        <button
          type="button"
          onClick={() => {
            setMexeu(true);
            anim.stop();
            setN(0);
          }}
        >
          Recomeçar
        </button>
        <button
          type="button"
          onClick={() => {
            setMexeu(true);
            anim.stop();
            setSemente((s) => s + 1);
            setN(inicial);
          }}
        >
          Sortear de novo
        </button>
      </div>
    </div>
  );
}
