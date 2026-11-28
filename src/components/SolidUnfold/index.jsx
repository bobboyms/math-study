import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// A casca de um sólido aberta sobre a mesa (planificação), em movimento.
//
// Tudo é calculado em 3D e projetado com uma perspectiva oblíqua que não
// deforma o plano da frente (z = 0): o que termina nesse plano aparece no
// tamanho e na forma de verdade. Por isso a planificação final é medida
// exata (retângulos de verdade, setor de verdade), e não um desenho à parte.
//
// kind="box": a caixa a × b × c (largura, altura, profundidade). A face da
//   frente fica parada; as de cima, de baixo e dos lados giram em volta das
//   arestas dela até deitar no plano da frente; a de trás vem presa à da
//   direita. Faces iguais têm o mesmo tom: são três pares.
// kind="cylinder": a parede é cortada na linha de trás e se abre sem esticar.
//   Cada quadro é um pedaço de cilindro mais largo, com a mesma borda de
//   comprimento 2πr, tangente ao plano da frente na linha da frente; no fim,
//   o raio é infinito e a parede é um retângulo de 2πr por h. Depois as
//   tampas giram para cima e para baixo, presas num ponto da borda.
//   `top={false}`: sem tampa (caixa d'água).
// kind="cone": a casca é cortada numa geratriz e se abre. Cada quadro é um
//   cone com a mesma geratriz g e a mesma borda 2πr, cada vez mais achatado;
//   no fim ele é plano: um setor de raio g. O círculo inteiro de raio g fica
//   tracejado, para comparar o setor com ele (a fração r/g). Só a casca
//   lateral: a base não entra na animação.

const STRIPS = 48;

function proj(view, [x, y, z]) {
  const {S, X0, Y0, qc, qs} = view;
  return [X0 + S * (x - qc * z), Y0 - S * (y - qs * z)];
}

const pathOf = (view, list, close = true) =>
  list
    .map((p, i) => {
      const [X, Y] = proj(view, p);
      return `${i === 0 ? 'M' : 'L'} ${X.toFixed(1)} ${Y.toFixed(1)}`;
    })
    .join(' ') + (close ? ' Z' : '');

// Linha 3D em pedaços: atrás do eixo (z < limite) tracejada, na frente cheia.
function DepthLine({view, points, tone, width = 2, back = 0}) {
  const runs = [];
  let cur = null;
  points.forEach((p) => {
    const hidden = p[2] < back - 1e-6;
    if (!cur || cur.hidden !== hidden) {
      if (cur) cur.pts.push(p);
      cur = {hidden, pts: cur ? [cur.pts[cur.pts.length - 1], p] : [p]};
      runs.push(cur);
    } else cur.pts.push(p);
  });
  const color = tone ? `var(--mv-tone-${tone})` : 'var(--ifm-font-color-base)';
  return runs.map((run, i) => (
    <path
      key={i}
      d={pathOf(view, run.pts, false)}
      fill="none"
      stroke={color}
      strokeWidth={run.hidden ? 1.2 : width}
      strokeDasharray={run.hidden ? '5 4' : undefined}
      opacity={run.hidden ? 0.6 : 1}
      strokeLinejoin="round"
    />
  ));
}

function Face({view, points, tone, opacity = 0.22}) {
  const d = pathOf(view, points);
  const color = `var(--mv-tone-${tone})`;
  return (
    <g>
      <path d={d} fill="var(--mv-paper)" />
      <path d={d} fill={color} fillOpacity={opacity} stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
    </g>
  );
}

function arrowHead(x, y, dx, dy, size = 6) {
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const bx = x - ux * size;
  const by = y - uy * size;
  const nx = -uy * size * 0.5;
  const ny = ux * size * 0.5;
  return `M ${x} ${y} L ${bx + nx} ${by + ny} L ${bx - nx} ${by - ny} Z`;
}

