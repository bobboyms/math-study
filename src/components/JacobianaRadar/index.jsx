import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import styles from '../LinearGridMorph/styles.module.css';
import {num, numText, toneVar} from '../JacobianaTabela/matriz';
import {TH0, apply, radar} from '../JacobianaLupa/mapas';

// O radar da lição 9.36. À esquerda, a tela do controlador: o radar na
// origem, os anéis de 10 em 10 km e o avião no ângulo θ (cosseno 0,8 e seno
// 0,6). À direita, uma lupa em volta do avião: a mancha verde é o conjunto
// das posições compatíveis com erros de até 0,1 km na distância e 0,01 rad no
// ângulo. O deslizante muda a distância do avião, e a mancha alarga de lado.
//
// mode="pergunta": a bolinha vazada é a próxima leitura (r + 0,1; θ + 0,01),
// com um “?”.
// mode="resposta": as duas colunas da jacobiana vezes os passos (tom 1 e 2) e
// a previsão J(0,1; 0,01), comparada com a conta exata.

const DR = 0.1;
const DT = 0.01;

function Arrow({P, from, to, tone, width = 2.6, dashed = false}) {
  const a = P(from);
  const b = P(to);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (len < 4) return null;
  const ux = (b[0] - a[0]) / len;
  const uy = (b[1] - a[1]) / len;
  const h = Math.min(10, len * 0.45);
  const e = [b[0] - ux * h * 0.8, b[1] - uy * h * 0.8];
  const bx = b[0] - ux * h;
  const by = b[1] - uy * h;
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={toneVar(tone)} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? '5 4' : undefined} />
      <path d={`M ${b[0]} ${b[1]} L ${bx - uy * h * 0.5} ${by + ux * h * 0.5} L ${bx + uy * h * 0.5} ${by - ux * h * 0.5} Z`} fill={toneVar(tone)} />
    </g>
  );
}

