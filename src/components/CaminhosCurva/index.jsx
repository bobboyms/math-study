import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import styles from '../CaminhosArvore/styles.module.css';

// Curva parametrizada (lição 9.34): a rota de um drone como (x(t), y(t)), uma
// conta para cada coordenada. Duas rotas: a reta do drone A da lição 7.33,
// (1 + 2t, 2 + t), e uma rota curva, (1 + 2t, 2 + 2t − t²/2). O ponto anda na
// entrada da figura; depois o deslizante escolhe o instante t. A seta laranja
// é o vetor velocidade (x'(t), y'(t)), desenhado com o tamanho do deslocamento
// de um segundo, e as duas linhas tracejadas são as suas componentes: quanto
// x anda e quanto y anda por segundo, naquele instante.

const ROUTES = {
  reta: {
    button: 'Reta (lição 7.33)',
    tex: 'P(t) = (1 + 2t,\\ 2 + t)',
    P: (t) => [1 + 2 * t, 2 + t],
    V: () => [2, 1],
    texV: () => "x'(t) = 2, \\qquad y'(t) = 1",
  },
  curva: {
    button: 'Rota curva',
    tex: 'P(t) = \\left(1 + 2t,\\ 2 + 2t - \\tfrac{1}{2}t^2\\right)',
    P: (t) => [1 + 2 * t, 2 + 2 * t - 0.5 * t * t],
    V: (t) => [2, 2 - t],
    texV: () => "x'(t) = 2, \\qquad y'(t) = 2 - t",
  },
};

const num = (v, d = 2) => {
  const r = Number(v.toFixed(d));
  return String(Object.is(r, -0) ? 0 : r).replace('.', '{,}');
};
const pair = (a, b) => {
  const sa = num(a);
  const sb = num(b);
  return sa.includes(',') || sb.includes(',') ? `(${sa};\\ ${sb})` : `(${sa},\\ ${sb})`;
};

