import React, {useId} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {binomialPmf, numTex, phi, Phi} from '../probabilidade/distribuicoes';

// 12.17 Teorema central do limite: por que a correção de meio ponto funciona.
//
// Um pedaço da binomial Bin(n, p), com cada barra desenhada como um retângulo
// de largura 1, de k − 1/2 a k + 1/2 (a área da barra é a chance de k), e a
// curva normal com a mesma média e a mesma variância por cima. As barras até
// `ate` no tom 1; as outras, apagadas. Embaixo da curva: a área até `ate` no
// tom 2 (a normal sem correção) e a faixa de `ate` a `ate` + 1/2 no tom 3 (o
// que a correção acrescenta: a metade direita da última barra). O painel dá a
// soma exata das barras e as duas contas da normal. Figura estática.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const TEXTO = 'var(--ifm-font-color-base)';
const W = 460;
const H = 250;
const PL = 16;
const PR = 16;
const PT = 34;
const PB = 34;

export default function CorrecaoMeioPonto({
  n = 100,
  p = 0.5,
  ate = 55,
  janela = [44, 60],
  explorer = 'correcao-meio-ponto',
  caption,
}) {
  const uid = useId().replace(/:/g, '');
  const mu = n * p;
  const sd = Math.sqrt(n * p * (1 - p));
  const [k0, k1] = janela;
  const x0 = k0 - 0.5;
  const x1 = k1 + 0.5;
  const X = (x) => PL + ((x - x0) / (x1 - x0)) * (W - PL - PR);
  const dens = (x) => phi((x - mu) / sd) / sd;
  let topo = dens(mu);
  for (let k = k0; k <= k1; k += 1) topo = Math.max(topo, binomialPmf(n, p, k));
  const yMax = topo * 1.12;
  const yBase = H - PB;
  const Y = (d) => yBase - (d / yMax) * (yBase - PT);

  let exato = 0;
  for (let k = 0; k <= ate; k += 1) exato += binomialPmf(n, p, k);
  const sem = Phi((ate - mu) / sd);
  const com = Phi((ate + 0.5 - mu) / sd);

  const area = (a, b) => {
    const pts = [`M ${X(a).toFixed(1)} ${yBase}`];
    for (let k = 0; k <= 120; k += 1) {
      const x = a + ((b - a) * k) / 120;
      pts.push(`L ${X(x).toFixed(1)} ${Y(dens(x)).toFixed(1)}`);
    }
    pts.push(`L ${X(b).toFixed(1)} ${yBase} Z`);
    return pts.join(' ');
  };
  const curva = [];
  for (let k = 0; k <= 300; k += 1) {
    const x = x0 + ((x1 - x0) * k) / 300;
    curva.push(`${k ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(dens(x)).toFixed(1)}`);
  }

  const barras = [];
  for (let k = k0; k <= k1; k += 1) barras.push(k);
  const passoMarca = k1 - k0 > 20 ? 5 : 2;

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Barras da binomial de ${k0} a ${k1}, cada uma com largura 1, com a curva normal por cima e as áreas até ${ate} e até ${ate} e meio pintadas.`}
        >
          <defs>
            <clipPath id={`cm${uid}`}>
              <rect x={PL} y={PT - 10} width={W - PL - PR} height={yBase - PT + 10} />
            </clipPath>
          </defs>
          <g clipPath={`url(#cm${uid})`}>
            <path d={area(x0, ate)} fill={tone(2)} fillOpacity={0.3} />
            <path d={area(ate, ate + 0.5)} fill={tone(3)} fillOpacity={0.55} />
            {barras.map((k) => {
              const pr = binomialPmf(n, p, k);
              const dentro = k <= ate;
              return (
                <rect
                  key={`b${k}`}
                  x={X(k - 0.5)}
                  y={Y(pr)}
                  width={X(k + 0.5) - X(k - 0.5)}
                  height={yBase - Y(pr)}
                  fill="none"
                  stroke={dentro ? tone(1) : 'var(--ifm-color-emphasis-500)'}
                  strokeWidth={k === ate ? 2.6 : dentro ? 1.6 : 1}
                  strokeDasharray={dentro ? undefined : '3 3'}
                />
              );
            })}
            <path d={curva.join(' ')} fill="none" stroke={TEXTO} strokeWidth={2} />
          </g>
          <line x1={X(ate)} x2={X(ate)} y1={PT - 14} y2={yBase} stroke={tone(2)} strokeWidth={1.5} strokeDasharray="5 3" />
          <line x1={X(ate + 0.5)} x2={X(ate + 0.5)} y1={PT - 4} y2={yBase} stroke={tone(3)} strokeWidth={1.5} strokeDasharray="5 3" />
          <SvgMath x={X(ate) - 3} y={PT - 22} anchor="end" math={`\\text{sem correção: até } ${ate}`} fontSize={11} tone={2} halo space={170} />
          <SvgMath x={X(ate + 0.5) + 3} y={PT - 12} anchor="start" math={`\\text{com correção: até } ${numTex(ate + 0.5)}`} fontSize={11} tone={3} halo space={W - PR - X(ate + 0.5) - 3} />
          <line x1={PL} x2={W - PR} y1={yBase} y2={yBase} stroke={INK} />
          {barras
            .filter((k) => (k - k0) % passoMarca === 0 || k === ate)
            .map((k) => (
              <SvgMath key={`m${k}`} x={X(k)} y={yBase + 12} math={String(k)} fontSize={11} tone={k === ate ? 2 : undefined} space={30} />
            ))}
          <SvgMath x={(PL + W - PR) / 2} y={yBase + 27} math={'\\text{número de sucessos } k'} fontSize={12} space={220} />
        </svg>
        <p className={shared.legend} style={{textAlign: 'center', margin: '0.4rem 0 0'}}>
          <span style={{color: tone(1)}}>▮</span> barras até {ate} (largura 1) &nbsp;{' '}
          <span style={{color: TEXTO}}>━</span> normal &nbsp;{' '}
          <span style={{color: tone(2)}}>▮</span> área até {ate} &nbsp;{' '}
          <span style={{color: tone(3)}}>▮</span> de {ate} a {numTex(ate + 0.5).replace('{,}', ',')}
        </p>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula} style={{color: tone(1)}}>
          <Formula math={`\\text{exato (soma das barras): } P(X \\le ${ate}) \\approx ${numTex(exato, 4, true)}`} />
        </p>
        <p className={shared.formula} style={{color: tone(2)}}>
          <Formula math={`\\text{normal sem correção: } \\Phi\\left(\\tfrac{${ate} - ${numTex(mu)}}{${numTex(sd, 3)}}\\right) \\approx ${numTex(sem, 4, true)}`} />
        </p>
        <p className={shared.formula} style={{color: tone(3)}}>
          <Formula math={`\\text{normal com correção: } \\Phi\\left(\\tfrac{${numTex(ate + 0.5)} - ${numTex(mu)}}{${numTex(sd, 3)}}\\right) \\approx ${numTex(com, 4, true)}`} />
        </p>
      </div>
    </div>
  );
}