export default function JacobianaRadar({mode = 'pergunta', initialR = 10, caption, label = 'Tela do radar e lupa em volta do avião'}) {
  const [r, setR] = useState(initialR);
  const resposta = mode === 'resposta';
  const P0 = radar.F([r, TH0]);
  const J = radar.J([r, TH0]);

  // ---------- tela do radar
  const SW = 340;
  const SH = 290;
  const pad = 22;
  const win = [-4, 46, -4, 37];
  const u = (SW - 2 * pad) / (win[1] - win[0]);
  const PS = (p) => [pad + (p[0] - win[0]) * u, SH - pad - (p[1] - win[2]) * u];
  const origin = PS([0, 0]);
  const rings = [10, 20, 30, 40, 50];
  const ray = PS([55 * Math.cos(TH0), 55 * Math.sin(TH0)]);
  const plane = PS(P0);
  const arcR = 7;
  const arcEnd = PS([arcR * Math.cos(TH0), arcR * Math.sin(TH0)]);

  // ---------- lupa
  const LW = 290;
  const LH = 290;
  const half = 0.45;
  const lu = (LW / 2 - 14) / half;
  const PL = (p) => [LW / 2 + (p[0] - P0[0]) * lu, LH / 2 - (p[1] - P0[1]) * lu];
  const patch = [];
  const K = 30;
  for (let i = 0; i <= K; i += 1) patch.push(radar.F([r - DR, TH0 - DT + (2 * DT * i) / K]));
  for (let i = 0; i <= K; i += 1) patch.push(radar.F([r + DR, TH0 + DT - (2 * DT * i) / K]));
  const patchD = `M ${patch.map((p) => PL(p).map((c) => c.toFixed(1)).join(' ')).join(' L ')} Z`;
  // grade de 0,1 km alinhada aos eixos da tela
  const gl = [];
  const x0 = Math.ceil((P0[0] - half) * 10) / 10;
  const y0 = Math.ceil((P0[1] - half) * 10) / 10;
  for (let x = x0; x <= P0[0] + half + 1e-9; x += 0.1) gl.push({x});
  for (let y = y0; y <= P0[1] + half + 1e-9; y += 0.1) gl.push({y});
  const next = radar.F([r + DR, TH0 + DT]);
  const colR = apply(J, [DR, 0]);
  const colT = apply(J, [0, DT]);
  const pred = [P0[0] + colR[0] + colT[0], P0[1] + colR[1] + colT[1]];
  const rayA = PL([P0[0] - 2 * Math.cos(TH0), P0[1] - 2 * Math.sin(TH0)]);
  const rayB = PL([P0[0] + 2 * Math.cos(TH0), P0[1] + 2 * Math.sin(TH0)]);
  const across = 2 * DT * r;

  const pairTex = (p, d = 3) => {
    const x = num(p[0], d);
    const y = num(p[1], d);
    const sep = x.includes('{,}') || y.includes('{,}') ? ';\\ ' : ',\\ ';
    return `(${x}${sep}${y})`;
  };
  const textColor = 'var(--ifm-color-emphasis-800)';
  const labelLeft = plane[0] > SW - 110;

  return (
    <div className={shared.wrapper} data-explorer="jacobiana-radar">
      <figure className={styles.figure}>
        <div className={styles.row}>
          <svg className={styles.svg} viewBox={`0 0 ${SW} ${SH}`} style={{maxWidth: `${SW}px`}} role="img" aria-label={label}>
            <defs>
              <clipPath id={`radar-${mode}`}>
                <rect x={pad - 6} y={8} width={SW - 2 * pad + 12} height={SH - pad - 2} />
              </clipPath>
            </defs>
            <g clipPath={`url(#radar-${mode})`}>
              {rings.map((rr) => (
                <circle key={rr} cx={origin[0]} cy={origin[1]} r={rr * u} fill="none" stroke="var(--mv-guide)" strokeWidth={1} strokeDasharray="3 4" />
              ))}
              <line x1={origin[0]} y1={origin[1]} x2={ray[0]} y2={ray[1]} stroke="var(--mv-guide)" strokeWidth={1.3} strokeDasharray="6 4" />
            </g>
            <line x1={PS([win[0], 0])[0]} y1={origin[1]} x2={PS([win[1], 0])[0]} y2={origin[1]} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.3} />
            <line x1={origin[0]} y1={PS([0, win[2]])[1]} x2={origin[0]} y2={PS([0, win[3]])[1]} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.3} />
            {rings.filter((rr) => rr <= win[1] - 3).map((rr) => (
              <SvgMath key={`l${rr}`} x={PS([rr, 0])[0]} y={origin[1] + 12} math={`${rr}`} fontSize={11} space={30} />
            ))}
            <text x={PS([win[1], 0])[0] - 2} y={origin[1] - 6} textAnchor="end" fontSize={11.5} fill={textColor}>leste (km)</text>
            <text x={origin[0] + 6} y={PS([0, win[3]])[1] + 10} fontSize={11.5} fill={textColor}>norte (km)</text>
            <path
              d={`M ${origin[0] + arcR * u} ${origin[1]} A ${arcR * u} ${arcR * u} 0 0 0 ${arcEnd[0]} ${arcEnd[1]}`}
              fill="none"
              stroke="var(--ifm-color-emphasis-700)"
              strokeWidth={1.4}
            />
            <SvgMath x={PS([9.6 * Math.cos(TH0 / 2), 9.6 * Math.sin(TH0 / 2)])[0]} y={PS([9.6 * Math.cos(TH0 / 2), 9.6 * Math.sin(TH0 / 2)])[1]} math="\theta" fontSize={13} halo space={30} />
            <rect x={origin[0] - 5} y={origin[1] - 5} width={10} height={10} fill="var(--ifm-color-emphasis-800)" />
            <text x={origin[0] + 8} y={origin[1] + 24} fontSize={11.5} fill={textColor}>radar</text>
            <circle cx={plane[0]} cy={plane[1]} r={11} fill="none" stroke="var(--ifm-color-emphasis-700)" strokeWidth={1.3} />
            <circle cx={plane[0]} cy={plane[1]} r={4.5} fill={toneVar(3)} />
            <SvgMath
              x={plane[0] + (labelLeft ? -16 : 14)}
              y={plane[1] + (labelLeft ? 18 : -14)}
              anchor={labelLeft ? 'end' : 'start'}
              math={pairTex(P0, 1)}
              fontSize={13}
              tone={3}
              halo
              space={110}
            />
          </svg>
          <svg className={styles.svg} viewBox={`0 0 ${LW} ${LH}`} style={{maxWidth: `${LW}px`}} role="img" aria-label="Lupa em volta do avião, com a mancha de incerteza">
            <defs>
              <clipPath id={`lupa-radar-${mode}`}>
                <rect x={2} y={2} width={LW - 4} height={LH - 4} rx={6} />
              </clipPath>
            </defs>
            <rect x={1} y={1} width={LW - 2} height={LH - 2} rx={6} fill="none" stroke="var(--ifm-color-emphasis-400)" />
            <g clipPath={`url(#lupa-radar-${mode})`}>
              {gl.map((g, i) =>
                g.x !== undefined ? (
                  <line key={i} x1={PL([g.x, 0])[0]} y1={0} x2={PL([g.x, 0])[0]} y2={LH} stroke="var(--ifm-color-emphasis-200)" strokeWidth={1} />
                ) : (
                  <line key={i} x1={0} y1={PL([0, g.y])[1]} x2={LW} y2={PL([0, g.y])[1]} stroke="var(--ifm-color-emphasis-200)" strokeWidth={1} />
                ),
              )}
              <line x1={rayA[0]} y1={rayA[1]} x2={rayB[0]} y2={rayB[1]} stroke="var(--mv-guide)" strokeWidth={1.3} strokeDasharray="6 4" />
              <path d={patchD} fill="var(--mv-tone-3)" fillOpacity="var(--mv-fill-opacity)" stroke={toneVar(3)} strokeWidth={1.6} />
              {resposta && (
                <>
                  <Arrow P={PL} from={P0} to={[P0[0] + colR[0], P0[1] + colR[1]]} tone={1} />
                  <Arrow P={PL} from={P0} to={[P0[0] + colT[0], P0[1] + colT[1]]} tone={2} />
                  <Arrow P={PL} from={[P0[0] + colT[0], P0[1] + colT[1]]} to={pred} tone={1} width={1.6} dashed />
                </>
              )}
              <circle cx={PL(P0)[0]} cy={PL(P0)[1]} r={4.5} fill={toneVar(3)} />
              <circle cx={PL(next)[0]} cy={PL(next)[1]} r={5} fill="var(--mv-paper)" stroke="var(--ifm-color-emphasis-800)" strokeWidth={2} />
            </g>
            <text x={10} y={18} fontSize={12} fill={textColor}>lupa</text>
            <text x={LW - 10} y={18} textAnchor="end" fontSize={11} fill={textColor}>raio do radar ↗</text>
            {!resposta && (
              <SvgMath x={PL(next)[0] + 10} y={PL(next)[1] - 12} anchor="start" math="?" fontSize={16} halo space={30} />
            )}
            {resposta && (
              <>
                <SvgMath x={PL([P0[0] + colR[0], P0[1] + colR[1]])[0] + 8} y={PL([P0[0] + colR[0], P0[1] + colR[1]])[1] + 10} anchor="start" math="\Delta r" fontSize={13} tone={1} space={50} />
                <SvgMath x={PL([P0[0] + colT[0], P0[1] + colT[1]])[0] - 8} y={PL([P0[0] + colT[0], P0[1] + colT[1]])[1] - 12} anchor="end" math="\Delta \theta" fontSize={13} tone={2} space={50} />
              </>
            )}
            <line x1={14} y1={LH - 16} x2={14 + 0.1 * lu} y2={LH - 16} stroke="var(--ifm-color-emphasis-800)" strokeWidth={2} />
            <line x1={14} y1={LH - 20} x2={14} y2={LH - 12} stroke="var(--ifm-color-emphasis-800)" strokeWidth={2} />
            <line x1={14 + 0.1 * lu} y1={LH - 20} x2={14 + 0.1 * lu} y2={LH - 12} stroke="var(--ifm-color-emphasis-800)" strokeWidth={2} />
            <SvgMath x={20 + 0.1 * lu} y={LH - 16} anchor="start" math="0{,}1\text{ km}" fontSize={11.5} halo space={70} />
          </svg>
        </div>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Distância do avião ao radar: <strong>r = {r} km</strong>
          </span>
          <input type="range" min={10} max={40} step={5} value={r} onChange={(e) => setR(Number(e.target.value))} aria-label="Distância do avião ao radar" />
        </label>
      </div>
      <div className={shared.readout} aria-live="polite">
        <p>
          Leitura: r = {r} km e θ ≈ 0,6435 rad. Na tela: <Formula math={pairTex(P0, 1)} />.
        </p>
        <p>
          <span className={styles.col3}>Mancha de incerteza</span>: {numText(2 * DR, 2)} km ao longo do raio e {numText(across, 2)} km de
          través.
        </p>
        {resposta ? (
          <>
            <p className={shared.formula}>
              <Formula
                math={`J = \\begin{bmatrix} ${num(J[0][0], 2)} & ${num(J[0][1], 2)} \\\\ ${num(J[1][0], 2)} & ${num(J[1][1], 2)} \\end{bmatrix}`}
              />
            </p>
            <p>
              <span className={styles.col1}>0,1 km a mais em r</span> desloca o ponto <span style={{whiteSpace: 'nowrap'}}><Formula math={pairTex(colR)} />,</span> que mede 0,1 km.{' '}
              <span className={styles.col2}>0,01 rad a mais em θ</span> desloca <span style={{whiteSpace: 'nowrap'}}><Formula math={pairTex(colT)} />,</span> que mede{' '}
              {numText(DT * r, 2)} km.
            </p>
            <p>
              Próxima leitura (bolinha vazada): a jacobiana prevê o deslocamento <Formula math={pairTex([colR[0] + colT[0], colR[1] + colT[1]])} />; a
              conta exata dá <Formula math={pairTex([next[0] - P0[0], next[1] - P0[1]], 4)} />.
            </p>
          </>
        ) : (
          <p>Bolinha vazada: a próxima leitura, com 0,1 km a mais na distância e 0,01 rad a mais no ângulo. Para onde ela leva o ponto?</p>
        )}
      </div>
    </div>
  );
}