export default function CaminhosCurva({initialRoute = 'curva', tEnd = 3, caption}) {
  const [route, setRoute] = useState(initialRoute);
  const [tUser, setTUser] = useState(null);
  const {ref, t: ta, play, playing} = useAnimation({duration: 3});
  const R = ROUTES[route];
  const t = tUser ?? Math.round(ease(ta / 3) * tEnd * 10) / 10;

  const x0 = 0;
  const x1 = 11;
  const y0 = 0;
  const y1 = 7;
  const u = 38;
  const pad = 30;
  const W = 2 * pad + (x1 - x0) * u;
  const H = 2 * pad + (y1 - y0) * u;
  const X = (x) => pad + (x - x0) * u;
  const Y = (y) => pad + (y1 - y) * u;

  const sample = (a, b) => {
    const pts = [];
    for (let k = 0; k <= 80; k += 1) {
      const s = a + ((b - a) * k) / 80;
      const p = R.P(s);
      pts.push(`${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const P = R.P(t);
  const V = R.V(t);
  const tip = [P[0] + V[0], P[1] + V[1]];
  const corner = [P[0] + V[0], P[1]];
  const head = 10;
  const arrow = (from, to, tone, width = 2.6, dashed = false) => {
    const ax = X(from[0]);
    const ay = Y(from[1]);
    const bx = X(to[0]);
    const by = Y(to[1]);
    const L = Math.hypot(bx - ax, by - ay);
    if (L < 1) return null;
    const ux = (bx - ax) / L;
    const uy = (by - ay) / L;
    return (
      <g>
        <line x1={ax} y1={ay} x2={bx - ux * head * 0.7} y2={by - uy * head * 0.7} stroke={`var(--mv-tone-${tone})`} strokeWidth={width} strokeDasharray={dashed ? '5 4' : undefined} />
        {!dashed && (
          <path d={`M ${bx} ${by} L ${bx - ux * head - uy * head * 0.45} ${by - uy * head + ux * head * 0.45} L ${bx - ux * head + uy * head * 0.45} ${by - uy * head - ux * head * 0.45} Z`} fill={`var(--mv-tone-${tone})`} />
        )}
      </g>
    );
  };

  const gridX = [];
  for (let k = x0; k <= x1; k += 1) gridX.push(k);
  const gridY = [];
  for (let k = y0; k <= y1; k += 1) gridY.push(k);

  // rótulo de P(t): do lado da rota em que não estão as componentes da seta
  // (à esquerda do movimento quando o drone sobe, à direita quando desce)
  const sl = Math.hypot(V[0], V[1]) || 1;
  const sx = V[0] / sl;
  const sy = -V[1] / sl;
  const nrm = V[1] >= 0 ? [sy, -sx] : [-sy, sx];
  const lab = [nrm[0] * 22, nrm[1] * 22];
  const labAnchor = nrm[0] > 0.35 ? 'start' : nrm[0] < -0.35 ? 'end' : 'middle';

  // rótulo de y'(t): à direita da componente vertical, ou à esquerda se faltar espaço
  const vyLabelRight = X(corner[0]) + 60 < W;

  return (
    <div className={shared.wrapper} data-explorer="caminhos-curva">
      <figure className={styles.figure} ref={ref}>
        <svg className={styles.svg} viewBox={`0 0 ${W} ${H}`} style={{maxWidth: `${W}px`}} role="img" aria-label="Rota de um drone no plano, com o ponto no instante t e o vetor velocidade">
          {gridX.map((k) => (
            <line key={`gx${k}`} x1={X(k)} y1={Y(y0)} x2={X(k)} y2={Y(y1)} stroke="var(--mv-guide)" strokeOpacity={0.35} strokeWidth={1} />
          ))}
          {gridY.map((k) => (
            <line key={`gy${k}`} x1={X(x0)} y1={Y(k)} x2={X(x1)} y2={Y(k)} stroke="var(--mv-guide)" strokeOpacity={0.35} strokeWidth={1} />
          ))}
          <line x1={X(x0)} y1={Y(0)} x2={X(x1) + 12} y2={Y(0)} stroke="var(--ifm-color-emphasis-700)" strokeWidth={1.3} />
          <line x1={X(0)} y1={Y(y0)} x2={X(0)} y2={Y(y1) - 12} stroke="var(--ifm-color-emphasis-700)" strokeWidth={1.3} />
          {gridX.filter((k) => k % 2 === 0 && k > 0).map((k) => (
            <SvgMath key={`nx${k}`} x={X(k)} y={Y(0) + 14} math={String(k)} fontSize={11.5} space={30} />
          ))}
          {gridY.filter((k) => k % 2 === 0 && k > 0).map((k) => (
            <SvgMath key={`ny${k}`} x={X(0) - 10} y={Y(k)} math={String(k)} fontSize={11.5} anchor="end" space={24} />
          ))}
          <SvgMath x={X(x1) + 18} y={Y(0)} math="x" fontSize={14} space={20} />
          <SvgMath x={X(0)} y={Y(y1) - 20} math="y" fontSize={14} space={20} />
          <polyline points={sample(0, 4)} fill="none" stroke="var(--mv-guide)" strokeWidth={1.6} strokeDasharray="6 5" />
          <polyline points={sample(0, Math.max(t, 0.001))} fill="none" stroke="var(--mv-tone-1)" strokeWidth={2.8} strokeLinecap="round" />
          {[0, 1, 2, 3, 4].map((k) => {
            const q = R.P(k);
            return <circle key={`m${k}`} cx={X(q[0])} cy={Y(q[1])} r={2.6} fill="var(--mv-guide)" />;
          })}
          {arrow(P, corner, 2, 1.6, true)}
          {arrow(corner, tip, 2, 1.6, true)}
          {arrow(P, tip, 2)}
          {Math.abs(V[0]) > 0.2 && <SvgMath x={(X(P[0]) + X(corner[0])) / 2} y={Y(P[1]) + (V[1] >= 0 ? 14 : -14)} math="x'(t)" fontSize={13} tone={2} halo space={60} />}
          {Math.abs(V[1]) > 0.35 && (
            <SvgMath
              x={X(corner[0]) + (vyLabelRight ? 8 : -8)}
              y={(Y(corner[1]) + Y(tip[1])) / 2}
              math="y'(t)"
              anchor={vyLabelRight ? 'start' : 'end'}
              fontSize={13}
              tone={2}
              halo
              space={60}
            />
          )}
          <circle cx={X(P[0])} cy={Y(P[1])} r={6} fill="var(--mv-tone-1)" stroke="var(--mv-paper)" strokeWidth={1.5} />
          <SvgMath x={X(P[0]) + lab[0]} y={Y(P[1]) + lab[1]} math="P(t)" fontSize={14} tone={1} anchor={labAnchor} halo space={70} />
        </svg>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.buttons} role="group" aria-label="Escolha a rota">
        {Object.entries(ROUTES).map(([key, r]) => (
          <button
            key={key}
            type="button"
            className={key === route ? styles.active : undefined}
            aria-pressed={key === route}
            onClick={() => {
              setRoute(key);
              setTUser(null);
              play();
            }}
          >
            {r.button}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setTUser(null);
            play();
          }}
          disabled={playing}
        >
          Ver de novo
        </button>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>Instante: t = {String(t.toFixed(1)).replace('.', ',')} s</span>
          <input type="range" min={0} max={3.5} step={0.1} value={t} onChange={(e) => setTUser(Number(e.target.value))} aria-label="Instante t" />
        </label>
      </div>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={R.tex} />
        </p>
        <p className={shared.formula}>
          <span className={styles.tone1}>Posição:</span> <Formula math={`P(${num(t, 1)}) = ${pair(P[0], P[1])}`} />
        </p>
        <p className={shared.formula}>
          <span className={styles.tone2}>Velocidade:</span>{' '}
          <Formula math={`${R.texV()}, \\qquad \\text{em } t = ${num(t, 1)}\\text{: } ${pair(V[0], V[1])}`} />
        </p>
      </div>
    </div>
  );
}