// Cota entre dois pontos da tela, com setas nas duas pontas.
function Dim({from, to, tone = 0}) {
  const color = tone ? `var(--mv-tone-${tone})` : 'var(--ifm-font-color-base)';
  const [x1, y1] = from;
  const [x2, y2] = to;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={1.3} />
      <path d={arrowHead(x1, y1, x1 - x2, y1 - y2)} fill={color} />
      <path d={arrowHead(x2, y2, x2 - x1, y2 - y1)} fill={color} />
    </g>
  );
}

// --------------------------------------------------------------------------
// Caixa

function boxScene(a, b, c, alpha, delta) {
  const sa = Math.sin(alpha);
  const ca = Math.cos(alpha);
  const front = [[0, 0, 0], [a, 0, 0], [a, b, 0], [0, b, 0]];
  const top = [[0, b, 0], [a, b, 0], [a, b + c * sa, -c * ca], [0, b + c * sa, -c * ca]];
  const bottom = [[0, 0, 0], [a, 0, 0], [a, -c * sa, -c * ca], [0, -c * sa, -c * ca]];
  const left = [[0, 0, 0], [0, b, 0], [-c * sa, b, -c * ca], [-c * sa, 0, -c * ca]];
  const right = [[a, 0, 0], [a, b, 0], [a + c * sa, b, -c * ca], [a + c * sa, 0, -c * ca]];
  // A de trás está presa à aresta de fora da face da direita e gira junto com
  // ela, mais um giro próprio (delta) até deitar.
  const hx = a + c * sa;
  const hz = -c * ca;
  const ang = alpha + delta;
  const dx = Math.sin(ang);
  const dz = -Math.cos(ang);
  const back = [[hx, 0, hz], [hx, b, hz], [hx + a * dx, b, hz + a * dz], [hx + a * dx, 0, hz + a * dz]];
  return [
    {key: 'back', pts: back, tone: 1, label: `${a} \\times ${b}`},
    {key: 'top', pts: top, tone: 2, label: `${a} \\times ${c}`},
    {key: 'bottom', pts: bottom, tone: 2, label: `${a} \\times ${c}`},
    {key: 'left', pts: left, tone: 3, label: `${c} \\times ${b}`},
    {key: 'right', pts: right, tone: 3, label: `${c} \\times ${b}`},
    {key: 'front', pts: front, tone: 1, label: `${a} \\times ${b}`},
  ];
}

function BoxUnfold({a, b, c, t, done}) {
  const alpha = (Math.PI / 2) * stage(t, 0.5, 2.4);
  const delta = -(Math.PI / 2) * (1 - stage(t, 2.5, 3.4));
  const S = 27;
  const view = {S, qc: 0.42, qs: 0.32, X0: 0, Y0: 0};
  // Caixa de enquadramento da planificação: x de −c a 2a + c, y de −c a b + c.
  const W = Math.round(S * (2 * a + 2 * c) + 40);
  const H = Math.round(S * (b + 2 * c) + 40);
  view.X0 = 20 + S * c;
  view.Y0 = 20 + S * (b + c);
  const faces = boxScene(a, b, c, alpha, delta)
    .map((f) => ({...f, depth: f.pts.reduce((s, p) => s + p[2], 0) / 4}))
    .sort((f, g) => f.depth - g.depth);
  const center = (pts) => proj(view, pts.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4, s[2] + p[2] / 4], [0, 0, 0]));
  return {
    W,
    H,
    svg: (
      <g>
        {faces.map((f) => (
          <Face key={f.key} view={view} points={f.pts} tone={f.tone} opacity={0.2} />
        ))}
        {done &&
          faces.map((f) => {
            const [X, Y] = center(f.pts);
            return <SvgMath key={`l-${f.key}`} x={X} y={Y} math={f.label} tone={f.tone} fontSize={13} />;
          })}
      </g>
    ),
  };
}

