import React, {useId} from 'react';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';

// “Ou”, “e”, “não” e “disjuntos” como regiões (lição 12.2).
//
// Quatro quadrados pequenos, cada um o espaço amostral inteiro, com os mesmos
// dois eventos A (contorno no tom 1) e B (contorno no tom 3). Em cada um, a
// região pintada no tom 2 é a do título: A ∪ B, A ∩ B, Aᶜ. O quarto mostra
// dois eventos sem nenhum resultado em comum (disjuntos). Estático: a ideia é
// uma correspondência entre palavras e regiões, não um processo.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const W = 340;
const H = 400;
const L = 128;
const COLS = [24, 188];
const LINS = [16, 212];

const A = [0.1, 0.6, 0.25, 0.85];
const B = [0.4, 0.9, 0.1, 0.65];
const A2 = [0.08, 0.44, 0.35, 0.88];
const B2 = [0.56, 0.92, 0.1, 0.62];

function ret(ox, oy, r) {
  return {x: ox + r[0] * L, y: oy + (1 - r[3]) * L, w: (r[1] - r[0]) * L, h: (r[3] - r[2]) * L};
}

function Rect({o, r, ...props}) {
  const q = ret(o[0], o[1], r);
  return <rect x={q.x} y={q.y} width={q.w} height={q.h} {...props} />;
}

function Painel({o, a, b, pinta, titulo, legenda, uid}) {
  const [ox, oy] = o;
  const q = ret(ox, oy, a);
  const PINTA = {fill: tone(2), fillOpacity: 0.55, stroke: 'none'};
  let regiao = null;
  if (pinta === 'uniao') {
    regiao = (
      <>
        <Rect o={o} r={a} {...PINTA} />
        <Rect o={o} r={b} {...PINTA} />
        <Rect o={o} r={[Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.min(a[3], b[3])]} fill="var(--mv-paper)" stroke="none" />
        <Rect o={o} r={[Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.min(a[3], b[3])]} {...PINTA} />
      </>
    );
  } else if (pinta === 'intersecao') {
    regiao = <Rect o={o} r={[Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.min(a[3], b[3])]} {...PINTA} />;
  } else if (pinta === 'complementar') {
    regiao = (
      <path
        d={`M ${ox} ${oy} h ${L} v ${L} h ${-L} Z M ${q.x} ${q.y} v ${q.h} h ${q.w} v ${-q.h} Z`}
        fillRule="evenodd"
        {...PINTA}
      />
    );
  } else if (pinta === 'disjuntos') {
    regiao = (
      <>
        <Rect o={o} r={a} fill={tone(1)} fillOpacity={0.18} stroke="none" />
        <Rect o={o} r={b} fill={tone(3)} fillOpacity={0.18} stroke="none" />
      </>
    );
  }
  const qa = ret(ox, oy, a);
  const qb = ret(ox, oy, b);
  return (
    <g key={uid}>
      <rect x={ox} y={oy} width={L} height={L} fill="var(--mv-paper)" stroke={INK} strokeWidth={1.3} />
      {regiao}
      <Rect o={o} r={a} fill="none" stroke={tone(1)} strokeWidth={2} />
      <Rect o={o} r={b} fill="none" stroke={tone(3)} strokeWidth={2} />
      <SvgMath x={qa.x + 4} y={qa.y + 11} anchor="start" math="A" fontSize={14} tone={1} halo space={30} />
      <SvgMath x={qb.x + qb.w - 4} y={qb.y + qb.h - 11} anchor="end" math="B" fontSize={14} tone={3} halo space={30} />
      <SvgMath x={ox + L / 2} y={oy + L + 18} math={titulo} fontSize={15} space={160} />
      <SvgMath x={ox + L / 2} y={oy + L + 40} math={legenda} fontSize={12} space={160} />
    </g>
  );
}

export default function OperacoesComEventos({caption, explorer = 'operacoes-com-eventos'}) {
  const uid = useId().replace(/:/g, '');
  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: '420px', height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="Quatro quadrados com os eventos A e B: a união pintada, a interseção pintada, o complementar de A pintado, e dois eventos sem parte comum."
        >
          <Painel uid={`${uid}a`} o={[COLS[0], LINS[0]]} a={A} b={B} pinta="uniao" titulo="A \cup B" legenda="\text{“A ou B” (ou os dois)}" />
          <Painel uid={`${uid}b`} o={[COLS[1], LINS[0]]} a={A} b={B} pinta="intersecao" titulo="A \cap B" legenda="\text{“A e B”}" />
          <Painel uid={`${uid}c`} o={[COLS[0], LINS[1]]} a={A} b={B} pinta="complementar" titulo="A^{c}" legenda="\text{“não A”}" />
          <Painel uid={`${uid}d`} o={[COLS[1], LINS[1]]} a={A2} b={B2} pinta="disjuntos" titulo="A \cap B = \varnothing" legenda="\text{disjuntos: nada em comum}" />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
    </div>
  );
}
