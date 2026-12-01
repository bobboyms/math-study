import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {texNum} from '../SerieGeoSomas/fmt';

// O teste da razão (lição 9.54): para cada k, o ponto (k, |a_{k+1}| / |a_k|),
// a divisão de um termo pelo anterior, em tamanho (tom 1). A linha tracejada
// do tom 2 marca o limite L dessas divisões; a linha cheia do tom 3 marca o 1,
// a fronteira do teste. O rótulo de L fica à esquerda, do lado da linha
// em que os pontos não estão; com L = 0 a linha é o próprio eixo, sem rótulo. Cinco séries, num botão cada; em xᵏ/k!, um deslizante
// troca o x. Pontos acima da janela viram seta na borda de cima.

const toneVar = (t) => `var(--mv-tone-${t})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const W = 460;
const H = 250;
const PL = 40;
const PR = 14;
const PT = 16;
const PB = 30;
const N = 20;
const YMAX = 2.5;

const SERIES = {
  metade: {
    botao: 'k/2ᵏ',
    termoTex: () => '\\frac{k}{2^k}',
    razao: (k) => (k + 1) / (2 * k),
    razaoTex: () => '\\frac{k + 1}{2k}',
    L: () => 0.5,
    LTex: () => '\\tfrac{1}{2}',
    veredito: 'L = 1/2 é menor que 1: a série converge.',
  },
  fatorial: {
    botao: 'xᵏ/k!',
    termoTex: (x) => (x < 0 || !Number.isInteger(x) ? `\\frac{(${texNum(x, 1)})^k}{k!}` : `\\frac{${texNum(x, 1)}^k}{k!}`),
    razao: (k, x) => Math.abs(x) / (k + 1),
    razaoTex: (x) => `\\frac{${texNum(Math.abs(x), 1)}}{k + 1}`,
    L: () => 0,
    LTex: () => '0',
    veredito: (x) => (x === 0
      ? 'Com x = 0, todo termo depois do primeiro é 0, e a divisão não está definida: o teste não se aplica. A série é 1 + 0 + 0 + …, que vale 1.'
      : 'L = 0 é menor que 1, qualquer que seja o x: a série converge. Com x grande, as primeiras divisões passam de 1, mas o teste só olha para onde elas vão.'),
  },
  dobro: {
    botao: '2ᵏ/k',
    termoTex: () => '\\frac{2^k}{k}',
    razao: (k) => (2 * k) / (k + 1),
    razaoTex: () => '\\frac{2k}{k + 1}',
    L: () => 2,
    LTex: () => '2',
    veredito: 'L = 2 é maior que 1: os termos crescem, e a série diverge.',
  },
  harmonica: {
    botao: '1/k',
    termoTex: () => '\\frac{1}{k}',
    razao: (k) => k / (k + 1),
    razaoTex: () => '\\frac{k}{k + 1}',
    L: () => 1,
    LTex: () => '1',
    veredito: 'L = 1: o teste não decide. Toda divisão é menor que 1, e mesmo assim esta série diverge (seção da série harmônica).',
  },
  quadrado: {
    botao: '1/k²',
    termoTex: () => '\\frac{1}{k^2}',
    razao: (k) => (k / (k + 1)) ** 2,
    razaoTex: () => '\\left(\\frac{k}{k + 1}\\right)^2',
    L: () => 1,
    LTex: () => '1',
    veredito: 'L = 1: o teste não decide. As divisões se parecem com as de 1/k, e esta série converge (seção das séries p).',
  },
};

export default function ConvergenciaRazao({serieInicial = 'metade', xInicial = 5, caption, explorer = 'teste-razao'}) {
  const [serie, setSerie] = useState(serieInicial);
  const [x, setX] = useState(xInicial);
  const s = SERIES[serie];
  const inicio = serie === 'fatorial' ? 0 : 1;

  const plotW = W - PL - PR;
  const plotH = H - PT - PB;
  const X = (k) => PL + ((k - inicio + 0.5) * plotW) / N;
  const Y = (v) => PT + (1 - Math.min(v, YMAX) / YMAX) * plotH;
  const Y0 = Y(0);
  const ks = Array.from({length: N}, (_, i) => i + inicio);
  const L = s.L(x);

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="Pontos com a divisão de cada termo pelo anterior, em tamanho, uma linha no 1 e uma linha tracejada no limite das divisões."
        >
          {[0.5, 1, 1.5, 2, 2.5].map((v) => (
            <g key={v}>
              <line x1={PL} y1={Y(v)} x2={W - PR} y2={Y(v)} stroke={GRID} strokeWidth={0.8} />
              <SvgMath x={PL - 6} y={Y(v)} math={texNum(v, 1)} fontSize={11} anchor="end" space={36} />
            </g>
          ))}
          <line x1={PL} y1={Y(1)} x2={W - PR} y2={Y(1)} stroke={toneVar(3)} strokeWidth={1.6} />
          <line x1={PL} y1={Y0} x2={W - PR} y2={Y0} stroke={INK} strokeWidth={1.1} />
          <line x1={PL} y1={PT} x2={PL} y2={Y0} stroke={INK} strokeWidth={1.1} />
          {L !== 1 && (
            <line x1={PL} y1={Y(L)} x2={W - PR} y2={Y(L)} stroke={toneVar(2)} strokeWidth={1.6} strokeDasharray="6 4" />
          )}
          {L !== 0 && <SvgMath
            x={PL + 6}
            y={Y(L) + (serie === 'metade' ? 13 : -12)}
            math={`L = ${s.LTex(x)}`}
            fontSize={12}
            anchor="start"
            tone={2}
            halo
            space={120}
          />}
          {!(serie === 'fatorial' && x === 0) && ks.map((k) => {
            const q = s.razao(k, x);
            return q > YMAX ? (
              <path key={k} d={`M ${X(k)} ${PT + 2} l -4 7 l 8 0 Z`} fill={toneVar(1)} />
            ) : (
              <circle key={k} cx={X(k)} cy={Y(q)} r={3.4} fill={toneVar(1)} />
            );
          })}
          {ks.filter((k) => k === inicio || k % 5 === 0).map((k) => (
            <SvgMath key={`x${k}`} x={X(k)} y={Y0 + 14} math={String(k)} fontSize={11} space={24} />
          ))}
          <SvgMath x={W - 4} y={H - 8} math="k" fontSize={13} anchor="end" space={20} />
        </svg>
        <p className={shared.legend} style={{textAlign: 'center', margin: '0.4rem 0 0'}}>
          <span style={{color: toneVar(1)}}>●</span> divisão <Formula math="\lvert a_{k+1} \rvert \div \lvert a_k \rvert" /> &nbsp;{' '}
          <span style={{color: toneVar(3)}}>━</span> o 1 &nbsp; <span style={{color: toneVar(2)}}>┅</span> limite <Formula math="L" />
        </p>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`a_k = ${s.termoTex(x)}, \\qquad \\frac{\\lvert a_{k+1} \\rvert}{\\lvert a_k \\rvert} = ${s.razaoTex(x)} \\;\\to\\; L = ${s.LTex(x)}`} />
        </p>
        <p>{typeof s.veredito === 'function' ? s.veredito(x) : s.veredito}</p>
      </div>
      {serie === 'fatorial' && (
        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              <strong><Formula math={`x = ${texNum(x, 1)}`} /></strong>
            </span>
            <input type="range" min={-10} max={10} step={0.5} value={x} onChange={(e) => setX(Number(e.target.value))} aria-label="Valor de x" />
          </label>
        </div>
      )}
      <div className={shared.buttons}>
        {Object.entries(SERIES).map(([k, v]) => (
          <button key={k} type="button" onClick={() => setSerie(k)} aria-pressed={serie === k}>
            {v.botao}
          </button>
        ))}
      </div>
    </div>
  );
}