// --------------------------------------------------------------------------
// Cilindro

function CylinderUnfold({r, h, t, done, top, labels}) {
  const p = stage(t, 0.4, 2.6);
  const beta = (Math.PI / 2) * stage(t, 2.7, 3.6);
  // Escala: a planificação tem largura 2πr e altura h + 2r (ou h + r sem tampa,
  // com folga). Cabe em ~330 px de largura e ~300 px de altura.
  const netW = 2 * Math.PI * r;
  const netH = h + 2 * r + (top ? 2 * r : 0.4 * r);
  const S = Math.min(330 / netW, 280 / netH);
  const W = Math.round(S * netW + 90);
  const H = Math.round(S * netH + 40);
  const view = {S, qc: 0, qs: 0.3, X0: 30 + (S * netW) / 2, Y0: 20 + S * (h + (top ? 2 * r : 0.4 * r))};

  // Parede: a borda de comprimento 2πr numa curva de curvatura κ = (1 − p)/r.
  const kappa = (1 - p) / r;
  const sheet = (s, y) => {
    if (kappa < 1e-6) return [s, y, r];
    const th = s * kappa;
    return [Math.sin(th) / kappa, y, r - (1 - Math.cos(th)) / kappa];
  };
  const strips = [];
  for (let i = 0; i < STRIPS; i += 1) {
    const s0 = -Math.PI * r + (2 * Math.PI * r * i) / STRIPS;
    const s1 = -Math.PI * r + (2 * Math.PI * r * (i + 1)) / STRIPS;
    const pts = [sheet(s0, 0), sheet(s1, 0), sheet(s1, h), sheet(s0, h)];
    strips.push({pts, depth: (pts[0][2] + pts[1][2]) / 2});
  }
  strips.sort((m, n) => m.depth - n.depth);
  const edge = (y) => Array.from({length: 97}, (_, i) => sheet(-Math.PI * r + (2 * Math.PI * r * i) / 96, y));

  // Tampas: presas no ponto da frente da borda (0, y, r), giram β em volta da
  // reta tangente ali, até ficar em pé no plano da frente.
  const disc = (yHinge, dirUp) => {
    const sb = Math.sin(beta);
    const cb = Math.cos(beta);
    return Array.from({length: 65}, (_, i) => {
      const ph = (2 * Math.PI * i) / 64;
      const u = r * Math.cos(ph);
      const v = r + r * Math.sin(ph); // distância a partir da dobradiça
      return [u, yHinge + dirUp * v * sb, r - v * cb];
    });
  };
  const bottomDisc = disc(0, -1);
  const topDisc = disc(h, 1);

  const P = (pt) => proj(view, pt);
  const [rxL, ryB] = P([-Math.PI * r, 0, r]);
  const [rxR] = P([Math.PI * r, 0, r]);
  const [, ryT] = P([0, h, r]);
  const dimY = ryB - Math.min(0.18 * h, 0.35) * S;

  return {
    W,
    H,
    svg: (
      <g>
        {/* tampa de baixo, atrás da parede enquanto deitada */}
        <path d={pathOf(view, bottomDisc)} fill="var(--mv-paper)" />
        <path d={pathOf(view, bottomDisc)} fill="var(--mv-tone-2)" fillOpacity={0.25} stroke="var(--mv-tone-2)" strokeWidth={1.6} />
        {strips.map((st, i) => (
          <path key={i} d={pathOf(view, st.pts)} fill="var(--mv-tone-1)" fillOpacity={0.16} stroke="none" />
        ))}
        <DepthLine view={view} points={edge(0)} tone={1} back={kappa < 1e-6 ? -1 : 0} />
        {/* a borda de cima é vista de cima: inteira à mostra */}
        <DepthLine view={view} points={edge(h)} tone={1} back={-1e9} />
        {/* as duas bordas do corte: tracejadas enquanto estão atrás */}
        <DepthLine view={view} points={[sheet(-Math.PI * r, 0), sheet(-Math.PI * r, h)]} tone={1} back={kappa < 1e-6 ? -1 : 0} />
        <DepthLine view={view} points={[sheet(Math.PI * r, 0), sheet(Math.PI * r, h)]} tone={1} back={kappa < 1e-6 ? -1 : 0} />
        {top && (
          <g>
            <path d={pathOf(view, topDisc)} fill="var(--mv-paper)" />
            <path d={pathOf(view, topDisc)} fill="var(--mv-tone-2)" fillOpacity={0.25} stroke="var(--mv-tone-2)" strokeWidth={1.6} />
          </g>
        )}
        {done && (
          <g>
            <Dim from={[rxL + 2, dimY]} to={[rxR - 2, dimY]} tone={1} />
            <SvgMath x={(rxL + rxR) / 2 - (S * Math.PI * r) / 2} y={dimY - 13} math={labels.width} tone={1} fontSize={14} halo />
            <Dim from={[rxR + 14, ryT]} to={[rxR + 14, ryB]} tone={3} />
            <SvgMath x={rxR + 22} y={(ryT + ryB) / 2} math={labels.height} anchor="start" tone={3} fontSize={14} halo />
            {(() => {
              const [bx, by] = P([0, -r, r]);
              return <SvgMath x={bx} y={by} math={labels.disc} tone={2} fontSize={13} />;
            })()}
            {top &&
              (() => {
                const [tx, ty] = P([0, h + r, r]);
                return <SvgMath x={tx} y={ty} math={labels.disc} tone={2} fontSize={13} />;
              })()}
          </g>
        )}
      </g>
    ),
  };
}

