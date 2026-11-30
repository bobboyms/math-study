import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import styles from '../LinearGridMorph/styles.module.css';
import {num, numText, sectorPath, toneVar} from '../PolaresPonto/polares';

// Lição 9.46. O radar meteorológico no centro de um disco de raio 4 km. As
// células do radar são retângulos polares: anéis de largura Δr = 4/n e setores
// de Δθ = 2π/m. Cada célula é pintada pela chuva no centro dela, f(r) = 16 − r²
// milímetros (mais forte = mais chuva).
//
// mode="pergunta": n = 4 anéis e m = 8 setores; as células A (de 0 a 1 km) e
//   B (de 3 a 4 km), no mesmo setor, ficam contornadas.
// mode="soma": deslizante do número de anéis (com m = 2n setores, no mínimo 8)
//   e painel com as duas somas: com o fator r (a área da célula) e sem ele.

const RAIO = 4;
const chuva = (r) => 16 - r * r;

export default function PolaresRadar({mode = 'pergunta', initial = 4, exact, caption, explorer = 'polares-radar'}) {
  const [n, setN] = useState(initial);
  const soma = mode === 'soma';
  const m = Math.max(8, 2 * n);
  const dr = RAIO / n;
  const dt = (2 * Math.PI) / m;

  const W = 320;
  const H = 320;
  const u = (W - 40) / (2 * RAIO);
  const P = (p) => [W / 2 + p[0] * u, H / 2 - p[1] * u];

  const cells = [];
  for (let i = 0; i < n; i += 1) {
    const rm = (i + 0.5) * dr;
    const op = 0.08 + 0.72 * (chuva(rm) / 16);
    for (let j = 0; j < m; j += 1) {
      cells.push({i, j, d: sectorPath(P, i * dr, (i + 1) * dr, j * dt, (j + 1) * dt, 10), op});
    }
  }
  let comR = 0;
  let semR = 0;
  for (let i = 0; i < n; i += 1) {
    const rm = (i + 0.5) * dr;
    comR += chuva(rm) * rm * dr * dt * m;
    semR += chuva(rm) * dr * dt * m;
  }
  const areaA = 0.5 * dr * dr * dt;
  const areaB = 0.5 * (RAIO * RAIO - (RAIO - dr) ** 2) * dt;
  const textColor = 'var(--ifm-color-emphasis-800)';
  const lab = (r, t) => P([r * Math.cos(t), r * Math.sin(t)]);

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure className={styles.figure}>
        <svg className={styles.svg} viewBox={`0 0 ${W} ${H}`} style={{maxWidth: `${W}px`}} role="img" aria-label={caption ?? 'Células do radar meteorológico'}>
          {cells.map((c) => (
            <path key={`${c.i}-${c.j}`} d={c.d} fill="var(--mv-tone-1)" fillOpacity={c.op} stroke="var(--mv-paper)" strokeWidth={n > 8 ? 0.4 : 1} />
          ))}
          {Array.from({length: m}, (_, j) => {
            const e = P([RAIO * Math.cos(j * dt), RAIO * Math.sin(j * dt)]);
            return <line key={`s${j}`} x1={P([0, 0])[0]} y1={P([0, 0])[1]} x2={e[0]} y2={e[1]} stroke="var(--ifm-color-emphasis-700)" strokeWidth={n > 8 ? 0.5 : 0.9} strokeOpacity={0.7} />;
          })}
          {Array.from({length: n}, (_, i) => (
            <circle key={`a${i}`} cx={P([0, 0])[0]} cy={P([0, 0])[1]} r={(i + 1) * dr * u} fill="none" stroke="var(--ifm-color-emphasis-700)" strokeWidth={n > 8 ? 0.5 : 0.9} strokeOpacity={0.7} />
          ))}
          <circle cx={P([0, 0])[0]} cy={P([0, 0])[1]} r={RAIO * u} fill="none" stroke="var(--ifm-color-emphasis-700)" strokeWidth={1.4} />
          <line x1={8} y1={P([0, 0])[1]} x2={W - 8} y2={P([0, 0])[1]} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1} strokeOpacity={0.8} />
          <line x1={P([0, 0])[0]} y1={H - 8} x2={P([0, 0])[0]} y2={8} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1} strokeOpacity={0.8} />
          {!soma && (
            <>
              <path d={sectorPath(P, 0, 1, 0, Math.PI / 4, 16)} fill="none" stroke={toneVar(2)} strokeWidth={2.6} />
              <path d={sectorPath(P, 3, 4, 0, Math.PI / 4, 16)} fill="none" stroke={toneVar(2)} strokeWidth={2.6} />
              <SvgMath x={lab(0.7, Math.PI / 6)[0]} y={lab(0.7, Math.PI / 6)[1]} math="A" tone={2} fontSize={14} halo space={30} />
              <SvgMath x={lab(3.5, Math.PI / 8)[0]} y={lab(3.5, Math.PI / 8)[1]} math="B" tone={2} fontSize={14} halo space={30} />
            </>
          )}
          {[1, 2, 3, 4].map((r) => (
            <SvgMath key={r} x={P([0, -r])[0] - 8} y={P([0, -r])[1] + 1} anchor="end" math={`${r}`} fontSize={11} halo space={20} />
          ))}
          <rect x={P([0, 0])[0] - 4} y={P([0, 0])[1] - 4} width={8} height={8} fill="var(--ifm-color-emphasis-900)" />
          <text x={P([0, -RAIO])[0] - 22} y={H - 4} fontSize={11} fill={textColor} textAnchor="end">
            km
          </text>
        </svg>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
      {soma && (
        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              Anéis: <strong>n = {n}</strong> (Δr = {numText(dr, 3)} km), setores: <strong>{m}</strong>
            </span>
            <input type="range" min={1} max={16} step={1} value={n} onChange={(e) => setN(Number(e.target.value))} aria-label="Número de anéis" />
          </label>
        </div>
      )}
      <div className={shared.readout} aria-live="polite">
        {soma ? (
          <>
            <p className={shared.formula}>
              <span className={styles.col1}>Com o r</span>:{' '}
              <Formula math={`\\sum f(\\bar{r}_i)\\,\\bar{r}_i\\,\\Delta r\\,\\Delta\\theta \\approx ${num(comR, 2)}`} />
            </p>
            <p className={shared.formula}>
              <span className={styles.col2}>Sem o r</span>: <Formula math={`\\sum f(\\bar{r}_i)\\,\\Delta r\\,\\Delta\\theta \\approx ${num(semR, 2)}`} />
            </p>
            {exact && (
              <p className={shared.formula}>
                <span className={styles.col3}>Integral</span>: <Formula math={exact} />
              </p>
            )}
            <p>
              Célula de dentro: {numText(areaA, 4)} km². Célula da borda: {numText(areaB, 4)} km².
            </p>
          </>
        ) : (
          <p>
            A planilha trata A e B do mesmo jeito: as duas têm 1 km de largura e <Formula math="\frac{\pi}{4}" /> de abertura.
          </p>
        )}
      </div>
    </div>
  );
}
