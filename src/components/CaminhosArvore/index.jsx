import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import styles from './styles.module.css';

// Árvore de dependências da regra da cadeia com vários caminhos (lição 9.34).
//
// Os nós são as quantidades (t, x, y, T...), e cada seta liga uma quantidade a
// outra que depende dela, com a derivada daquela ligação escrita em cima. A
// animação manda um “sinal” (uma bolinha) da entrada até a saída, um caminho
// de cada vez: o caminho 1 no tom 1, o caminho 2 no tom 2. Quando um caminho
// termina, o painel escreve o produto das derivadas ao longo dele; no fim, a
// soma dos caminhos (tom 3). O quadro final mostra todos os caminhos acesos e
// a soma escrita.
//
// Com mais de um alvo (`targets`), botões escolhem qual derivada calcular
// (por exemplo ∂T/∂s ou ∂T/∂t), e cada escolha anima os caminhos dela.
//
// Coordenadas dos nós em unidades do viewBox (`width` × `height`).

const toneVar = (t) => (t ? `var(--mv-tone-${t})` : 'var(--mv-guide)');
const PD = 1.3; // duração da viagem por um caminho (s)
const GAP = 0.3; // pausa entre caminhos (s)
const SUM = 0.8; // etapa da soma (s)

function along(pts, frac) {
  // ponto a uma fração `frac` do comprimento da poligonal `pts`
  const lens = [];
  let total = 0;
  for (let k = 1; k < pts.length; k += 1) {
    const l = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    lens.push(l);
    total += l;
  }
  let d = Math.max(0, Math.min(1, frac)) * total;
  for (let k = 0; k < lens.length; k += 1) {
    if (d <= lens[k] || k === lens.length - 1) {
      const r = lens[k] ? Math.min(1, d / lens[k]) : 1;
      return {seg: k, r, p: [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * r, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * r]};
    }
    d -= lens[k];
  }
  return {seg: lens.length - 1, r: 1, p: pts[pts.length - 1]};
}

