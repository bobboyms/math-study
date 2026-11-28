import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation from '../mathviz/useAnimation';

// Volume como contagem de cubinhos, em duas etapas.
//
// 1. A primeira camada cobre a base, uma fileira de cada vez: fileiras de `a`
//    cubinhos chegam pela frente até serem `b` fileiras.
// 2. As camadas se empilham, uma de cada vez, até serem `c`.
//
// A fileira ou a camada que acabou de chegar fica no segundo tom; o resto, no
// primeiro. O quadro final é o bloco inteiro, todo no primeiro tom, com as
// três arestas cotadas. Os passos são inteiros de propósito: o aluno CONTA.
//
// Projeção cavaleira, como no CubeModel: a profundidade recua para cima e para
// a direita, a 45°, encurtada pelo fator DEPTH.
//
// `highlight` pinta um cubinho do canto (o "1 L" do metro cúbico).

const DEPTH = 0.5;

// Milhar separado por espaço, como no texto das lições: 1 000. (O separador
// é trocado pelo NBSP logo abaixo, um espaço que não quebra a linha.)
const numRaw = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const PAD = {top: 26, right: 60, bottom: 40, left: 22};
const PAD_RIGHT_HL = 120; // espaço para o rótulo do cubinho destacado
const NBSP = String.fromCharCode(160);
const num = (n) => numRaw(n).replace(/\s/g, NBSP);

