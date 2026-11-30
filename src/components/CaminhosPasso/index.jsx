import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import styles from '../CaminhosArvore/styles.module.css';

// O passo pequeno do drone (lição 9.34), visto de perto. O drone A sai de
// P = (3, 3) e, em Δt segundos, chega a Q = (3 + 2Δt, 3 + Δt). A temperatura
// do galpão é T(x, y) = 25 − 0,05[(x − 7)² + (y − 1)²]; as linhas cinza são
// curvas de mesma temperatura.
//
// A figura troca o passo inclinado por uma escada: primeiro só para leste
// (P → C, tom 1, só x muda), depois só para norte (C → Q, tom 2, só y muda).
// As duas variações de T somadas dão exatamente a variação de P a Q (tom 3),
// porque a escada começa em P e termina em Q. O painel divide cada variação
// por Δt: com Δt pequeno, as razões se aproximam de 0,8, de −0,2 e de 0,6.

const T = (x, y) => 25 - 0.05 * ((x - 7) ** 2 + (y - 1) ** 2);

const num = (v, d) => {
  const r = Number(v.toFixed(d));
  return String(Object.is(r, -0) ? 0 : r).replace('.', '{,}');
};

export default function CaminhosPasso({initial = 0.5, caption}) {
  const [dt, setDt] = useState(initial);
  const {ref, t, play, playing} = useAnimation({duration: 3});

  const x0 = 2.6;
  const x1 = 5.4;
  const y0 = 2.6;
  const y1 = 4.4;
  const u = 120;
  const pad = 26;
  const W = 2 * pad + (x1 - x0) * u;
  const H = 2 * pad + (y1 - y0) * u;
  const X = (x) => pad + (x - x0) * u;
  const Y = (y) => pad + (y1 - y) * u;

  const P = [3, 3];
  const C = [3 + 2 * dt, 3];
  const Q = [3 + 2 * dt, 3 + dt];
  const d1 = T(...C) - T(...P);
  const d2 = T(...Q) - T(...C);
  const dT = T(...Q) - T(...P);

  const s1 = stage(t, 0.1, 1.2);
  const s2 = stage(t, 1.4, 2.4);
  const s3 = stage(t, 2.5, 2.9);
  const lerp = (a, b, r) => [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r];
  const dot = s1 < 1 ? lerp(P, C, s1) : lerp(C, Q, s2);
  const moving = playing && s2 < 1;

  const head = 9;
  const arrow = (from, to, tone, r = 1, dashed = false, width = 3) => {
    if (r <= 0) return null;
    const ax = X(from[0]);
    const ay = Y(from[1]);
    const end = lerp(from, to, r);
    const bx = X(end[0]);
    const by = Y(end[1]);
    const L = Math.hypot(bx - ax, by - ay);
    if (L < 2) return null;
    const ux = (bx - ax) / L;
    const uy = (by - ay) / L;
    const withHead = r >= 1 && L > 14;
    return (
      <g>
        <line
          x1={ax}
          y1={ay}
          x2={withHead ? bx - ux * head * 0.7 : bx}
          y2={withHead ? by - uy * head * 0.7 : by}
          stroke={`var(--mv-tone-${tone})`}
          strokeWidth={width}
          strokeLinecap="round"
          strokeDasharray={dashed ? '6 5' : undefined}
        />
        {withHead && (
          <path d={`M ${bx} ${by} L ${bx - ux * head - uy * head * 0.45} ${by - uy * head + ux * head * 0.45} L ${bx - ux * head + uy * head * 0.45} ${by - uy * head - ux * head * 0.45} Z`} fill={`var(--mv-tone-${tone})`} />
        )}
      </g>
    );
  };

  // curvas de mesma temperatura (círculos em volta do aquecedor, em (7, 1))
  const levels = [23.6, 23.8, 24, 24.2, 24.4, 24.6];
  const clipId = 'caminhos-passo-clip';
  const levelEls = levels.map((c) => {
    const r = Math.sqrt((25 - c) / 0.05);
    // rótulo onde o círculo cruza a borda de cima; senão, a borda da direita
    let lab = null;
    const yt = y1 - 0.1;
    if (r > Math.abs(yt - 1)) {
      const xt = 7 - Math.sqrt(r * r - (yt - 1) ** 2);
      if (xt > x0 + 0.2 && xt < x1 - 0.25) lab = [xt, yt];
    }
    if (!lab) {
      const xr = x1 - 0.17;
      if (r > Math.abs(xr - 7)) {
        const yr = 1 + Math.sqrt(r * r - (xr - 7) ** 2);
        if (yr > y0 + 0.1 && yr < y1 - 0.1) lab = [xr, yr];
      }
    }
    // o rótulo de uma curva não pode cobrir P, C ou Q
    if (lab && [P, C, Q].some((q) => Math.hypot(q[0] - lab[0], q[1] - lab[1]) < 0.4)) lab = null;
    return (
      <g key={c}>
        <circle cx={X(7)} cy={Y(1)} r={r * u} fill="none" stroke="var(--mv-guide)" strokeWidth={c === 24 ? 1.8 : 1.1} clipPath={`url(#${clipId})`} />
        {lab && <SvgMath x={X(lab[0])} y={Y(lab[1])} math={num(c, 1)} fontSize={11} halo space={40} />}
      </g>
    );
  });

  const row = (tone, name, val, ratio, on) => (
    <tr className={on ? undefined : styles.pending}>
      <td>
        <span className={styles[`tone${tone}`]}>{name}</span>
      </td>
      <td>
        <Formula math={num(val, 5)} />
      </td>
      <td>
        <Formula math={num(ratio, 4)} />
      </td>
    </tr>
  );

  return (
    <div className={shared.wrapper} data-explorer="caminhos-passo">
      <figure className={styles.figure} ref={ref}>
        <svg className={styles.svg} viewBox={`0 0 ${W} ${H}`} style={{maxWidth: `${W}px`}} role="img" aria-label="O passo do drone de P a Q trocado por uma escada: primeiro para leste, depois para norte">
          <defs>
            <clipPath id={clipId}>
              <rect x={X(x0)} y={Y(y1)} width={(x1 - x0) * u} height={(y1 - y0) * u} />
            </clipPath>
          </defs>
          <rect x={X(x0)} y={Y(y1)} width={(x1 - x0) * u} height={(y1 - y0) * u} fill="none" stroke="var(--ifm-color-emphasis-400)" strokeWidth={1} />
          {levelEls}
          {[3, 4, 5].map((k) => (
            <SvgMath key={`x${k}`} x={X(k)} y={Y(y0) + 13} math={`${k}`} fontSize={11} space={30} />
          ))}
          <SvgMath x={X(x1) - 8} y={Y(y0) + 13} math="x" fontSize={13} space={20} />
          <SvgMath x={X(x0) - 9} y={Y(y1) + 10} math="y" fontSize={13} space={20} />
          {[3, 4].map((k) => (
            <SvgMath key={`y${k}`} x={X(x0) - 4} y={Y(k)} math={`${k}`} fontSize={11} anchor="end" space={20} />
          ))}
          {arrow(P, Q, 3, s3, true, 2.4)}
          {arrow(P, C, 1, s1)}
          {arrow(C, Q, 2, s2)}
          <circle cx={X(P[0])} cy={Y(P[1])} r={5} fill="var(--ifm-font-color-base)" />
          <SvgMath x={X(P[0]) - 8} y={Y(P[1]) + 13} math="P" fontSize={14} anchor="end" halo space={30} />
          {s2 >= 1 && (
            <>
              <circle cx={X(Q[0])} cy={Y(Q[1])} r={5} fill="var(--ifm-font-color-base)" />
              <SvgMath x={X(Q[0]) + 9} y={Y(Q[1]) - 10} math="Q" fontSize={14} anchor="start" halo space={30} />
            </>
          )}
          {s1 >= 1 && <SvgMath x={X(C[0]) + 9} y={Y(C[1]) + 12} math="C" fontSize={13} anchor="start" halo space={30} />}
          {moving && <circle cx={X(dot[0])} cy={Y(dot[1])} r={6.5} fill={s1 < 1 ? 'var(--mv-tone-1)' : 'var(--mv-tone-2)'} stroke="var(--mv-paper)" strokeWidth={1.5} />}
        </svg>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Duração do passo: Δt = {String(dt.toFixed(2)).replace('.', ',')} s (Δx = {String((2 * dt).toFixed(2)).replace('.', ',')} m para leste, Δy ={' '}
            {String(dt.toFixed(2)).replace('.', ',')} m para norte)
          </span>
          <input type="range" min={0.05} max={1} step={0.05} value={dt} onChange={(e) => setDt(Number(e.target.value))} aria-label="Duração do passo" />
        </label>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()} disabled={playing}>
          Ver de novo
        </button>
      </div>
      <div className={shared.readout} aria-live="polite">
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>trecho</th>
                <th>
                  <Formula math="\Delta z" /><br />(°C)
                </th>
                <th>
                  <Formula math="\Delta z \div \Delta t" /><br />(°C/s)
                </th>
              </tr>
            </thead>
            <tbody>
              {row(1, 'só x: P → C', d1, d1 / dt, s1 >= 1)}
              {row(2, 'só y: C → Q', d2, d2 / dt, s2 >= 1)}
              {row(3, 'soma: P → Q', dT, dT / dt, s3 >= 1)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
