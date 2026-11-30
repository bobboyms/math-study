import React, {useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {numText, numTex} from '../MapaDeNivel/contorno';

// O ε e o δ no plano (lição 9.32).
//
// A vista de cima de um quadrado em volta da origem, com o disco de raio δ
// (sem o centro). Cada quadradinho do disco é pintado pelo valor da função
// no centro dele: verde (tom 3) quando |f − L| < ε, laranja (tom 2) quando
// não. Fora do disco, nada é pintado. O quadrado acompanha o δ (a janela é
// sempre 1,25 δ para cada lado), como um zoom: os números dos eixos mudam,
// o desenho mostra se ainda sobra laranja dentro do disco.
//
// Dois deslizantes: ε (tolerância na saída) e δ (raio do disco, numa lista
// de valores de 1 a 0,001). Com mais de uma função, botões trocam a função.
//
// Cuidado: a pintura usa o valor no centro de cada quadradinho. Uma função
// cujo pedaço “fora da faixa” é mais fino que um quadradinho (como a
// parábola de x²y/(x⁴ + y²) numa janela pequena) apareceria toda verde sem
// ser; não use este componente com ela.

const toneVar = (t) => (t ? `var(--mv-tone-${t})` : 'var(--mv-guide)');
const INK = 'var(--ifm-color-emphasis-700)';
const DELTAS = [1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.002, 0.001];
const S = 300;
const PAD = 28;
const NC = 72; // quadradinhos por lado

export default function LimContDisco({
  funcoes,
  epsRange = [0.05, 0.45],
  epsStep = 0.05,
  epsInicial = 0.25,
  deltaInicial = 1,
  caption,
  explorer = 'lim-cont-disco',
}) {
  const [ifn, setIfn] = useState(0);
  const [eps, setEps] = useState(epsInicial);
  const [idel, setIdel] = useState(Math.max(0, DELTAS.indexOf(deltaInicial)));
  const fn = funcoes[ifn];
  const L = fn.L ?? 0;
  const delta = DELTAS[idel];
  const W = 1.25 * delta;
  const X = (x) => PAD + ((x + W) / (2 * W)) * (S - 2 * PAD);
  const Y = (y) => S - PAD - ((y + W) / (2 * W)) * (S - 2 * PAD);
  const cell = (S - 2 * PAD) / NC;

  const {rects, fora, maior} = useMemo(() => {
    const out = [];
    let nfora = 0;
    let m = 0;
    for (let i = 0; i < NC; i += 1) {
      for (let j = 0; j < NC; j += 1) {
        const x = -W + ((i + 0.5) * 2 * W) / NC;
        const y = -W + ((j + 0.5) * 2 * W) / NC;
        const dist = Math.hypot(x, y);
        if (dist >= delta || dist === 0) continue;
        const v = fn.f(x, y);
        const ok = Math.abs(v - L) < eps;
        m = Math.max(m, Math.abs(v - L));
        if (!ok) nfora += 1;
        out.push({i, j, ok});
      }
    }
    return {rects: out, fora: nfora, maior: m};
  }, [fn, L, eps, delta, W]);

  const svg = (
    <svg
      viewBox={`0 0 ${S} ${S}`}
      style={{display: 'block', width: '100%', maxWidth: 380, height: 'auto', margin: '0 auto'}}
      role="img"
      aria-label={`Disco de raio ${numText(delta, 3)} em volta da origem; em verde os pontos onde a função fica a menos de ${numText(eps, 2)} de L, em laranja os outros.`}
    >
      {rects.map(({i, j, ok}) => (
        <rect
          key={`${i}-${j}`}
          x={PAD + i * cell}
          y={S - PAD - (j + 1) * cell}
          width={cell + 0.3}
          height={cell + 0.3}
          fill={toneVar(ok ? 3 : 2)}
          fillOpacity={ok ? 0.45 : 0.85}
        />
      ))}
      <rect x={X(-W)} y={Y(W)} width={X(W) - X(-W)} height={Y(-W) - Y(W)} fill="none" stroke="var(--mv-guide)" />
      <line x1={X(-W)} y1={Y(0)} x2={X(W)} y2={Y(0)} stroke={INK} strokeWidth={1} />
      <line x1={X(0)} y1={Y(-W)} x2={X(0)} y2={Y(W)} stroke={INK} strokeWidth={1} />
      <circle cx={X(0)} cy={Y(0)} r={(delta / (2 * W)) * (S - 2 * PAD)} fill="none" stroke={INK} strokeWidth={1.6} strokeDasharray="5 4" />
      <circle cx={X(0)} cy={Y(0)} r={3.2} fill="var(--mv-paper)" stroke={INK} strokeWidth={1.4} />
      {/* marcas ±δ nos eixos */}
      {[-1, 1].map((s) => (
        <g key={`m${s}`}>
          <line x1={X(s * delta)} y1={Y(0) - 4} x2={X(s * delta)} y2={Y(0) + 4} stroke={INK} strokeWidth={1.4} />
          <line x1={X(0) - 4} y1={Y(s * delta)} x2={X(0) + 4} y2={Y(s * delta)} stroke={INK} strokeWidth={1.4} />
        </g>
      ))}
      <SvgMath x={X(delta)} y={Y(-W) + 14} math={numTex(delta, 3)} fontSize={13} />
      <SvgMath x={X(-delta)} y={Y(-W) + 14} math={`-${numTex(delta, 3)}`} fontSize={13} />
      <SvgMath x={X(W) + 10} y={Y(0)} math="x" fontSize={14} />
      <SvgMath x={X(0)} y={Y(W) - 12} math="y" fontSize={14} />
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
          <Formula math={`${fn.nome ?? 'f'}(x, y) = ${fn.tex}`} />, <Formula math={`L = ${numTex(L, 2)}`} />,{' '}
          <Formula math={`\\varepsilon = ${numTex(eps, 2)}`} />, <Formula math={`\\delta = ${numTex(delta, 3)}`} />.
        </p>
        <p className={shared.formula}>
          {fora === 0 ? (
            <>
              Todos os pontos do disco (fora a origem) têm{' '}
              <Formula math={`\\lvert ${fn.nome ?? 'f'} - L \\rvert < ${numTex(eps, 2)}`} />: este{' '}
              <Formula math="\delta" /> serve.
            </>
          ) : (
            <>
              Há pontos do disco (em laranja) com{' '}
              <Formula math={`\\lvert ${fn.nome ?? 'f'} - L \\rvert \\ge ${numTex(eps, 2)}`} />: este{' '}
              <Formula math="\delta" /> não serve.
            </>
          )}{' '}
          Maior distância entre <Formula math={fn.nome ?? 'f'} /> e <Formula math="L" /> no disco:{' '}
          <Formula math={`\\approx ${numTex(maior, 3)}`} />.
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
            Tolerância na saída: <strong>ε = {numText(eps, 2)}</strong>
          </span>
          <input
            type="range"
            min={epsRange[0]}
            max={epsRange[1]}
            step={epsStep}
            value={eps}
            onChange={(e) => setEps(Number(e.target.value))}
            aria-label="Tolerância épsilon"
          />
        </label>
        <label className={shared.control}>
          <span>
            Raio do disco na entrada: <strong>δ = {numText(delta, 3)}</strong>
          </span>
          <input
            type="range"
            min={0}
            max={DELTAS.length - 1}
            step={1}
            value={idel}
            onChange={(e) => setIdel(Number(e.target.value))}
            aria-label="Raio delta do disco"
          />
        </label>
      </div>
    </div>
  );
}
