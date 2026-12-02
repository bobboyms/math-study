import React, {useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {criarSorteio} from '../probabilidade/sorteio';
import {numTex, pctTex, phi, marcas} from '../probabilidade/distribuicoes';

// 12.12 Distribuição normal: o problema das garrafas.
//
// Histograma de n garrafas sorteadas com volume normal (média e DESVIO dados),
// em faixas de 1 ml. As faixas abaixo do limite (por padrão 492 ml) saem no
// tom 2; as outras, no tom 1. Uma linha tracejada marca o limite. O painel
// conta as garrafas da amostra abaixo do limite (número de simulação: o texto
// só o cita porque o painel o mostra). Com `curva`, a densidade do modelo,
// multiplicada por n (largura da faixa = 1 ml), vai por cima das barras.
// Semente fixa; o botão troca a semente.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const TEXTO = 'var(--ifm-font-color-base)';
const W = 520;
const H = 270;
const PL = 46;
const PR = 14;
const PT = 30;
const PB = 44;
const milhar = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
const milharTexto = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');

export default function GarrafasNormal({
  media = 500,
  desvio = 4,
  n = 2000,
  limite = 492,
  semente = 3,
  curva = false,
  explorer = 'garrafas-normal',
  caption,
}) {
  const [seed, setSeed] = useState(semente);
  const x0 = Math.floor(media - 4.5 * desvio);
  const x1 = Math.ceil(media + 4.5 * desvio);

  const {contagem, abaixo} = useMemo(() => {
    const s = criarSorteio(seed);
    const c = new Array(x1 - x0).fill(0);
    let ab = 0;
    for (let i = 0; i < n; i += 1) {
      const v = s.normal(media, desvio);
      if (v < limite) ab += 1;
      const k = Math.floor(v - x0);
      if (k >= 0 && k < c.length) c[k] += 1;
    }
    return {contagem: c, abaixo: ab};
  }, [seed, n, media, desvio, limite, x0, x1]);

  const picoModelo = (n * phi(0)) / desvio;
  const topo = Math.max(...contagem, picoModelo) * 1.12;
  const yBase = H - PB;
  const X = (x) => PL + ((x - x0) / (x1 - x0)) * (W - PL - PR);
  const Y = (c) => yBase - (c / topo) * (yBase - PT);
  const marcasY = marcas(0, topo, 4).filter((m) => m > 0 && m < topo);
  const marcasX = marcas(x0, x1, 8).filter((m) => Math.abs(X(m) - X(limite)) > 24);

  let caminho = '';
  if (curva) {
    const pts = [];
    for (let k = 0; k <= 300; k += 1) {
      const x = x0 + ((x1 - x0) * k) / 300;
      const y = (n * phi((x - media) / desvio)) / desvio;
      pts.push(`${k ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(y).toFixed(1)}`);
    }
    caminho = pts.join(' ');
  }
  const larg = X(1) - X(0);

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Histograma dos volumes de ${n} garrafas, em faixas de 1 ml, com as faixas abaixo de ${limite} ml destacadas.`}
        >
          {marcasY.map((m) => (
            <g key={`m${m}`}>
              <line x1={PL} x2={W - PR} y1={Y(m)} y2={Y(m)} stroke={GRID} strokeWidth={0.8} />
              <SvgMath x={PL - 6} y={Y(m)} anchor="end" math={numTex(m)} fontSize={11} space={40} />
            </g>
          ))}
          {contagem.map((c, k) => {
            const xa = x0 + k;
            const baixo = xa + 1 <= limite;
            return c > 0 ? (
              <rect
                key={`b${k}`}
                x={X(xa) + 0.5}
                y={Y(c)}
                width={Math.max(larg - 1, 1)}
                height={yBase - Y(c)}
                fill={baixo ? tone(2) : tone(1)}
                fillOpacity={baixo ? 0.9 : 0.55}
              />
            ) : null;
          })}
          {curva && <path d={caminho} fill="none" stroke={TEXTO} strokeWidth={2} />}
          <line x1={X(limite)} x2={X(limite)} y1={PT - 10} y2={yBase} stroke={tone(2)} strokeWidth={1.5} strokeDasharray="5 4" />
          <SvgMath x={X(limite) - 4} y={PT - 16} anchor="end" math={`${numTex(limite)}\\text{ ml}`} fontSize={12} tone={2} halo space={90} />
          <line x1={PL} x2={PL} y1={PT - 6} y2={yBase} stroke={INK} />
          <line x1={PL} x2={W - PR} y1={yBase} y2={yBase} stroke={INK} />
          {marcasX.map((m) => (
            <g key={`x${m}`}>
              <line x1={X(m)} x2={X(m)} y1={yBase} y2={yBase + 3} stroke={INK} />
              <SvgMath x={X(m)} y={yBase + 13} math={numTex(m)} fontSize={11} space={44} />
            </g>
          ))}
          <SvgMath x={X(limite)} y={yBase + 13} math={numTex(limite)} fontSize={11} tone={2} halo space={44} />
          <SvgMath x={(PL + W - PR) / 2} y={yBase + 32} math={'\\text{volume (ml)}'} fontSize={12} space={160} />
          <SvgMath x={PL + 4} y={PT - 16} anchor="start" math={'\\text{garrafas}'} fontSize={12} space={90} />
          {curva && (
            <SvgMath
              x={X(media + 1.3 * desvio)}
              y={Y(picoModelo * 0.85)}
              anchor="start"
              math={`${milhar(n)} \\times \\mathcal{N}(x;\\ ${numTex(media)},\\ ${numTex(desvio * desvio)})`}
              fontSize={12}
              halo
              space={220}
            />
          )}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula} style={{color: tone(2)}}>
          <Formula math={`\\text{nesta amostra, abaixo de } ${numTex(limite)}\\text{ ml:}`} />
        </p>
        <p className={shared.formula} style={{color: tone(2)}}>
          <Formula math={`${numTex(abaixo)} \\text{ de } ${milhar(n)} \\text{ garrafas } (${pctTex(abaixo / n)})`} />
        </p>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => setSeed((s) => s + 1)}>
          Sortear outras {milharTexto(n)} garrafas
        </button>
      </div>
    </div>
  );
}