// --------------------------------------------------------------------------
// Cone

function ConeUnfold({r, g, t, done, labels}) {
  const p = stage(t, 0.4, 3.0);
  const s0 = r / g;
  const beta0 = Math.asin(s0);
  const sig = s0 + (1 - s0) * p; // seno do meio-ângulo do cone
  const cb = Math.sqrt(Math.max(0, 1 - sig * sig));
  const rho = g * sig; // raio da borda do cone deste quadro
  // Base local: e = geratriz da frente (para baixo, no plano z = 0),
  // n = para trás. Eixo u, w1 e w2 completam a base do cone.
  const gamma = -beta0 * (1 - p); // giro de vista: no começo, eixo na vertical
  const rotX = ([x, y, z]) => [x, y * Math.cos(gamma) - z * Math.sin(gamma), y * Math.sin(gamma) + z * Math.cos(gamma)];
  const e = [0, -1, 0];
  const n = [0, 0, -1];
  const add = (...vs) => vs.reduce((s, v) => [s[0] + v[0], s[1] + v[1], s[2] + v[2]], [0, 0, 0]);
  const mul = (k, v) => [k * v[0], k * v[1], k * v[2]];
  const u = add(mul(cb, e), mul(sig, n));
  const w1 = add(mul(sig, e), mul(-cb, n));
  const w2 = [1, 0, 0];
  // Ponto à distância tt do vértice, na geratriz de arco s (medido na borda,
  // a partir da geratriz da frente).
  const point = (tt, s) => {
    const psi = s / rho;
    const dir = add(mul(cb, u), mul(sig * Math.cos(psi), w1), mul(sig * Math.sin(psi), w2));
    return rotX(mul(tt, dir));
  };

  // Enquadramento: cabe o círculo inteiro de raio g, tracejado no fim.
  const S = 270 / (2 * g);
  const view = {S, qc: 0, qs: 0.3, X0: 40 + S * g, Y0: 14 + S * g};
  const W = Math.round(2 * S * g + 80);
  const H = Math.round(2 * S * g + 44);
  const arcLen = 2 * Math.PI * r;
  const tris = [];
  for (let i = 0; i < STRIPS; i += 1) {
    const a0 = -arcLen / 2 + (arcLen * i) / STRIPS;
    const a1 = -arcLen / 2 + (arcLen * (i + 1)) / STRIPS;
    const pts = [[0, 0, 0], point(g, a0), point(g, a1)];
    tris.push({pts, depth: (pts[1][2] + pts[2][2]) / 2});
  }
  tris.sort((m, q) => m.depth - q.depth);
  const rim = Array.from({length: 97}, (_, i) => point(g, -arcLen / 2 + (arcLen * i) / 96));
  const P = (pt) => proj(view, pt);
  const [ax, ay] = P([0, 0, 0]);
  const ghost = Array.from({length: 97}, (_, i) => {
    const ph = (2 * Math.PI * i) / 96;
    return [g * Math.cos(ph), g * Math.sin(ph), 0];
  });
  const cutL = point(g, -arcLen / 2);
  const [lx, ly] = P(cutL);
  const [mx, my] = P(point(g, 0));

  return {
    W,
    H,
    svg: (
      <g>
        {done && <path d={pathOf(view, ghost)} fill="none" stroke="var(--mv-guide)" strokeWidth={1.2} strokeDasharray="5 4" />}
        {tris.map((tr, i) => (
          <path key={i} d={pathOf(view, tr.pts)} fill="var(--mv-tone-2)" fillOpacity={0.14} stroke="none" />
        ))}
        <DepthLine view={view} points={rim} tone={2} back={p > 0.999 ? -1 : -1e-3} width={2.5} />
        {/* as duas bordas do corte: tracejadas enquanto estão atrás */}
        {[-arcLen / 2, arcLen / 2].map((s) => (
          <DepthLine
            key={s}
            view={view}
            points={Array.from({length: 11}, (_, i) => point((g * i) / 10, s))}
            tone={2}
            width={1.6}
            back={p > 0.999 ? -1 : -1e-3}
          />
        ))}
        <circle cx={ax} cy={ay} r={3} fill="var(--ifm-font-color-base)" />
        {done && (
          <g>
            <SvgMath x={(ax + lx) / 2 - 4} y={(ay + ly) / 2 - 22} math={labels.slant} tone={2} fontSize={15} />
            <SvgMath x={mx} y={my - 26} math={labels.arc} tone={2} fontSize={14} />
            <SvgMath x={ax} y={ay - 22} math="\text{vértice}" fontSize={13} />
          </g>
        )}
      </g>
    ),
  };
}

