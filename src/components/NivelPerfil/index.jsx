import React, {useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {sampleGrid, isoSegments, joinSegments, numText, numTex} from '../MapaDeNivel/contorno';

// O mapa e o perfil de uma trilha (lição 9.30, Curvas de nível).
//
// Em cima, uma faixa do mapa do morro, com as curvas de 100 em 100 m e a
// trilha reta (y = 0) que atravessa o morro de oeste a leste. Embaixo, o
// perfil da trilha: a altitude em cada ponto dela. Os dois desenhos usam a
// mesma escala horizontal, e linhas tracejadas levam cada cruzamento da
// trilha com uma curva até a mesma altitude no perfil.
//
// O deslizante anda pela trilha. Entre duas curvas vizinhas de valores
// diferentes, a figura pinta o trecho no mapa e o triângulo da subida no
// perfil (base = distância entre as curvas, altura = 100 m), e o painel
// escreve a subida média, 100 m divididos pela distância.
//
// O morro é o mesmo das outras figuras da lição:
//   h(x, y) = 500 · exp(−g(x) − y²/4), com g(x) = x² a oeste (x < 0) e
//   g(x) = x²/6 a leste (x ≥ 0); x e y em km, h em m.

export const morro = (x, y) => 500 * Math.exp(-(x < 0 ? x * x : (x * x) / 6) - (y * y) / 4);

const LEVELS = [100, 200, 300, 400];
const XR = [-2, 4];
const YR = [-1.5, 1.5];
const TOP = 500;

// cruzamentos exatos da trilha (y = 0) com a curva de nível c
const oeste = (c) => -Math.sqrt(Math.log(TOP / c));
const leste = (c) => Math.sqrt(6 * Math.log(TOP / c));
const CROSS = [
  ...LEVELS.map((c) => ({x: oeste(c), c})),
  ...LEVELS.slice().reverse().map((c) => ({x: leste(c), c})),
];

// geometria do desenho (unidades do viewBox)
const W = 460;
const PAD_L = 50;
const PAD_R = 18;
const U = (W - PAD_L - PAD_R) / (XR[1] - XR[0]); // px por km
const MAP_TOP = 26;
const MAP_H = (YR[1] - YR[0]) * U;
const PROF_TOP = MAP_TOP + MAP_H + 62;
const PROF_H = 170;
const PROF_SCALE = PROF_H / 520; // px por metro
const H = PROF_TOP + PROF_H + 44;

const X = (x) => PAD_L + (x - XR[0]) * U;
const YM = (y) => MAP_TOP + (YR[1] - y) * U;
const YP = (z) => PROF_TOP + PROF_H - z * PROF_SCALE;

const toneVar = (t) => `var(--mv-tone-${t})`;
const GUIDE = 'var(--mv-guide)';
const INK = 'var(--ifm-color-emphasis-700)';

function trecho(xw) {
  if (xw < CROSS[0].x) return {kind: 'fora', side: 'oeste'};
  if (xw > CROSS[CROSS.length - 1].x) return {kind: 'fora', side: 'leste'};
  for (let k = 0; k < CROSS.length - 1; k += 1) {
    const a = CROSS[k];
    const b = CROSS[k + 1];
    if (xw >= a.x && xw <= b.x) {
      if (a.c === b.c) return {kind: 'topo', a, b};
      const low = a.c < b.c ? a : b;
      const high = a.c < b.c ? b : a;
      return {kind: 'degrau', a, b, low, high, d: b.x - a.x};
    }
  }
  return {kind: 'fora'};
}

export default function NivelPerfil({caption, explorer = 'nivel-perfil', initial = 2}) {
  const [xw, setXw] = useState(initial);

  const linhas = useMemo(() => {
    const G = sampleGrid(morro, XR, YR, 120, 60);
    return LEVELS.map((c) => ({c, lines: joinSegments(isoSegments(G, c, morro))}));
  }, []);

  const perfil = useMemo(() => {
    const pts = [];
    for (let k = 0; k <= 240; k += 1) {
      const x = XR[0] + ((XR[1] - XR[0]) * k) / 240;
      pts.push(`${X(x).toFixed(1)},${YP(morro(x, 0)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const T = trecho(xw);
  const zw = morro(xw, 0);
  const path = (line) => `M ${line.map((p) => `${X(p[0]).toFixed(1)} ${YM(p[1]).toFixed(1)}`).join(' L ')}`;

  let tri = null;
  if (T.kind === 'degrau') {
    const L = T.low;
    const Hh = T.high;
    tri = [
      [X(L.x), YP(L.c)],
      [X(Hh.x), YP(L.c)],
      [X(Hh.x), YP(Hh.c)],
    ];
  }

  const ticks = [-2, -1, 0, 1, 2, 3, 4];

  const svg = (
    <svg viewBox={`0 0 ${W} ${H}`} style={{display: 'block', width: '100%', maxWidth: 560, height: 'auto', margin: '0 auto'}} role="img" aria-label="Mapa de uma faixa do morro, com a trilha reta, e embaixo o perfil da trilha, com a mesma escala horizontal.">
      {/* mapa: moldura, curvas, trilha */}
      <rect x={X(XR[0])} y={MAP_TOP} width={(XR[1] - XR[0]) * U} height={MAP_H} fill="none" stroke={GUIDE} strokeWidth={1} />
      {linhas.map(({c, lines}) =>
        lines.map((line, k) => <path key={`c${c}-${k}`} d={path(line)} fill="none" stroke={toneVar(1)} strokeWidth={1.6} />),
      )}
      <line x1={X(XR[0])} y1={YM(0)} x2={X(XR[1])} y2={YM(0)} stroke={toneVar(2)} strokeWidth={2.4} />
      {T.kind === 'degrau' && (
        <line x1={X(T.a.x)} y1={YM(0)} x2={X(T.b.x)} y2={YM(0)} stroke={toneVar(3)} strokeWidth={6} strokeLinecap="round" opacity={0.85} />
      )}
      {/* cume */}
      <path d={`M ${X(0)} ${YM(0) - 7} L ${X(0) - 6} ${YM(0) + 4} L ${X(0) + 6} ${YM(0) + 4} Z`} fill={INK} />
      <SvgMath x={X(0)} y={YM(0) - 19} math="\text{cume}" fontSize={14} halo />
      {/* valores das curvas, do lado leste, abaixo da trilha */}
      {LEVELS.map((c) => (
        <SvgMath key={`lb${c}`} x={X(leste(c)) + 2} y={YM(-0.42)} math={String(c)} fontSize={14} tone={1} halo />
      ))}
      {/* cruzamentos da trilha com as curvas e as guias até o perfil */}
      {CROSS.map((p, k) => (
        <g key={`x${k}`}>
          <line x1={X(p.x)} y1={YM(0)} x2={X(p.x)} y2={YP(p.c)} stroke={GUIDE} strokeWidth={1} strokeDasharray="3 4" />
          <circle cx={X(p.x)} cy={YM(0)} r={3} fill={toneVar(1)} />
          <circle cx={X(p.x)} cy={YP(p.c)} r={3} fill={toneVar(1)} />
        </g>
      ))}

      {/* perfil: eixos, linhas das alturas, curva */}
      <line x1={X(XR[0])} y1={YP(0)} x2={X(XR[1])} y2={YP(0)} stroke={INK} strokeWidth={1.3} />
      <line x1={X(XR[0])} y1={YP(0)} x2={X(XR[0])} y2={YP(510)} stroke={INK} strokeWidth={1.3} />
      {LEVELS.map((c) => (
        <g key={`h${c}`}>
          <line x1={X(XR[0])} y1={YP(c)} x2={X(XR[1])} y2={YP(c)} stroke={GUIDE} strokeWidth={1} strokeDasharray="5 4" />
          <SvgMath x={X(XR[0]) - 5} y={YP(c)} math={`${c}\\text{ m}`} anchor="end" fontSize={13} />
        </g>
      ))}
      <SvgMath x={X(XR[0]) - 5} y={YP(500)} math="500\text{ m}" anchor="end" fontSize={13} />
      <line x1={X(XR[0]) - 3} y1={YP(500)} x2={X(XR[0])} y2={YP(500)} stroke={INK} strokeWidth={1.3} />
      {tri && (
        <g>
          <polygon points={tri.map((p) => p.join(',')).join(' ')} fill={toneVar(3)} fillOpacity={0.2} stroke={toneVar(3)} strokeWidth={2} />
        </g>
      )}
      <polyline points={perfil} fill="none" stroke={toneVar(2)} strokeWidth={2.4} />
      {ticks.map((t) => (
        <g key={`t${t}`}>
          <line x1={X(t)} y1={YP(0)} x2={X(t)} y2={YP(0) + 4} stroke={INK} strokeWidth={1.2} />
          <SvgMath x={X(t)} y={YP(0) + 15} math={t < 0 ? `-${-t}` : String(t)} fontSize={13} />
        </g>
      ))}
      <SvgMath x={X(XR[1])} y={YP(0) + 32} math="x\ (\text{km})" anchor="end" fontSize={14} />
      <SvgMath x={X(-1.6)} y={YP(0) + 32} math="\text{oeste}" fontSize={14} />
      <SvgMath x={X(2.6)} y={YP(0) + 32} math="\text{leste}" fontSize={14} />

      {/* quem anda pela trilha: a guia vertical fica embaixo do título do perfil */}
      <line x1={X(xw)} y1={YM(0)} x2={X(xw)} y2={YP(zw)} stroke={toneVar(3)} strokeWidth={1.4} strokeDasharray="2 3" />

      {/* títulos dos dois painéis (por cima das guias) */}
      <SvgMath x={PAD_L} y={MAP_TOP - 13} math="\text{mapa (vista de cima)}" anchor="start" fontSize={15} />
      <SvgMath x={PAD_L} y={PROF_TOP - 22} math="\text{perfil da trilha: altitude em cada ponto}" anchor="start" fontSize={15} halo />

      <circle cx={X(xw)} cy={YM(0)} r={6} fill={toneVar(3)} stroke="var(--mv-paper)" strokeWidth={2} />
      <circle cx={X(xw)} cy={YP(zw)} r={6} fill={toneVar(3)} stroke="var(--mv-paper)" strokeWidth={2} />
    </svg>
  );

  let texto;
  if (T.kind === 'degrau') {
    const dm = T.d * 1000;
    const g = 100 / dm;
    texto = (
      <>
        <p className={shared.formula}>
          Entre as curvas de <Formula math={`${T.low.c}`} /> m e de <Formula math={`${T.high.c}`} /> m.
        </p>
        <p className={shared.formula}>
          Distância entre elas, na trilha: <Formula math={`d \\approx ${Math.round(dm)}\\text{ m}`} />.
        </p>
        <p className={shared.formula}>
          Subida média nesse trecho:{' '}
          <Formula math={`\\dfrac{100\\text{ m}}{${Math.round(dm)}\\text{ m}} \\approx ${numTex(g, 2)}`} />, ou
          seja, cerca de <Formula math={`${Math.round(g * 100)}\\%`} />.
        </p>
      </>
    );
  } else if (T.kind === 'topo') {
    texto = (
      <p className={shared.formula}>
        Entre as duas curvas de 400 m, sem nenhuma outra curva no meio. O mapa só diz que a altitude aqui
        passa de 400 m; o cume, marcado no mapa, tem 500 m. A figura não calcula subida média neste trecho.
      </p>
    );
  } else {
    texto = (
      <p className={shared.formula}>
        Fora da curva de 100 m: a altitude aqui fica abaixo de 100 m, e o mapa não mostra mais detalhes.
      </p>
    );
  }

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: '0 0 0.75rem'}}>
        {svg}
        {caption && <figcaption className={shared.caption} style={{textAlign: 'center'}}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          Posição na trilha: <Formula math={`x = ${numTex(xw, 2)}\\text{ km}`} />, altitude{' '}
          <Formula math={`\\approx ${Math.round(zw)}\\text{ m}`} />.
        </p>
        {texto}
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Andar pela trilha: <strong>x = {numText(xw, 2)} km</strong>
          </span>
          <input
            type="range"
            min={XR[0]}
            max={XR[1]}
            step={0.02}
            value={xw}
            onChange={(e) => setXw(Number(e.target.value))}
            aria-label="Posição na trilha, em km"
          />
        </label>
      </div>
    </div>
  );
}
