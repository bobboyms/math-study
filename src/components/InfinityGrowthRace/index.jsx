import React, {useId, useRef, useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import styles from './styles.module.css';

// Hierarquia de crescimento quando x -> +infinito (licao 9.4):
// ln x (tom 3), x^2 (tom 1) e 2^x (tom 2).
// Janelas: x ate 5 (x^2 parece competir com 2^x), x ate 15 (2^x dispara e
// achata x^2 perto do chao) e x ate 30 (2^x passa de 1 bilhao e esmaga as
// outras duas na escala).

const WINDOWS = [
  {
    xMax: 5,
    btn: 'x até 5',
    xTicks: [1, 2, 3, 4, 5],
    note: 'Na janela curta (x até 5), x² compete de perto com 2ˣ: entre x = 2 e x = 4 a parábola x² chega a ficar acima de 2ˣ.',
  },
  {
    xMax: 15,
    btn: 'x até 15',
    xTicks: [3, 6, 9, 12, 15],
    note: 'Em x = 15, 2¹⁵ = 32 768 já é 145 vezes maior que 15² = 225. Na escala da exponencial, a parábola e o logaritmo ficam colados ao chão.',
  },
  {
    xMax: 30,
    btn: 'x até 30',
    xTicks: [5, 10, 15, 20, 25, 30],
    note: 'Em x = 30, 2³⁰ passa de 1 bilhão enquanto 30² = 900 e ln 30 ≈ 3,40. O quociente x² / 2ˣ cai para menos de um milionésimo.',
  },
];

const fmtBigTex = (v) => {
  if (v >= 1e9) return `${(v / 1e9).toFixed(2).replace('.', '{,}')} \\times 10^9`;
  if (v >= 1000) return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  if (Math.abs(v - Math.round(v)) < 1e-6) return String(Math.round(v));
  return v.toFixed(2).replace('.', '{,}');
};

const fmtRatioTex = (v) => {
  if (v < 0.0001) {
    const exp = Math.floor(Math.log10(v));
    const mant = (v / 10 ** exp).toFixed(1).replace('.', '{,}');
    return `${mant} \\times 10^{${exp}}`;
  }
  return v.toFixed(4).replace('.', '{,}');
};

export default function InfinityGrowthRace({initialWindow = 1, caption}) {
  const [winIdx, setWinIdx] = useState(initialWindow);
  const fromX = useRef(WINDOWS[0].xMax);
  const uid = useId().replace(/:/g, '-');
  const duration = 2.6;
  const {ref, t, play, playing} = useAnimation({duration});

  const win = WINDOWS[winIdx];
  const k = playing ? ease(t / duration) : 1;
  const x0 = fromX.current;
  const x1 = win.xMax;
  const xEnd = x0 + (x1 - x0) * k;

  const yMax = Math.pow(2, xEnd) * 1.08;

  const W = 470;
  const H = 262;
  const padL = 68;
  const padR = 24;
  const padT = 24;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const X = (x) => padL + (x / xEnd) * plotW;
  const Y = (y) => padT + ((yMax - y) / yMax) * plotH;

  const makePath = (fn, startX) => {
    const pts = [];
    const N = 130;
    for (let i = 0; i <= N; i += 1) {
      const xv = startX + ((xEnd - startX) * i) / N;
      const yv = Math.max(0, Math.min(yMax * 1.05, fn(xv)));
      pts.push(`${i === 0 ? 'M' : 'L'} ${X(xv).toFixed(1)} ${Y(yv).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  // Tres linhas horizontais de referencia no eixo y
  const topTick = Math.pow(2, Math.round(xEnd));
  const midTick = topTick / 2;

  const selectWin = (i) => {
    if (i === winIdx) return;
    fromX.current = WINDOWS[winIdx].xMax;
    setWinIdx(i);
    play();
  };

  const replay = () => {
    fromX.current = winIdx === 0 ? 2.5 : WINDOWS[0].xMax;
    play();
  };

  return (
    <div className={shared.wrapper} data-explorer="infinity-growth-race">
      <figure
        className={styles.figure}
        ref={ref}
        aria-label="Comparação de crescimento entre logaritmo, potência e exponencial"
      >
        <svg
          className={styles.svg}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Gráfico comparando ln x, x ao quadrado e 2 elevado a x conforme a janela de x aumenta"
        >
          <defs>
            <clipPath id={`igr-clip-${uid}`}>
              <rect x={padL} y={padT} width={plotW} height={plotH} />
            </clipPath>
          </defs>

          {win.xTicks
            .filter((xt) => xt <= xEnd + 0.01)
            .map((xt) => (
              <line
                key={`gx-${xt}`}
                x1={X(xt)}
                y1={padT}
                x2={X(xt)}
                y2={padT + plotH}
                stroke="var(--ifm-color-emphasis-200)"
                strokeWidth={1}
              />
            ))}

          {[midTick, topTick].map((yt, idx) => (
            <line
              key={`gy-${idx}`}
              x1={padL}
              y1={Y(yt)}
              x2={padL + plotW}
              y2={Y(yt)}
              stroke="var(--ifm-color-emphasis-200)"
              strokeWidth={1}
            />
          ))}

          {/* Eixos */}
          <line
            x1={padL}
            y1={padT + plotH}
            x2={padL + plotW + 6}
            y2={padT + plotH}
            stroke="var(--ifm-color-emphasis-600)"
            strokeWidth={1.4}
          />
          <line
            x1={padL}
            y1={padT + plotH}
            x2={padL}
            y2={padT - 6}
            stroke="var(--ifm-color-emphasis-600)"
            strokeWidth={1.4}
          />

          {win.xTicks
            .filter((xt) => xt <= xEnd + 0.01)
            .map((xt) => (
              <SvgMath
                key={`tx-${xt}`}
                x={X(xt)}
                y={padT + plotH + 16}
                math={String(xt)}
                fontSize={11}
              />
            ))}

          <SvgMath
            x={padL - 7}
            y={Y(midTick)}
            math={win.xMax === 30 && !playing ? '5{,}4 \\times 10^8' : fmtBigTex(midTick)}
            fontSize={10.5}
            anchor="end"
            space={padL - 8}
          />
          <SvgMath
            x={padL - 7}
            y={Y(topTick)}
            math={win.xMax === 30 && !playing ? '1{,}07 \\times 10^9' : fmtBigTex(topTick)}
            fontSize={10.5}
            anchor="end"
            space={padL - 8}
          />

          {/* O nome do eixo vai depois da ponta do eixo: acima dela ficam os
              pontos finais das curvas (o de ln x encosta no eixo em x até 5) */}
          <SvgMath x={padL + plotW + 9} y={padT + plotH} math="x" fontSize={12.5} anchor="start" halo />

          <g clipPath={`url(#igr-clip-${uid})`}>
            {/* Logaritmo ln x (tom 3) */}
            <path
              d={makePath((x) => Math.log(x), 1)}
              fill="none"
              stroke="var(--mv-tone-3)"
              strokeWidth={2.3}
            />
            {/* Potencia x^2 (tom 1) */}
            <path
              d={makePath((x) => x * x, 0)}
              fill="none"
              stroke="var(--mv-tone-1)"
              strokeWidth={2.4}
            />
            {/* Exponencial 2^x (tom 2) */}
            <path
              d={makePath((x) => Math.pow(2, x), 0)}
              fill="none"
              stroke="var(--mv-tone-2)"
              strokeWidth={2.6}
            />
          </g>

          {/* Pontos na borda direita x = xEnd */}
          <circle cx={X(xEnd)} cy={Y(Math.log(xEnd))} r={4.2} fill="var(--mv-tone-3)" />
          <circle cx={X(xEnd)} cy={Y(xEnd * xEnd)} r={4.5} fill="var(--mv-tone-1)" />
          <circle cx={X(xEnd)} cy={Y(Math.pow(2, xEnd))} r={5} fill="var(--mv-tone-2)" />

          {/* Legenda fixa no quadrante superior esquerdo (sempre livre de curvas) */}
          <rect
            x={padL + 12}
            y={padT + 6}
            width={168}
            height={74}
            rx={6}
            fill="var(--mv-paper)"
            fillOpacity={0.92}
            stroke="var(--ifm-color-emphasis-300)"
            strokeWidth={1}
          />
          <line x1={padL + 22} y1={padT + 22} x2={padL + 44} y2={padT + 22} stroke="var(--mv-tone-2)" strokeWidth={2.6} />
          <SvgMath x={padL + 52} y={padT + 22} math={'2^x \\text{ (exponencial)}'} fontSize={11.5} tone={2} anchor="start" space={122} />

          <line x1={padL + 22} y1={padT + 43} x2={padL + 44} y2={padT + 43} stroke="var(--mv-tone-1)" strokeWidth={2.4} />
          <SvgMath x={padL + 52} y={padT + 43} math={'x^2 \\text{ (potência)}'} fontSize={11.5} tone={1} anchor="start" space={122} />

          <line x1={padL + 22} y1={padT + 64} x2={padL + 44} y2={padT + 64} stroke="var(--mv-tone-3)" strokeWidth={2.3} />
          <SvgMath x={padL + 52} y={padT + 64} math={'\\ln x \\text{ (logaritmo)}'} fontSize={11.5} tone={3} anchor="start" space={122} />
        </svg>

        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p>{win.note}</p>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>x</th>
              <th>ln x</th>
              <th>x²</th>
              <th>2ˣ</th>
              <th>x² / 2ˣ</th>
            </tr>
          </thead>
          <tbody>
            {WINDOWS.map((w, i) => {
              const xv = w.xMax;
              const lnv = Math.log(xv);
              const sqv = xv * xv;
              const expv = Math.pow(2, xv);
              return (
                <tr key={xv} className={i === winIdx ? styles.rowActive : undefined}>
                  <td>{xv}</td>
                  <td>
                    <Formula math={fmtBigTex(lnv)} />
                  </td>
                  <td>
                    <Formula math={fmtBigTex(sqv)} />
                  </td>
                  <td>
                    <Formula math={fmtBigTex(expv)} />
                  </td>
                  <td>
                    <Formula math={fmtRatioTex(sqv / expv)} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className={shared.buttons}>
        {WINDOWS.map((w, i) => (
          <button
            key={w.xMax}
            type="button"
            className={i === winIdx ? styles.active : undefined}
            aria-pressed={i === winIdx}
            disabled={playing}
            onClick={() => selectWin(i)}
          >
            {w.btn}
          </button>
        ))}
        <button type="button" disabled={playing} onClick={replay}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
