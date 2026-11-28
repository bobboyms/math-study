import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// Uma cópia da figura gira meia volta em torno do ponto médio de um lado e se
// encaixa na original.
//
// É a construção das áreas do triângulo e do trapézio. A cópia nasce em cima
// da figura (as duas coincidem), gira 180° em torno do meio do lado escolhido
// e para encostada nela, lado com lado. As duas juntas formam um
// paralelogramo; cada uma é metade dele.
//
// Coordenadas do autor, com y para cima, como no GeoFigure. Os rótulos com
// `copy: true` são da cópia e giram com ela (o texto continua de pé); os com
// `final: true` só aparecem quando a cópia termina de encaixar.
//
// O sentido do giro (horário ou anti-horário) é escolhido sozinho: o que
// ocupa menos espaço durante o movimento.
//
// Quadro final: as duas peças encaixadas, com a fórmula embaixo.

const DURATION = 3.2;

const rot = (p, m, a) => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const x = p[0] - m[0];
  const y = p[1] - m[1];
  return [m[0] + c * x - s * y, m[1] + s * x + c * y];
};

function sweepBox(points, m, sign) {
  let xMin = Infinity;
  let xMax = -Infinity;
  let yMin = Infinity;
  let yMax = -Infinity;
  for (let i = 0; i <= 48; i += 1) {
    const a = sign * Math.PI * (i / 48);
    points.forEach((p) => {
      const [x, y] = rot(p, m, a);
      xMin = Math.min(xMin, x);
      xMax = Math.max(xMax, x);
      yMin = Math.min(yMin, y);
      yMax = Math.max(yMax, y);
    });
  }
  return [xMin, yMin, xMax, yMax];
}

