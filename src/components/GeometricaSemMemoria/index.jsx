import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {numTex, igualOuAprox, marcas} from '../probabilidade/distribuicoes';

// A falta de memória da geométrica (lição 12.10).
//
// Barras de Geom(p), contando tentativas 1, 2, 3, … Saber que as m primeiras
// tentativas falharam é ficar só com as barras k > m (tom 2). A animação faz
// as três passagens da condicional: (1) as barras k ≤ m somem; (2) as que
// sobram andam m casas para a esquerda (contar as tentativas a partir de
// agora, j = k − m); (3) todas crescem pelo mesmo fator 1/P(X > m), a divisão
// da probabilidade condicional. No quadro final, as barras pintadas caem
// exatamente sobre o contorno tracejado da Geom(p) original: a distribuição
// das tentativas que ainda faltam é a mesma do começo.

const toneVar = (t) => `var(--mv-tone-${t})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const W = 460;
const H = 250;
const PL = 48;
const PR = 14;
const PT = 26;
const PB = 46;

export default function GeometricaSemMemoria({
  p = 0.2,
  mInicial = 3,
  mMax = 8,
  K = 16,
  explorer = 'geometrica-sem-memoria',
  caption,
}) {
  const [m, setM] = useState(mInicial);
  const {ref, t, play, playing} = useAnimation({duration: 4.2});
  const s1 = playing ? stage(t, 0.3, 1.1) : 1; // somem as barras k ≤ m
  const s2 = playing ? stage(t, 1.4, 2.6) : 1; // andam m casas
  const s3 = playing ? stage(t, 2.9, 3.9) : 1; // crescem por 1/P(X > m)

  const q = 1 - p;
  const pk = (k) => q ** (k - 1) * p;
  const cauda = q ** m; // P(X > m)
  const fator = 1 / cauda;

  const yMax = (() => {
    const lista = marcas(0, p * 1.15, 4);
    return lista[lista.length - 1] < p * 1.1 ? p * 1.15 : lista[lista.length - 1];
  })();
  const X = (v) => PL + ((v - 0.4) / (K + 0.2)) * (W - PL - PR);
  const Y = (v) => PT + (1 - Math.min(v, yMax) / yMax) * (H - PT - PB);
  const barW = ((W - PL - PR) / (K + 0.2)) * 0.68;
  const yTicks = marcas(0, yMax, 4).filter((v) => v > 0);

  const barras = [];
  for (let k = 1; k <= K + mMax; k += 1) barras.push(k);

  const eixoNovo = s2 >= 1;
  const mudarM = (v) => {
    setM(v);
    play();
  };

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Barras da distribuição geométrica. As barras depois da tentativa ${m} andam ${m} casas para a esquerda e crescem até coincidir com o contorno da distribuição original.`}
        >
          {yTicks.map((v) => (
            <g key={`y${v}`}>
              <line x1={PL} x2={W - PR} y1={Y(v)} y2={Y(v)} stroke={GRID} strokeWidth={0.8} />
              <SvgMath x={PL - 6} y={Y(v)} anchor="end" math={numTex(v, 3)} fontSize={11} space={44} />
            </g>
          ))}
          <line x1={PL} x2={PL} y1={PT} y2={H - PB} stroke={INK} />
          <line x1={PL} x2={W - PR} y1={Y(0)} y2={Y(0)} stroke={INK} />
          {/* contorno da Geom(p) original */}
          {barras
            .filter((k) => k <= K)
            .map((k) => (
              <rect
                key={`o${k}`}
                x={X(k) - barW / 2}
                y={Y(pk(k))}
                width={barW}
                height={Y(0) - Y(pk(k))}
                fill="none"
                stroke={INK}
                strokeWidth={1.1}
                strokeDasharray="4 3"
              />
            ))}
          {/* barras da distribuição */}
          {barras.map((k) => {
            const depois = k > m;
            if (!depois) {
              const op = 0.85 * (1 - s1);
              if (op <= 0.01 || k > K) return null;
              return <rect key={`b${k}`} x={X(k) - barW / 2} y={Y(pk(k))} width={barW} height={Y(0) - Y(pk(k))} fill={toneVar(1)} opacity={op} />;
            }
            const pos = k - m * s2;
            if (pos > K + 0.3) return null;
            const alt = pk(k) * (1 + (fator - 1) * s3);
            return (
              <rect
                key={`b${k}`}
                x={X(pos) - barW / 2}
                y={Y(alt)}
                width={barW}
                height={Math.max(0, Y(0) - Y(alt))}
                fill={toneVar(2)}
                opacity={0.8}
              />
            );
          })}
          {/* eixo horizontal */}
          {barras
            .filter((k) => k <= K)
            .map((k) => (
              <SvgMath key={`x${k}`} x={X(k)} y={H - PB + 12} math={`${k}`} fontSize={11} space={30} />
            ))}
          <SvgMath
            x={(PL + W - PR) / 2}
            y={H - PB + 32}
            math={eixoNovo ? `j = k - ${m}\\ \\text{(depois das ${m} falhas)}` : 'k\\ \\text{(tentativa do 1º sucesso)}'}
            fontSize={12}
            space={260}
          />
        </svg>
        <p className={shared.legend} style={{textAlign: 'center', margin: '0.4rem 0 0'}}>
          <span style={{color: toneVar(2)}}>▮</span> <Formula math={`X > ${m}`} /> &nbsp;{' '}
          <span style={{color: 'var(--ifm-color-emphasis-700)'}}>┅</span> contorno de <Formula math={`\\operatorname{Geom}(${numTex(p)})`} />
        </p>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`P(X > ${m}) = ${numTex(q)}^{${m}} ${igualOuAprox(cauda, 4)} ${numTex(cauda, 4)}`} />
        </p>
        <p className={shared.formula} style={{color: toneVar(2)}}>
          <Formula
            math={`P(X = ${m} + j \\mid X > ${m}) = \\frac{${numTex(q)}^{${m} + j - 1} \\times ${numTex(p)}}{${numTex(q)}^{${m}}} = ${numTex(q)}^{j - 1} \\times ${numTex(p)} = P(X = j)`}
          />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\text{cada barra cresce } \\times \\tfrac{1}{${numTex(q)}^{${m}}} ${igualOuAprox(fator, 2)} ${numTex(fator, 2)}`} />
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Tentativas que já falharam: <Formula math={`m = ${m}`} />
          </span>
          <input type="range" min={1} max={mMax} step={1} value={m} onChange={(e) => mudarM(Number(e.target.value))} aria-label="Tentativas que já falharam" />
        </label>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
