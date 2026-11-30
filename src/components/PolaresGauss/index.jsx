import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import styles from '../LinearGridMorph/styles.module.css';
import {gaussI, num, toneVar} from '../PolaresPonto/polares';

// Lição 9.46. O sanduíche da integral de Gauss. O fundo é o sino
// e^{-(x² + y²)} visto de cima (mais escuro = mais alto). O quadrado
// [−a, a] × [−a, a] (tom 1) fica entre o disco de raio a (tom 3), que cabe
// dentro dele, e o disco de raio a√2 (tom 2), que passa pelos cantos. O painel
// escreve as três integrais do sino: disco de dentro ≤ quadrado ≤ disco de fora.

const W = 320;
const H = 320;
const LIM = 4.4;

export default function PolaresGauss({initial = 1, caption, explorer = 'polares-gauss'}) {
  const [a, setA] = useState(initial);
  const u = (W - 24) / (2 * LIM);
  const P = (p) => [W / 2 + p[0] * u, H / 2 - p[1] * u];
  const O = P([0, 0]);
  const I = gaussI(a);
  const lo = Math.PI * (1 - Math.exp(-a * a));
  const hi = Math.PI * (1 - Math.exp(-2 * a * a));
  const stops = Array.from({length: 11}, (_, i) => {
    const r = (i / 10) * LIM;
    return {off: i / 10, op: 0.75 * Math.exp(-r * r)};
  });
  const gid = `${explorer}-sino`;
  const sq = P([-a, a]);

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure className={styles.figure}>
        <svg className={styles.svg} viewBox={`0 0 ${W} ${H}`} style={{maxWidth: `${W}px`}} role="img" aria-label={caption ?? 'Quadrado entre dois discos'}>
          <defs>
            <radialGradient id={gid} cx={O[0]} cy={O[1]} r={LIM * u} gradientUnits="userSpaceOnUse">
              {stops.map((s) => (
                <stop key={s.off} offset={s.off} style={{stopColor: 'var(--mv-tone-1)', stopOpacity: s.op}} />
              ))}
            </radialGradient>
          </defs>
          <circle cx={O[0]} cy={O[1]} r={LIM * u} fill={`url(#${gid})`} />
          <line x1={8} y1={O[1]} x2={W - 8} y2={O[1]} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.1} />
          <line x1={O[0]} y1={H - 8} x2={O[0]} y2={8} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.1} />
          <circle cx={O[0]} cy={O[1]} r={a * Math.SQRT2 * u} fill="none" stroke={toneVar(2)} strokeWidth={2.4} />
          <rect x={sq[0]} y={sq[1]} width={2 * a * u} height={2 * a * u} fill="none" stroke={toneVar(1)} strokeWidth={2.6} />
          <circle cx={O[0]} cy={O[1]} r={a * u} fill="none" stroke={toneVar(3)} strokeWidth={2.4} strokeDasharray="6 4" />
          <SvgMath x={P([a, 0])[0] + 6} y={O[1] + 12} anchor="start" math="a" fontSize={13} halo space={30} />
          <SvgMath x={P([-a, 0])[0] - 6} y={O[1] + 12} anchor="end" math="-a" fontSize={13} halo space={30} />
          <SvgMath x={W - 12} y={O[1] - 12} anchor="end" math="x" fontSize={14} space={30} />
          <SvgMath x={O[0] + 10} y={14} anchor="start" math="y" fontSize={14} space={30} />
        </svg>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Meio lado do quadrado: <strong>a = {String(a).replace('.', ',')}</strong>
          </span>
          <input type="range" min={0.5} max={3} step={0.25} value={a} onChange={(e) => setA(Number(e.target.value))} aria-label="Meio lado a do quadrado" />
        </label>
      </div>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <span className={styles.col3}>Disco de raio a</span>: <Formula math={`\\pi\\,(1 - e^{-a^2}) \\approx ${num(lo, 4)}`} />
        </p>
        <p className={shared.formula}>
          <span className={styles.col1}>Quadrado</span>: <Formula math={`\\Big(\\int_{-a}^{a} e^{-x^2}\\,dx\\Big)^2 \\approx ${num(I, 4)}^2 \\approx ${num(I * I, 4)}`} />
        </p>
        <p className={shared.formula}>
          <span className={styles.col2}>Disco de raio a√2</span>: <Formula math={`\\pi\\,(1 - e^{-2a^2}) \\approx ${num(hi, 4)}`} />
        </p>
        <p className={shared.formula}>
          Para comparar: <Formula math="\pi \approx 3{,}1416" /> e <Formula math="\sqrt{\pi} \approx 1{,}7725" />.
        </p>
      </div>
    </div>
  );
}