export default function AreaHalfTurnCopy({
  points,
  side = 1,
  unit = 42,
  padding = 34,
  labels = [],
  segments = [],
  rights = [],
  dims = [],
  formula,
  caption,
  button = 'Girar a cópia de novo',
  ariaLabel = 'Uma cópia da figura gira meia volta em torno do ponto médio de um lado e se encaixa na original, formando um paralelogramo.',
}) {
  const {ref, t, play} = useAnimation({duration: DURATION});
  const appear = stage(t, 0.15, 0.55);
  const turn = stage(t, 0.6, DURATION - 0.15);

  const p1 = points[side];
  const p2 = points[(side + 1) % points.length];
  const m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];

  const boxCCW = sweepBox(points, m, 1);
  const boxCW = sweepBox(points, m, -1);
  const areaOf = (b) => (b[2] - b[0]) * (b[3] - b[1]);
  const sign = areaOf(boxCCW) <= areaOf(boxCW) ? 1 : -1;
  const box = sign > 0 ? boxCCW : boxCW;

  // Enquadramento: a varredura da cópia, a original e os rótulos.
  const extra = [];
  labels.forEach((l) => extra.push(l.copy ? rot(l.at, m, sign * Math.PI) : l.at));
  segments.forEach((s) => extra.push(s.from, s.to));
  dims.forEach((d) => extra.push(d.from, d.to));
  const xMin = Math.min(box[0], ...extra.map((p) => p[0]));
  const yMin = Math.min(box[1], ...extra.map((p) => p[1]), ...dims.map((d) => Math.min(d.from[1], d.to[1]) - (d.offset ?? 0.6)));
  const xMax = Math.max(box[2], ...extra.map((p) => p[0]));
  const yMax = Math.max(box[3], ...extra.map((p) => p[1]));

  const W = padding * 2 + (xMax - xMin) * unit;
  const H = padding * 2 + (yMax - yMin) * unit;
  const P = ([x, y]) => [padding + (x - xMin) * unit, padding + (yMax - y) * unit];
  const path = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'} ${P(p).join(' ')}`).join(' ') + ' Z';

  const angle = sign * Math.PI * turn;
  const copy = points.map((p) => rot(p, m, angle));
  const done = t >= DURATION - 1e-6;
  const [mx, my] = P(m);

  return (
    <div className={shared.wrapper} data-explorer="area-half-turn-copy">
      <figure ref={ref} className={geo.figure}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label={ariaLabel}
        >
          <path d={path(points)} style={{fill: 'var(--mv-tone-1)', fillOpacity: 'var(--mv-fill-opacity)', stroke: 'var(--mv-tone-1)', strokeWidth: 2, strokeLinejoin: 'round'}} />

          {segments.filter((s) => !s.final || done).map((s, i) => {
            const a = P(s.from);
            const b = P(s.to);
            return (
              <line key={`s${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]}
                stroke={s.tone ? `var(--mv-tone-${s.tone})` : 'var(--ifm-color-emphasis-600)'}
                strokeWidth={s.tone ? 2 : 1.5} strokeDasharray={s.dashed ? '6 4' : undefined} />
            );
          })}
          {rights.map((r, i) => {
            // Quadradinho do ângulo reto: `at` é o vértice, `from` e `to`
            // indicam as duas direções.
            const v = P(r.at);
            const u1 = P(r.from);
            const u2 = P(r.to);
            const n1 = Math.hypot(u1[0] - v[0], u1[1] - v[1]) || 1;
            const n2 = Math.hypot(u2[0] - v[0], u2[1] - v[1]) || 1;
            const k = 11;
            const a = [v[0] + ((u1[0] - v[0]) / n1) * k, v[1] + ((u1[1] - v[1]) / n1) * k];
            const c = [v[0] + ((u2[0] - v[0]) / n2) * k, v[1] + ((u2[1] - v[1]) / n2) * k];
            const b = [a[0] + c[0] - v[0], a[1] + c[1] - v[1]];
            return <path key={`r${i}`} d={`M ${a.join(' ')} L ${b.join(' ')} L ${c.join(' ')}`} fill="none" stroke="var(--mv-tone-3)" strokeWidth={1.6} />;
          })}

          {appear > 0 && (
            <path d={path(copy)} opacity={appear}
              style={{fill: 'var(--mv-tone-2)', fillOpacity: 0.26, stroke: 'var(--mv-tone-2)', strokeWidth: 2, strokeLinejoin: 'round'}} />
          )}

          {/* centro do giro: o ponto médio do lado */}
          {appear > 0 && !done && <circle cx={mx} cy={my} r={4} fill="var(--ifm-font-color-base)" />}

          {dims.filter((d) => !d.final || done).map((d, i) => {
            const off = d.offset ?? 0.6;
            const a = P([d.from[0], d.from[1] - off]);
            const b = P([d.to[0], d.to[1] - off]);
            const t1 = P(d.from);
            const t2 = P(d.to);
            return (
              <g key={`d${i}`}>
                <line x1={t1[0]} y1={t1[1]} x2={a[0]} y2={a[1]} stroke="var(--ifm-color-emphasis-500)" strokeWidth={1} />
                <line x1={t2[0]} y1={t2[1]} x2={b[0]} y2={b[1]} stroke="var(--ifm-color-emphasis-500)" strokeWidth={1} />
                <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="var(--ifm-color-emphasis-700)" strokeWidth={1.3} />
                <path d={`M ${a[0]} ${a[1]} l 6 -4 l 0 8 Z`} fill="var(--ifm-color-emphasis-700)" />
                <path d={`M ${b[0]} ${b[1]} l -6 -4 l 0 8 Z`} fill="var(--ifm-color-emphasis-700)" />
                <SvgMath x={(a[0] + b[0]) / 2} y={a[1] + 15} math={d.label} fontSize={15} tone={d.tone} halo />
              </g>
            );
          })}

          {labels.map((l, i) => {
            if (l.final && !done) return null;
            if (l.copy && appear <= 0) return null;
            const at = l.copy ? rot(l.at, m, angle) : l.at;
            const [x, y] = P(at);
            return (
              <g key={`l${i}`} opacity={l.copy ? appear : 1}>
                <SvgMath x={x + (l.dx ?? 0)} y={y + (l.dy ?? 0)} math={l.math} tone={l.tone} fontSize={l.fontSize ?? 15} anchor={l.anchor} halo />
              </g>
            );
          })}
        </svg>
        {caption && <figcaption className={geo.caption}>{caption}</figcaption>}
      </figure>
      {formula && (
        <div className={shared.formula} style={{textAlign: 'center', minHeight: '2.2em'}}>
          {done && <Formula math={formula} />}
        </div>
      )}
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          {button}
        </button>
      </div>
    </div>
  );
}