// --------------------------------------------------------------------------

export default function SolidUnfold({
  kind = 'cylinder',
  a = 4,
  b = 3,
  c = 2,
  r = 1,
  h = 2,
  g = 5,
  top = true,
  labels = {},
  caption,
  button = 'Abrir de novo',
}) {
  const duration = kind === 'box' ? 3.8 : kind === 'cone' ? 3.4 : 4;
  const {ref, t, play} = useAnimation({duration});
  const done = t >= duration - 1e-6;
  const lab = {
    width: '2\\pi r',
    height: 'h',
    disc: '\\pi r^2',
    slant: 'g',
    arc: '\\text{arco} = 2\\pi r',
    ...labels,
  };
  const scene =
    kind === 'box'
      ? BoxUnfold({a, b, c, t, done})
      : kind === 'cone'
        ? ConeUnfold({r, g, t, done, labels: lab})
        : CylinderUnfold({r, h, t, done, top, labels: lab});

  return (
    <div className={shared.wrapper} data-explorer={`solid-unfold-${kind}`}>
      <figure ref={ref} className={geo.figure}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${scene.W} ${scene.H}`}
          style={{maxWidth: `${scene.W}px`}}
          role="img"
          aria-label={caption || 'A casca de um sólido sendo aberta sobre a mesa.'}
        >
          {scene.svg}
        </svg>
        {caption && <figcaption className={geo.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          {button}
        </button>
      </div>
    </div>
  );
}