export default function VolumeLayerStack({
  a = 5,
  b = 3,
  c = 4,
  unit = 30,
  aLabel,
  bLabel,
  cLabel,
  item = 'cubinhos',
  highlight,
  duration,
  caption,
}) {
  // b passos para as fileiras da 1ª camada, c − 1 para as outras camadas.
  const steps = b + c - 1;
  const D = duration ?? Math.min(5, Math.max(3, steps * 0.45));
  const {ref, t, play} = useAnimation({duration: D});
  const lead = 0.3;
  const per = (D - lead - 0.3) / steps;
  const k = Math.max(0, Math.min(steps, Math.floor((t - lead) / per) + 1));
  const done = t >= D - 1e-6;

  // Estado: quantas fileiras da 1ª camada e quantas camadas.
  const rows = k <= b ? k : b;
  const layers = k <= b ? (k > 0 ? 1 : 0) : k - b + 1;
  const stage2 = k > b;

  const spanW = a * unit + DEPTH * b * unit;
  const spanH = c * unit + DEPTH * b * unit;
  const W = PAD.left + spanW + (highlight ? PAD_RIGHT_HL : PAD.right);
  const H = PAD.top + spanH + PAD.bottom;
  const ox = PAD.left;
  const oy = PAD.top + spanH;
  const P = (x, y, z) => [ox + (x + DEPTH * z) * unit, oy - (y + DEPTH * z) * unit];
  const pts = (list) => list.map((p) => P(...p).map((v) => v.toFixed(1)).join(',')).join(' ');

  // Um bloco de cubinhos [x0,x1] × [y0,y1] × [z0,z1], com a grade nas três
  // faces visíveis (frente, topo e lado direito).
  const block = (key, [x0, x1], [y0, y1], [z0, z1], tone) => {
    const color = `var(--mv-tone-${tone})`;
    const faces = [
      {k: 'f', p: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], o: 0.26},
      {k: 't', p: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], o: 0.4},
      {k: 's', p: [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], o: 0.14},
    ];
    const lines = [];
    for (let x = x0 + 1; x < x1; x += 1) {
      lines.push([[x, y0, z0], [x, y1, z0]]);
      lines.push([[x, y1, z0], [x, y1, z1]]);
    }
    for (let y = y0 + 1; y < y1; y += 1) {
      lines.push([[x0, y, z0], [x1, y, z0]]);
      lines.push([[x1, y, z0], [x1, y, z1]]);
    }
    for (let z = z0 + 1; z < z1; z += 1) {
      lines.push([[x0, y1, z], [x1, y1, z]]);
      lines.push([[x1, y0, z], [x1, y1, z]]);
    }
    return (
      <g key={key}>
        {faces.map((f) => (
          <g key={f.k}>
            <polygon points={pts(f.p)} fill="var(--mv-paper)" />
            <polygon points={pts(f.p)} fill={color} fillOpacity={f.o} stroke={color} strokeWidth={1.6} strokeLinejoin="round" />
          </g>
        ))}
        {lines.map(([p, q], i) => {
          const [x1p, y1p] = P(...p);
          const [x2p, y2p] = P(...q);
          return <line key={i} x1={x1p} y1={y1p} x2={x2p} y2={y2p} stroke={color} strokeWidth={0.8} opacity={0.75} />;
        })}
      </g>
    );
  };

  const pieces = [];
  if (done) {
    pieces.push(block('all', [0, a], [0, c], [0, b], 1));
  } else if (k > 0) {
    if (!stage2) {
      // fileiras chegando pela frente: as de trás já estão no lugar
      if (rows > 1) pieces.push(block('old', [0, a], [0, 1], [b - rows + 1, b], 1));
      pieces.push(block('new', [0, a], [0, 1], [b - rows, b - rows + 1], done ? 1 : 2));
    } else {
      pieces.push(block('old', [0, a], [0, layers - 1], [0, b], 1));
      pieces.push(block('new', [0, a], [layers - 1, layers], [0, b], done ? 1 : 2));
    }
  }

  // Contorno tracejado do bloco final: o aluno vê aonde a contagem vai chegar.
  const ghostEdges = [
    [[0, 0, 0], [a, 0, 0]], [[a, 0, 0], [a, c, 0]], [[a, c, 0], [0, c, 0]], [[0, c, 0], [0, 0, 0]],
    [[0, c, 0], [0, c, b]], [[a, c, 0], [a, c, b]], [[a, 0, 0], [a, 0, b]],
    [[0, c, b], [a, c, b]], [[a, c, b], [a, 0, b]],
  ];

  const hl = highlight && done;
  const count = stage2 ? `${layers} ${layers === 1 ? 'camada' : 'camadas'} de ${num(a * b)} = ${num(layers * a * b)} ${item}` : `${rows} ${rows === 1 ? 'fileira' : 'fileiras'} de ${a} = ${num(rows * a)} ${item}`;
  const finalText = `Uma camada tem ${a} × ${b} = ${num(a * b)} ${item}. São ${c} camadas: ${num(a * b)} × ${c} = ${num(a * b * c)} ${item}.`;

  // Cotas das três arestas.
  const [ax, ay] = P(a / 2, 0, 0);
  const [bx, by] = P(a, 0, b / 2);
  const [cx, cy] = P(a, c / 2, b);

  return (
    <div className={shared.wrapper} data-explorer="volume-layer-stack">
      <figure ref={ref} className={geo.figure}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W.toFixed(0)} ${H.toFixed(0)}`}
          style={{maxWidth: `${W.toFixed(0)}px`}}
          role="img"
          aria-label={`Bloco de ${a} por ${b} por ${c} cubinhos montado em camadas: ${a * b * c} cubinhos.`}
        >
          {ghostEdges.map(([p, q], i) => {
            const [x1p, y1p] = P(...p);
            const [x2p, y2p] = P(...q);
            return <line key={i} x1={x1p} y1={y1p} x2={x2p} y2={y2p} stroke="var(--mv-guide)" strokeWidth={1.1} strokeDasharray="4 4" />;
          })}
          {pieces}
          {hl && block('hl', [a - 1, a], [c - 1, c], [0, 1], 2)}
          {hl && highlight.label && (() => {
            // Rótulo fora do bloco, à direita, ligado ao cubinho por uma linha.
            const [hx, hy] = P(a, c - 0.5, 0.5);
            const [ex] = P(a, c, b);
            return (
              <g>
                <line x1={hx} y1={hy} x2={ex + 14} y2={hy} stroke="var(--mv-tone-2)" strokeWidth={1.2} />
                <SvgMath x={ex + 18} y={hy} math={highlight.label} anchor="start" tone={2} fontSize={13} halo />
              </g>
            );
          })()}

          {done && (
            <g>
              <SvgMath x={ax} y={ay + 18} math={aLabel ?? String(a)} fontSize={14} />
              <SvgMath x={bx + 8} y={by + 8} math={bLabel ?? String(b)} anchor="start" fontSize={14} />
              {!hl && <SvgMath x={cx + 8} y={cy} math={cLabel ?? String(c)} anchor="start" fontSize={14} />}
              {hl && (() => {
                const [qx, qy] = P(a, c * 0.3, b);
                return <SvgMath x={qx + 8} y={qy} math={cLabel ?? String(c)} anchor="start" fontSize={14} />;
              })()}
            </g>
          )}
        </svg>
        <figcaption className={geo.caption}>{caption}</figcaption>
      </figure>
      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p>{done ? finalText : k === 0 ? 'A base vazia.' : count}</p>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Empilhar de novo
        </button>
      </div>
    </div>
  );
}
