import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import styles from '../LinearGridMorph/styles.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import {arcPts, num, numText, sectorPath, toneVar} from '../PolaresPonto/polares';

// Lição 9.46. Uma célula polar (setor de anel) em volta do ponto r = 2,
// θ = π/2 encolhe. À esquerda, o plano com a célula no tamanho real; à
// direita, uma lupa que acompanha a célula e a mostra sempre do mesmo tamanho
// na tela. Os arcos de dentro e de fora (tom 2) ficam cada vez mais parecidos,
// e a célula vira quase um retângulo de lados Δr (tom 1) e r Δθ.
//
// A animação vai do tamanho 1 (Δr = 2, Δθ = π/2) ao tamanho 6 (Δr = 0,0625,
// Δθ = π/64), dividindo os dois lados por 2 a cada passo; depois o deslizante
// escolhe o tamanho.

const R0 = 2;
const T0 = Math.PI / 2;
const sizes = Array.from({length: 6}, (_, i) => ({dr: 2 / 2 ** i, dt: Math.PI / 2 / 2 ** i}));
const DUR = 5;

export default function PolaresCelula({caption, explorer = 'polares-celula'}) {
  const [manual, setManual] = useState(null);
  const {ref, t, play, playing} = useAnimation({duration: DUR, onFrame: () => setManual(null)});
  // tamanho contínuo s de 0 a 5 (animação) ou inteiro (deslizante)
  const s = manual ?? 5 * ease(t / DUR);
  const dr = 2 / 2 ** s;
  const dt = Math.PI / 2 / 2 ** s;
  const r1 = R0 - dr / 2;
  const r2 = R0 + dr / 2;
  const ta = T0 - dt / 2;
  const tb = T0 + dt / 2;

  // plano inteiro
  const W = 260;
  const H = 260;
  const u = (W - 30) / 6.4;
  const Pp = (p) => [W / 2 + p[0] * u, H - 40 - p[1] * u];
  // lupa: centro no ponto (0, 2), escala tal que a célula ocupe ~150 px
  const LW = 260;
  const LH = 260;
  const span = Math.max(dr, R0 * dt) * 1.0;
  const lu = 150 / span;
  const c = [0, R0];
  const Pl = (p) => [LW / 2 + (p[0] - c[0]) * lu, LH / 2 + 8 - (p[1] - c[1]) * lu];

  const inner = r1 * dt;
  const outer = r2 * dt;
  const area = 0.5 * (r2 * r2 - r1 * r1) * dt;
  const textColor = 'var(--ifm-color-emphasis-800)';

  // pontos para rótulos na lupa
  const rightSide = Pl([((r1 + r2) / 2) * Math.cos(ta), ((r1 + r2) / 2) * Math.sin(ta)]);
  const topMid = Pl([0, r2]);
  const botMid = Pl([0, r1]);

  return (
    <div className={shared.wrapper} data-explorer={explorer} ref={ref}>
      <figure className={styles.figure}>
        <div className={styles.row}>
          <svg className={styles.svg} viewBox={`0 0 ${W} ${H}`} style={{maxWidth: `${W}px`}} role="img" aria-label="A célula polar no plano">
            {[1, 2, 3].map((r) => (
              <circle key={r} cx={Pp([0, 0])[0]} cy={Pp([0, 0])[1]} r={r * u} fill="none" stroke="var(--mv-guide)" strokeWidth={0.8} strokeDasharray="3 4" />
            ))}
            <line x1={10} y1={Pp([0, 0])[1]} x2={W - 10} y2={Pp([0, 0])[1]} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.3} />
            <line x1={Pp([0, 0])[0]} y1={H - 10} x2={Pp([0, 0])[0]} y2={10} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.3} />
            {[1, 2, 3].map((r) => (
              <SvgMath key={r} x={Pp([r, 0])[0] + 6} y={Pp([0, 0])[1] + 11} math={`${r}`} fontSize={11} space={20} />
            ))}
            <path d={sectorPath(Pp, r1, r2, ta, tb, 60)} fill="var(--mv-tone-1)" fillOpacity={0.35} stroke={toneVar(1)} strokeWidth={1.6} />
            <circle cx={Pp(c)[0]} cy={Pp(c)[1]} r={Math.max(12, dr * u * 0.9)} fill="none" stroke="var(--ifm-color-emphasis-700)" strokeWidth={1.2} strokeDasharray="4 3" />
            <circle cx={Pp(c)[0]} cy={Pp(c)[1]} r={2} fill="var(--ifm-color-emphasis-900)" />
            <text x={10} y={18} fontSize={11.5} fill={textColor}>
              plano (x, y)
            </text>
          </svg>
          <svg className={styles.svg} viewBox={`0 0 ${LW} ${LH}`} style={{maxWidth: `${LW}px`}} role="img" aria-label="Lupa sobre a célula polar">
            <defs>
              <clipPath id={`${explorer}-lupa`}>
                <rect x={2} y={2} width={LW - 4} height={LH - 4} rx={6} />
              </clipPath>
            </defs>
            <rect x={1} y={1} width={LW - 2} height={LH - 2} rx={6} fill="none" stroke="var(--ifm-color-emphasis-400)" />
            <g clipPath={`url(#${explorer}-lupa)`}>
              <path d={sectorPath(Pl, r1, r2, ta, tb, 80)} fill="var(--mv-tone-1)" fillOpacity="var(--mv-fill-opacity)" stroke="none" />
              <path d={arcPts(Pl, r2, ta, tb, 80)} fill="none" stroke={toneVar(2)} strokeWidth={2.6} />
              <path d={arcPts(Pl, r1, ta, tb, 80)} fill="none" stroke={toneVar(2)} strokeWidth={2.6} />
              {[ta, tb].map((tt) => {
                const a = Pl([r1 * Math.cos(tt), r1 * Math.sin(tt)]);
                const b = Pl([r2 * Math.cos(tt), r2 * Math.sin(tt)]);
                return <line key={tt} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={toneVar(1)} strokeWidth={2.6} />;
              })}
            </g>
            <SvgMath x={topMid[0]} y={Math.max(16, topMid[1] - 16)} math={`r_2\\,\\Delta\\theta \\approx ${num(outer, 4)}`} tone={2} fontSize={12.5} halo space={200} />
            <SvgMath x={botMid[0]} y={botMid[1] - 16} math={`r_1\\,\\Delta\\theta \\approx ${num(inner, 4)}`} tone={2} fontSize={12.5} halo space={200} />
            <SvgMath x={Math.min(LW - 8, rightSide[0] + 8)} y={rightSide[1]} anchor={rightSide[0] + 8 > LW - 60 ? 'end' : 'start'} math="\Delta r" tone={1} fontSize={13} halo space={60} />
            <text x={10} y={LH - 8} fontSize={11.5} fill={textColor}>
              lupa (o círculo tracejado da esquerda)
            </text>
          </svg>
        </div>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Tamanho da célula: <strong>Δr = {numText(dr, 4)}, Δθ = π/{numText(2 * 2 ** s, 1)}</strong>
          </span>
          <input
            type="range"
            min={0}
            max={5}
            step={1}
            value={Math.round(s)}
            onChange={(e) => setManual(Number(e.target.value))}
            aria-label="Tamanho da célula"
            disabled={playing}
          />
        </label>
        <div className={shared.buttons}>
          <button type="button" onClick={() => play()}>
            Ver de novo
          </button>
        </div>
      </div>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          Arco de fora dividido pelo de dentro: <Formula math={`\\frac{r_2\\,\\Delta\\theta}{r_1\\,\\Delta\\theta} = \\frac{r_2}{r_1} \\approx ${num(r2 / r1, 3)}`} />
        </p>
        <p className={shared.formula}>
          Área da célula: <Formula math={`\\tfrac{1}{2}(r_2^2 - r_1^2)\\,\\Delta\\theta = \\bar{r}\\,\\Delta r\\,\\Delta\\theta \\approx ${num(area, 4)}`} /> (com <Formula math="\bar{r} = 2" />, o raio do meio)
        </p>
        <p className={shared.formula}>
          Sem o r: <Formula math={`\\Delta r \\times \\Delta\\theta \\approx ${num(dr * dt, 4)}`} />, a metade da área em todos os tamanhos.
        </p>
      </div>
    </div>
  );
}