export default function CaminhosArvore({
  nodes,
  edges,
  targets,
  width = 460,
  height = 230,
  nodeRadius = 20,
  headers = [],
  initial = 0,
  caption,
  explorer = 'caminhos-arvore',
  ariaLabel = 'Árvore de dependências com as derivadas de cada ligação',
}) {
  const [which, setWhich] = useState(initial);
  const target = targets[which];
  const nPaths = target.paths.length;
  const duration = nPaths * (PD + GAP) + SUM;
  const {ref, t, play, playing} = useAnimation({duration});

  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const NR = nodeRadius;

  // progresso de cada caminho (0 a 1) e se a soma já apareceu
  const prog = target.paths.map((_, k) => ease((t - k * (PD + GAP)) / PD));
  const done = prog.map((p) => p >= 1);
  const sumOn = t >= nPaths * (PD + GAP) + 0.15;

  // em quais caminhos do alvo cada seta aparece
  const usesOf = (from, to) =>
    target.paths
      .map((p, k) => ({k, idx: p.nodes.findIndex((id, q) => id === from && p.nodes[q + 1] === to)}))
      .filter((u) => u.idx >= 0);

  const textColor = 'var(--ifm-color-emphasis-800)';

  // ---------- setas
  const edgeEls = edges.map((e) => {
    const A = byId[e.from].at;
    const B = byId[e.to].at;
    const dx = B[0] - A[0];
    const dy = B[1] - A[1];
    const L = Math.hypot(dx, dy);
    const ux = dx / L;
    const uy = dy / L;
    const a = [A[0] + ux * NR, A[1] + uy * NR];
    const b = [B[0] - ux * (NR + 2), B[1] - uy * (NR + 2)];
    const head = 9;
    const uses = usesOf(e.from, e.to);
    const lit = uses.filter((u) => prog[u.k] > 0);
    const highlights = lit.map((u, q) => {
      const p = target.paths[u.k];
      const pts = p.nodes.map((id) => byId[id].at);
      const pos = along(pts, prog[u.k]);
      // quanto desta seta o sinal já percorreu
      let r = 0;
      if (pos.seg > u.idx) r = 1;
      else if (pos.seg === u.idx) r = pos.r;
      if (r <= 0) return null;
      const off = (q - (lit.length - 1) / 2) * 4.5;
      const ox = -uy * off;
      const oy = ux * off;
      const end = [A[0] + dx * r, A[1] + dy * r];
      // a linha acesa vai de a até o ponto do sinal (sem passar da ponta)
      const tip = r >= 1 ? [b[0] - ux * head * 0.8, b[1] - uy * head * 0.8] : end;
      const startInside = Math.hypot(tip[0] - A[0], tip[1] - A[1]) > NR;
      return (
        <g key={`h${u.k}`}>
          {startInside && (
            <line x1={a[0] + ox} y1={a[1] + oy} x2={tip[0] + ox} y2={tip[1] + oy} stroke={toneVar(p.tone)} strokeWidth={3.2} strokeLinecap="round" />
          )}
          {r >= 1 && (
            <path
              d={`M ${b[0] + ox} ${b[1] + oy} L ${b[0] - ux * head - uy * head * 0.5 + ox} ${b[1] - uy * head + ux * head * 0.5 + oy} L ${b[0] - ux * head + uy * head * 0.5 + ox} ${b[1] - uy * head - ux * head * 0.5 + oy} Z`}
              fill={toneVar(p.tone)}
            />
          )}
        </g>
      );
    });
    const at = e.at ?? 0.5;
    const side = e.side ?? -1;
    const dist = e.dist ?? 26;
    const lab = [A[0] + dx * at - uy * side * dist, A[1] + dy * at + ux * side * dist];
    const fullyLit = uses.length === 1 && lit.length === 1 && done[uses[0].k];
    const labTone = fullyLit ? target.paths[uses[0].k].tone : undefined;
    const muted = e.muted || byId[e.from].muted;
    return {
      lines: (
        <g key={`${e.from}-${e.to}`}>
          <line
            x1={a[0]}
            y1={a[1]}
            x2={b[0] - ux * head * 0.6}
            y2={b[1] - uy * head * 0.6}
            stroke="var(--mv-guide)"
            strokeWidth={1.4}
            strokeDasharray={muted ? '5 4' : undefined}
          />
          <path
            d={`M ${b[0]} ${b[1]} L ${b[0] - ux * head - uy * head * 0.45} ${b[1] - uy * head + ux * head * 0.45} L ${b[0] - ux * head + uy * head * 0.45} ${b[1] - uy * head - ux * head * 0.45} Z`}
            fill="var(--mv-guide)"
          />
          {highlights}
        </g>
      ),
      label: e.label ? (
        <SvgMath
          key={`l${e.from}-${e.to}`}
          x={lab[0]}
          y={lab[1]}
          math={e.label}
          fontSize={e.fontSize ?? 13.5}
          tone={labTone}
          halo
          space={e.space ?? 130}
        />
      ) : null,
    };
  });

  // ---------- nós
  const startId = target.paths[0].nodes[0];
  const endId = target.paths[0].nodes[target.paths[0].nodes.length - 1];
  const nodeTone = (id) => {
    if (id === endId && sumOn) return 3;
    if (id === startId && prog[0] > 0) return 3;
    const k = target.paths.findIndex((p, q) => prog[q] > 0 && p.nodes.slice(1, -1).includes(id) && along(p.nodes.map((n) => byId[n].at), prog[q]).seg >= p.nodes.indexOf(id));
    return k >= 0 ? target.paths[k].tone : 0;
  };
  const nodeEls = nodes.map((n) => {
    const tone = nodeTone(n.id);
    return (
      <g key={n.id}>
        <circle
          cx={n.at[0]}
          cy={n.at[1]}
          r={NR}
          fill="var(--mv-paper)"
          stroke={tone ? toneVar(tone) : 'var(--ifm-color-emphasis-700)'}
          strokeWidth={tone ? 2.6 : 1.5}
          strokeDasharray={n.muted ? '4 3' : undefined}
        />
        <SvgMath x={n.at[0]} y={n.at[1]} math={n.label} fontSize={n.fontSize ?? 17} space={2 * NR + 4} />
        {n.value && (
          <SvgMath
            x={n.at[0] + (n.valueDx ?? 0)}
            y={n.at[1] + (n.valueDy ?? NR + 14)}
            math={n.value}
            fontSize={12.5}
            space={n.valueSpace ?? 110}
            halo
          />
        )}
      </g>
    );
  });

  // ---------- sinal (bolinha) do caminho em andamento
  const pulses = target.paths.map((p, k) => {
    if (!(prog[k] > 0 && prog[k] < 1)) return null;
    const pos = along(p.nodes.map((id) => byId[id].at), prog[k]);
    return <circle key={`p${k}`} cx={pos.p[0]} cy={pos.p[1]} r={6.5} fill={toneVar(p.tone)} stroke="var(--mv-paper)" strokeWidth={1.5} />;
  });

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure className={styles.figure} ref={ref}>
        <svg className={styles.svg} viewBox={`0 0 ${width} ${height}`} style={{maxWidth: `${width}px`}} role="img" aria-label={ariaLabel}>
          {headers.map((h) => (
            <text key={h.text} x={h.x} y={h.y ?? 16} textAnchor="middle" fontSize={12.5} fill={textColor}>
              {h.text}
            </text>
          ))}
          {edgeEls.map((e) => e.lines)}
          {nodeEls}
          {edgeEls.map((e) => e.label)}
          {pulses}
        </svg>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.buttons} role="group" aria-label="Escolha a derivada e repita a animação">
        {targets.length > 1 &&
          targets.map((tg, k) => (
            <button
              key={tg.button}
              type="button"
              className={k === which ? styles.active : undefined}
              aria-pressed={k === which}
              onClick={() => {
                setWhich(k);
                play();
              }}
            >
              {tg.button}
            </button>
          ))}
        <button type="button" onClick={() => play()} disabled={playing}>
          Ver de novo
        </button>
      </div>
      <div className={shared.readout} aria-live="polite">
        {target.paths.map((p, k) => (
          <p key={k} className={done[k] ? undefined : styles.pending}>
            <span className={styles[`tone${p.tone}`]}>{p.name}:</span> <Formula math={p.term} />
          </p>
        ))}
        <p className={`${shared.formula} ${sumOn ? '' : styles.pending}`}>
          {target.resultLabel !== '' && <span className={styles.tone3}>{target.resultLabel ?? 'Soma dos caminhos'}: </span>}
          <Formula math={target.result} />
        </p>
      </div>
    </div>
  );
}
