import React from 'react';
import SvgMath from '../mathviz/SvgMath';

// Desenho de uma camada z = Wx + b ligada a uma perda L (lição 9.38).
//
// Entradas à esquerda, saídas no meio, a perda à direita. Quem chama decide,
// ligação por ligação e nó por nó, a cor, a espessura, a seta (para a frente
// ou para trás) e o rótulo. Os componentes GradMatrizCamada e GradMatrizPeso
// usam este desenho, para que a camada tenha a mesma cara nas figuras da
// lição.

export const GEO = {W: 410, IX: 80, OX: 252, LX: 368, R_IN: 19, R_OUT: 21, R_L: 21, top: 52, step: 70};

export const inY = (j) => GEO.top + GEO.step * j;
export const outY = (i, nOut, nIn) => GEO.top + ((nIn - 1) * GEO.step) / 2 + (i - (nOut - 1) / 2) * GEO.step;
export const perdaY = (nIn) => GEO.top + ((nIn - 1) * GEO.step) / 2;
export const alturaCamada = (nIn) => GEO.top + (nIn - 1) * GEO.step + GEO.R_IN + 14;

const toneVar = (tone) => (tone ? `var(--mv-tone-${tone})` : 'var(--mv-guide)');

// Ponta de seta em (x2, y2), apontando de (x1, y1) para (x2, y2).
function ponta(x1, y1, x2, y2, size = 8) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  return `M ${x2} ${y2} L ${x2 - ux * size - uy * size * 0.5} ${y2 - uy * size + ux * size * 0.5} L ${x2 - ux * size + uy * size * 0.5} ${y2 - uy * size - ux * size * 0.5} Z`;
}

// Segmento entre dois círculos, com seta opcional.
function Ligacao({x1, y1, r1, x2, y2, r2, tone = 0, width = 1.4, opacity = 1, seta = null, dashed = false}) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const ax = x1 + ux * (r1 + 2);
  const ay = y1 + uy * (r1 + 2);
  const bx = x2 - ux * (r2 + 3);
  const by = y2 - uy * (r2 + 3);
  const stroke = toneVar(tone);
  return (
    <g opacity={opacity}>
      <line x1={ax} y1={ay} x2={bx} y2={by} stroke={stroke} strokeWidth={width} strokeDasharray={dashed ? '4 4' : undefined} />
      {seta === 'frente' && <path d={ponta(ax, ay, bx, by, 6 + width)} fill={stroke} />}
      {seta === 'tras' && <path d={ponta(bx, by, ax, ay, 6 + width)} fill={stroke} />}
    </g>
  );
}

function No({cx, cy, r, tone = 0, opacity = 1, strong = false, math, fontSize = 14}) {
  const stroke = tone ? `var(--mv-tone-${tone})` : 'var(--ifm-color-emphasis-600)';
  return (
    <g opacity={opacity}>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={tone ? `var(--mv-tone-${tone})` : 'var(--mv-paper)'}
        fillOpacity={tone ? (strong ? 0.3 : 0.14) : 1}
        stroke={stroke}
        strokeWidth={strong ? 2.6 : 1.5}
      />
      <circle cx={cx} cy={cy} r={r - 3} fill="var(--mv-paper)" fillOpacity={tone ? 0.55 : 0} />
      {math !== null && math !== undefined && (
        <SvgMath x={cx} y={cy} math={math} fontSize={String(math).replace('{,}', ',').length >= 5 ? 12 : fontSize} />
      )}
    </g>
  );
}

const vazio = () => ({});

export default function Camada({
  nIn,
  nOut,
  xs,
  zs,
  Lmath,
  lig = vazio,
  ent = vazio,
  sai = vazio,
  ligL = vazio,
  perda = {},
  nomesSaida = (i) => `z_${i + 1}`,
}) {
  const {IX, OX, LX, R_IN, R_OUT, R_L} = GEO;
  const LYc = perdaY(nIn);
  const f = 0.35;
  const links = [];
  const rotulos = [];
  for (let i = 0; i < nOut; i += 1) {
    for (let j = 0; j < nIn; j += 1) {
      const s = lig(i, j) || {};
      links.push(
        <Ligacao
          key={`l${i}${j}`}
          x1={IX}
          y1={inY(j)}
          r1={R_IN}
          x2={OX}
          y2={outY(i, nOut, nIn)}
          r2={R_OUT}
          tone={s.tone}
          width={s.width}
          opacity={s.opacity}
          seta={s.seta}
          dashed={s.dashed}
        />,
      );
      if (s.rotulo !== undefined && s.rotulo !== null) {
        const lx = IX + f * (OX - IX);
        const ly = inY(j) + f * (outY(i, nOut, nIn) - inY(j));
        rotulos.push(
          <g key={`r${i}${j}`} opacity={s.rotuloOpacity ?? s.opacity ?? 1}>
            <SvgMath x={lx} y={ly} math={s.rotulo} fontSize={13} tone={s.rotuloTone || undefined} halo />
          </g>,
        );
      }
    }
  }
  return (
    <g>
      {links}
      {Array.from({length: nOut}, (_, i) => {
        const s = ligL(i) || {};
        return (
          <Ligacao
            key={`ll${i}`}
            x1={OX}
            y1={outY(i, nOut, nIn)}
            r1={R_OUT}
            x2={LX}
            y2={LYc}
            r2={R_L}
            tone={s.tone}
            width={s.width}
            opacity={s.opacity}
            seta={s.seta}
          />
        );
      })}
      {rotulos}
      {Array.from({length: nIn}, (_, j) => {
        const s = ent(j) || {};
        return (
          <g key={`in${j}`}>
            <No cx={IX} cy={inY(j)} r={R_IN} tone={s.tone} opacity={s.opacity} strong={s.strong} math={xs[j]} />
            <SvgMath x={IX} y={inY(j) - R_IN - 11} math={`x_${j + 1}`} fontSize={13} />
            {s.volta !== undefined && s.volta !== null && (
              <g opacity={s.voltaOpacity ?? 1}>
                <SvgMath x={IX - R_IN - 7} y={inY(j)} math={s.volta} fontSize={14} tone={2} anchor="end" space={IX - R_IN - 9} />
              </g>
            )}
          </g>
        );
      })}
      {Array.from({length: nOut}, (_, i) => {
        const s = sai(i) || {};
        const y = outY(i, nOut, nIn);
        const below = i === nOut - 1 && nOut > 1;
        return (
          <g key={`out${i}`}>
            <No cx={OX} cy={y} r={R_OUT} tone={s.tone} opacity={s.opacity} strong={s.strong} math={zs ? zs[i] : null} />
            <g opacity={s.opacity ?? 1}>
              <SvgMath x={OX} y={below ? y + R_OUT + 11 : y - R_OUT - 11} math={nomesSaida(i)} fontSize={13} />
            </g>
            {s.g !== undefined && s.g !== null && (
              <g opacity={s.gOpacity ?? 1}>
                <SvgMath
                  x={OX + R_OUT + 5}
                  y={below ? y + 20 : y - 20}
                  math={s.g}
                  fontSize={13}
                  tone={2}
                  anchor="start"
                  space={LX - OX - R_OUT - 4}
                />
              </g>
            )}
          </g>
        );
      })}
      <No cx={LX} cy={LYc} r={R_L} tone={perda.tone} opacity={perda.opacity} strong={perda.strong} math={Lmath} />
      <SvgMath x={LX} y={LYc - R_L - 11} math="L" fontSize={14} />
    </g>
  );
}
