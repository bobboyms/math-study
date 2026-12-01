import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation from '../mathviz/useAnimation';
import {texNum} from '../SerieGeoSomas/fmt';

// O critério de comparação para séries de termos não negativos (lição 9.54).
//
// Em cima, os termos: a série conhecida (tom 2, barra larga e clara) e a
// série que se quer decidir (tom 1, barra estreita e cheia), lado a lado em
// cada k. Embaixo, as somas parciais das duas, que aparecem uma a uma. Três
// casos, num botão cada:
// - "Abaixo de uma que converge": as somas de baixo crescem e nunca passam do
//   teto (a soma da conhecida, linha tracejada): convergem.
// - "Acima de uma que diverge": as somas de cima ficam acima de somas que
//   crescem sem limite: divergem.
// - "Abaixo de uma que diverge": não se conclui nada; neste exemplo a série
//   de baixo converge.

const toneVar = (t) => `var(--mv-tone-${t})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const W = 460;
const PL = 44;
const PR = 14;
const N = 20;
// faixas verticais: termos e somas parciais
const T0 = 22;
const T1 = 128;
const S0 = 168;
const S1 = 330;
const H = 362;

const CASOS = {
  abaixo: {
    botao: 'Abaixo de uma que converge',
    conhecida: (k) => 1 / 2 ** k,
    nova: (k) => 1 / (k * 2 ** k),
    conhecidaTex: '\\frac{1}{2^k}',
    novaTex: '\\frac{1}{k\\,2^k}',
    teto: 1,
    tetoTex: '\\sum \\tfrac{1}{2^k} = 1',
    ySomas: 1.25,
    frase: 'Cada termo azul é no máximo o termo laranja do mesmo k. Então cada soma parcial azul fica abaixo da laranja, que nunca passa de 1. As somas azuis crescem e têm teto: convergem.',
  },
  acima: {
    botao: 'Acima de uma que diverge',
    conhecida: (k) => 1 / k,
    nova: (k) => 1 / Math.sqrt(k),
    conhecidaTex: '\\frac{1}{k}',
    novaTex: '\\frac{1}{\\sqrt{k}}',
    teto: null,
    ySomas: 8,
    frase: 'Cada termo azul é pelo menos o termo laranja do mesmo k. As somas laranja (a harmônica) crescem sem limite, e as azuis ficam sempre acima delas: divergem.',
  },
  inutil: {
    botao: 'Abaixo de uma que diverge',
    conhecida: (k) => 1 / k,
    nova: (k) => 1 / (k * k),
    conhecidaTex: '\\frac{1}{k}',
    novaTex: '\\frac{1}{k^2}',
    teto: null,
    ySomas: 4,
    frase: 'Ficar abaixo de uma série que diverge não diz nada: o teto foge para cima. Neste exemplo, as somas azuis convergem (para cerca de 1,645), mas outra série abaixo da harmônica, como a de 1/(2k), diverge.',
  },
};

function niceStep(span) {
  const raw = span / 4;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p;
}

export default function ConvergenciaComparacao({casoInicial = 'abaixo', caption, explorer = 'comparacao-series'}) {
  const [caso, setCaso] = useState(casoInicial);
  const {ref, t, play} = useAnimation({duration: 3});
  const c = CASOS[caso];
  const shown = Math.min(N, Math.ceil((t / 3) * N));

  const plotW = W - PL - PR;
  const X = (k) => PL + ((k - 0.5) * plotW) / N;
  const YT = (v) => T0 + (1 - v / 1.05) * (T1 - T0);
  const YS = (v) => S0 + (1 - Math.min(v, c.ySomas) / c.ySomas) * (S1 - S0);
  const slot = plotW / N;

  const ks = Array.from({length: N}, (_, i) => i + 1);
  const somaC = [];
  const somaN = [];
  ks.reduce(([a, b], k) => {
    const na = a + c.conhecida(k);
    const nb = b + c.nova(k);
    somaC.push(na);
    somaN.push(nb);
    return [na, nb];
  }, [0, 0]);
  const passo = niceStep(c.ySomas);
  const ticksS = [];
  for (let v = passo; v <= c.ySomas + 1e-9; v += passo) ticksS.push(Number(v.toFixed(6)));

  const trocar = (k) => {
    setCaso(k);
    play();
  };

  const ponto = (s, k, tone, key) =>
    s > c.ySomas ? (
      <path key={key} d={`M ${X(k)} ${S0 + 2} l -4 7 l 8 0 Z`} fill={toneVar(tone)} />
    ) : (
      <circle key={key} cx={X(k)} cy={YS(s)} r={3.2} fill={toneVar(tone)} />
    );

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="Em cima, os termos de duas séries lado a lado; embaixo, as somas parciais das duas."
        >
          <SvgMath x={PL} y={T0 - 12} math="\text{termos}" fontSize={12} anchor="start" space={120} />
          <SvgMath x={PL} y={S0 - 14} math="\text{somas parciais}" fontSize={12} anchor="start" space={160} />
          {[0.5, 1].map((v) => (
            <g key={`gt${v}`}>
              <line x1={PL} y1={YT(v)} x2={W - PR} y2={YT(v)} stroke={GRID} strokeWidth={0.8} />
              <SvgMath x={PL - 6} y={YT(v)} math={texNum(v, 2)} fontSize={11} anchor="end" space={40} />
            </g>
          ))}
          {ticksS.map((v) => (
            <g key={`gs${v}`}>
              <line x1={PL} y1={YS(v)} x2={W - PR} y2={YS(v)} stroke={GRID} strokeWidth={0.8} />
              <SvgMath x={PL - 6} y={YS(v)} math={texNum(v, 2)} fontSize={11} anchor="end" space={40} />
            </g>
          ))}
          {[[T0, T1], [S0, S1]].map(([a, b]) => (
            <g key={`ax${a}`}>
              <line x1={PL} y1={b} x2={W - PR} y2={b} stroke={INK} strokeWidth={1.1} />
              <line x1={PL} y1={a} x2={PL} y2={b} stroke={INK} strokeWidth={1.1} />
            </g>
          ))}
          {ks.map((k) => {
            const bc = c.conhecida(k);
            const bn = c.nova(k);
            return (
              <g key={`b${k}`}>
                <rect x={X(k) - slot * 0.4} y={YT(bc)} width={slot * 0.8} height={T1 - YT(bc)} fill={toneVar(2)} fillOpacity={0.28} stroke={toneVar(2)} strokeWidth={0.9} />
                <rect x={X(k) - slot * 0.17} y={YT(bn)} width={slot * 0.34} height={T1 - YT(bn)} fill={toneVar(1)} fillOpacity={0.85} />
              </g>
            );
          })}
          {c.teto !== null && (
            <g>
              <line x1={PL} y1={YS(c.teto)} x2={W - PR} y2={YS(c.teto)} stroke={toneVar(2)} strokeWidth={1.4} strokeDasharray="6 4" />
              <SvgMath x={W - PR - 2} y={YS(c.teto) - 14} math={c.tetoTex} fontSize={12} anchor="end" tone={2} halo space={200} />
            </g>
          )}
          {ks.slice(0, shown).map((k, i) => ponto(somaC[i], k, 2, `pc${k}`))}
          {ks.slice(0, shown).map((k, i) => ponto(somaN[i], k, 1, `pn${k}`))}
          {ks.filter((k) => k === 1 || k % 5 === 0).map((k) => (
            <SvgMath key={`x${k}`} x={X(k)} y={S1 + 14} math={String(k)} fontSize={11} space={24} />
          ))}
          <SvgMath x={W - 4} y={H - 8} math="n" fontSize={13} anchor="end" space={20} />
        </svg>
        <p className={shared.legend} style={{textAlign: 'center', margin: '0.4rem 0 0'}}>
          <span style={{color: toneVar(2)}}>▮</span> conhecida <Formula math={`\\sum ${c.conhecidaTex}`} /> &nbsp;{' '}
          <span style={{color: toneVar(1)}}>▮</span> a decidir <Formula math={`\\sum ${c.novaTex}`} />
        </p>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`\\sum_{k=1}^{${N}} ${c.novaTex} \\approx ${texNum(somaN[N - 1], 4)} \\qquad \\sum_{k=1}^{${N}} ${c.conhecidaTex} \\approx ${texNum(somaC[N - 1], 4)}`} />
        </p>
        <p>{c.frase}</p>
      </div>
      <div className={shared.buttons}>
        {Object.entries(CASOS).map(([k, v]) => (
          <button key={k} type="button" onClick={() => trocar(k)} aria-pressed={caso === k}>
            {v.botao}
          </button>
        ))}
        <button type="button" onClick={() => play()}>
          Somar de novo
        </button>
      </div>
    </div>
  );
}
