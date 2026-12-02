import React, {useId, useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation from '../mathviz/useAnimation';
import {criarSorteio, misturarSemente} from '../probabilidade/sorteio';
import {numTex, marcas} from '../probabilidade/distribuicoes';

// Diluição, e não compensação (12.16 Lei dos grandes números). As mesmas
// sequências de lançamentos de uma moeda honesta em dois gráficos com o mesmo
// eixo de n:
//   em cima, o excesso de caras S_n − n/2, com a faixa ±2 desvios, ±√n, que
//   ALARGA (o desvio de S_n é √n/2);
//   embaixo, a frequência S_n/n, com a faixa 1/2 ± 1/√n, que ESTREITA.
// Trajetórias nos tons 1, 2 e 3, semente fixa (sorteio.js). A figura estática
// mostra `inicial` lançamentos; com movimento, cresce até lá. Os números do
// painel vêm da simulação: o texto só cita os que o painel mostra.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const TEXTO = 'var(--ifm-font-color-base)';
const FAIXA = 'var(--ifm-color-emphasis-300)';
const W = 460;
const PL = 50;
const PR = 14;
const H1 = 190; // altura de cada gráfico
const GAP = 34;
const PT = 14;
const PB = 34;
const H = PT + H1 + GAP + H1 + PB;
const ESCALA = [100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000];

export default function ExcessoDeCaras({
  trajetorias = 3,
  inicial = 2000,
  nMax = 20000,
  seed = 1,
  animar = true,
  explorer = 'excesso-de-caras',
  caption,
}) {
  const uid = useId().replace(/:/g, '');
  const [semente, setSemente] = useState(seed);
  const [n, setN] = useState(inicial);
  const [mexeu, setMexeu] = useState(false);
  const anim = useAnimation({duration: 3, autoplay: animar});

  // somas acumuladas de caras de cada trajetória, até nMax
  const somas = useMemo(() => {
    const lista = [];
    for (let j = 0; j < Math.min(3, trajetorias); j += 1) {
      const s = criarSorteio(misturarSemente(semente + 500, j));
      const a = new Int32Array(nMax + 1);
      for (let i = 1; i <= nMax; i += 1) a[i] = a[i - 1] + s.bernoulli(0.5);
      lista.push(a);
    }
    return lista;
  }, [semente, trajetorias, nMax]);

  const nMostrado = animar && !mexeu ? Math.max(1, Math.round(inicial * Math.min(1, anim.t / anim.total))) : n;
  const xFim = ESCALA.find((v) => v >= Math.max(nMostrado, inicial)) ?? nMax;
  const X = (i) => PL + (i / xFim) * (W - PL - PR);

  // escala vertical de cima: cobre a faixa ±√n e as trajetórias
  let maxExc = Math.sqrt(xFim);
  somas.forEach((a) => {
    for (let i = 1; i <= Math.min(nMostrado, nMax); i += 1) maxExc = Math.max(maxExc, Math.abs(a[i] - i / 2));
  });
  const yE = marcas(0, maxExc * 1.08, 3);
  const eMax = yE[yE.length - 1] >= maxExc * 1.02 ? yE[yE.length - 1] : maxExc * 1.1;
  const top1 = PT;
  const top2 = PT + H1 + GAP;
  const YE = (v) => top1 + ((eMax - v) / (2 * eMax)) * H1;
  const fMin = 0.3;
  const fMax = 0.7;
  const YF = (v) => top2 + ((fMax - v) / (fMax - fMin)) * H1;

  const trajeto = (a, valor, Ymap) => {
    const out = [];
    let ultimo = -1;
    for (let i = 1; i <= nMostrado; i += 1) {
      const xp = X(i);
      if (Math.floor(xp * 2) === ultimo && i !== nMostrado) continue;
      ultimo = Math.floor(xp * 2);
      out.push(`${out.length ? 'L' : 'M'} ${xp.toFixed(1)} ${Ymap(valor(a, i)).toFixed(1)}`);
    }
    return out.join(' ');
  };
  const excesso = (a, i) => a[i] - i / 2;
  const freq = (a, i) => a[i] / i;

  const faixa = (lo, hi, Ymap) => {
    const ns = Array.from({length: 201}, (_, k) => Math.max(1, (xFim * k) / 200));
    const cima = ns.map((i) => `${X(i).toFixed(1)} ${Ymap(hi(i)).toFixed(1)}`);
    const baixo = ns.map((i) => `${X(i).toFixed(1)} ${Ymap(lo(i)).toFixed(1)}`).reverse();
    return `M ${cima.join(' L ')} L ${baixo.join(' L ')} Z`;
  };
  const faixaE = faixa((i) => -Math.sqrt(i), (i) => Math.sqrt(i), YE);
  const faixaF = faixa((i) => Math.max(fMin - 0.2, 0.5 - 1 / Math.sqrt(i)), (i) => Math.min(fMax + 0.2, 0.5 + 1 / Math.sqrt(i)), YF);

  const xTicks = marcas(0, xFim, 5);
  const ticksE = [...yE.filter((v) => v > 0).map((v) => -v).reverse(), ...yE];
  const ticksF = [0.3, 0.4, 0.5, 0.6, 0.7];

  const somar = (d) => {
    setMexeu(true);
    anim.stop();
    setN(Math.min(nMax, (mexeu ? n : nMostrado) + d));
  };

  const eixoX = (yBase) => (
    <>
      <line x1={PL} x2={W - PR} y1={yBase} y2={yBase} stroke={INK} />
      {xTicks.map((v) => (
        <g key={`x${yBase}${v}`}>
          <line x1={X(v)} x2={X(v)} y1={yBase} y2={yBase + 3} stroke={INK} />
          <SvgMath x={X(v) + (v === xTicks[xTicks.length - 1] ? 4 : 0)} y={yBase + 13} anchor={v === xTicks[xTicks.length - 1] ? 'end' : 'middle'} math={numTex(v)} fontSize={10.5} space={50} />
        </g>
      ))}
    </>
  );

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={anim.ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Excesso de caras e frequência de caras em ${nMostrado} lançamentos de moeda, para ${somas.length} sequências.`}
        >
          {/* gráfico de cima: excesso de caras */}
          {ticksE.map((v) => (
            <g key={`e${v}`}>
              <line x1={PL} x2={W - PR} y1={YE(v)} y2={YE(v)} stroke={GRID} strokeWidth={0.8} />
              <SvgMath x={PL - 6} y={YE(v)} anchor="end" math={numTex(v)} fontSize={10.5} space={44} />
            </g>
          ))}
          <path d={faixaE} fill={FAIXA} opacity={0.5} />
          <line x1={PL} x2={W - PR} y1={YE(0)} y2={YE(0)} stroke={TEXTO} strokeWidth={1.3} strokeDasharray="6 4" />
          {somas.map((a, j) => (
            <path key={`te${j}`} d={trajeto(a, excesso, YE)} fill="none" stroke={tone(j + 1)} strokeWidth={1.6} strokeLinejoin="round" />
          ))}
          <line x1={PL} x2={PL} y1={top1} y2={top1 + H1} stroke={INK} />
          {eixoX(top1 + H1)}
          <SvgMath x={PL + 6} y={top1 + 9} anchor="start" math="S_n - \tfrac{n}{2} \ \text{(caras a mais)}" fontSize={12} halo space={220} />

          {/* gráfico de baixo: frequência */}
          {ticksF.map((v) => (
            <g key={`f${v}`}>
              <line x1={PL} x2={W - PR} y1={YF(v)} y2={YF(v)} stroke={GRID} strokeWidth={0.8} />
              <SvgMath x={PL - 6} y={YF(v)} anchor="end" math={numTex(v)} fontSize={10.5} space={44} />
            </g>
          ))}
          <clipPath id={`cf${uid}`}>
            <rect x={PL} y={top2} width={W - PL - PR} height={H1} />
          </clipPath>
          <g clipPath={`url(#cf${uid})`}>
            <path d={faixaF} fill={FAIXA} opacity={0.5} />
            <line x1={PL} x2={W - PR} y1={YF(0.5)} y2={YF(0.5)} stroke={TEXTO} strokeWidth={1.3} strokeDasharray="6 4" />
            {somas.map((a, j) => (
              <path key={`tf${j}`} d={trajeto(a, freq, YF)} fill="none" stroke={tone(j + 1)} strokeWidth={1.6} strokeLinejoin="round" />
            ))}
          </g>
          <line x1={PL} x2={PL} y1={top2} y2={top2 + H1} stroke={INK} />
          {eixoX(top2 + H1)}
          <SvgMath x={PL + 6} y={top2 + 9} anchor="start" math="\tfrac{S_n}{n} \ \text{(frequência de caras)}" fontSize={12} halo space={220} />
          <SvgMath x={W - PR} y={H - 6} anchor="end" math="n" fontSize={12} space={30} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p>
          Depois de <strong>{numTex(nMostrado).replace(/\\,/g, ' ')}</strong> lançamentos em cada sequência:
        </p>
        <p className={shared.formula}>
          {somas.map((a, j) => (
            <span key={j} style={{color: tone(j + 1), marginRight: '1.2em', whiteSpace: 'nowrap'}}>
              <Formula math={`S_n - \\tfrac{n}{2} = ${numTex(excesso(a, nMostrado), 1)},\\ \\tfrac{S_n}{n} = ${numTex(freq(a, nMostrado), 4, true)}`} />
            </span>
          ))}
        </p>
        <p className={shared.formula}>
          <Formula math={`\\text{faixas: } \\pm\\sqrt{n} = \\pm ${numTex(Math.sqrt(nMostrado), 1)} \\ \\text{ e } \\ \\tfrac{1}{2} \\pm \\tfrac{1}{\\sqrt{n}} = 0{,}5 \\pm ${numTex(1 / Math.sqrt(nMostrado), 4, true)}`} />
        </p>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => somar(100)}>+100 lançamentos</button>
        <button type="button" onClick={() => somar(1000)}>+1 000</button>
        <button type="button" onClick={() => somar(10000)}>+10 000</button>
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
