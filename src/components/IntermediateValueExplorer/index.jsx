import React, {useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import styles from './styles.module.css';

// Explorador do Teorema do Valor Intermediario (licao 9.5):
// O aluno escolhe a altura-alvo N entre f(a) e f(b) e observa a reta y = N:
// - nos casos continuos, ela encontra pelo menos um ponto (c, N), projetado em c;
// - no contraexemplo descontinuo (com salto), ao posicionar N dentro do vao do
//   salto, nenhum c em [a, b] produz f(c) = N.

const fmtTex = (v, d = 2) => {
  const r = Number(v.toFixed(d));
  const clean = Object.is(r, -0) ? 0 : r;
  return String(clean).replace('.', '{,}');
};

const fmtTxt = (v, d = 2) => {
  const r = Number(v.toFixed(d));
  const clean = Object.is(r, -0) ? 0 : r;
  return String(clean).replace('-', '−').replace('.', ',');
};

function bisect(fn, left, right, target) {
  let a = left;
  let b = right;
  let fa = fn(a) - target;
  if (Math.abs(fa) < 1e-10) return a;
  if (Math.abs(fn(b) - target) < 1e-10) return b;
  for (let i = 0; i < 52; i += 1) {
    const m = 0.5 * (a + b);
    const fm = fn(m) - target;
    if ((fa < 0) !== (fm < 0)) {
      b = m;
    } else {
      a = m;
      fa = fm;
    }
  }
  return 0.5 * (a + b);
}

function findRootsOnInterval(fn, a, b, target, slices = 240) {
  const roots = [];
  const step = (b - a) / slices;
  for (let i = 0; i < slices; i += 1) {
    const x0 = a + i * step;
    const x1 = i === slices - 1 ? b : a + (i + 1) * step;
    const y0 = fn(x0) - target;
    const y1 = fn(x1) - target;
    if (Math.abs(y0) < 1e-9) {
      if (roots.length === 0 || Math.abs(roots[roots.length - 1] - x0) > 1e-4) {
        roots.push(x0);
      }
    } else if ((y0 < 0 && y1 > 0) || (y0 > 0 && y1 < 0)) {
      const r = bisect(fn, x0, x1, target);
      if (roots.length === 0 || Math.abs(roots[roots.length - 1] - r) > 1e-4) {
        roots.push(r);
      }
    } else if (i === slices - 1 && Math.abs(y1) < 1e-9) {
      roots.push(x1);
    }
  }
  return roots;
}

const MODES = [
  {
    id: 'cubic',
    button: 'Contínua: x³ − 2x − 5',
    continuous: true,
    formulaTex: 'f(x) = x^3 - 2x - 5 \\quad \\text{em } [2,\\ 3]',
    a: 2,
    b: 3,
    fa: -1,
    fb: 16,
    nMin: -1,
    nMax: 16,
    nStep: 0.5,
    nInitial: 5,
    xWin: [1.65, 3.25],
    yWin: [-4, 18.5],
    xTicks: [2, 2.5, 3],
    yTicks: [-2, 5, 10, 16],
    fn: (x) => x * x * x - 2 * x - 5,
    solve: (N) => [bisect((x) => x * x * x - 2 * x - 5, 2, 3, N)],
  },
  {
    id: 'wave',
    button: 'Contínua: 3 encontros',
    continuous: true,
    formulaTex: 'f(x) = 2x^3 - 9x^2 + 12x \\quad \\text{em } [0,\\ 3]',
    a: 0,
    b: 3,
    fa: 0,
    fb: 9,
    nMin: 0,
    nMax: 9,
    nStep: 0.25,
    nInitial: 4.5,
    xWin: [-0.35, 3.35],
    yWin: [-1.5, 10.2],
    xTicks: [0, 1, 2, 3],
    yTicks: [0, 3, 5, 7, 9],
    fn: (x) => 2 * x * x * x - 9 * x * x + 12 * x,
    solve: (N) => findRootsOnInterval((x) => 2 * x * x * x - 9 * x * x + 12 * x, 0, 3, N),
  },
  {
    id: 'jump',
    button: 'Contraexemplo com salto',
    continuous: false,
    formulaTex: 'f(x) = \\begin{cases} 1 + \\tfrac{2}{3}x, & 0 \\le x \\le 3 \\\\[2pt] 5 + \\tfrac{1}{3}x, & 3 < x \\le 6 \\end{cases}',
    a: 0,
    b: 6,
    fa: 1,
    fb: 7,
    nMin: 1,
    nMax: 7,
    nStep: 0.25,
    nInitial: 4.5,
    xWin: [-0.5, 6.6],
    yWin: [-0.8, 8.2],
    xTicks: [0, 3, 6],
    yTicks: [1, 3, 6, 7],
    fnLeft: (x) => 1 + (2 / 3) * x,
    fnRight: (x) => 5 + (1 / 3) * x,
    solve: (N) => {
      if (N >= 1 - 1e-9 && N <= 3 + 1e-9) return [(N - 1) * 1.5];
      if (N > 6 + 1e-9 && N <= 7 + 1e-9) return [(N - 5) * 3];
      return [];
    },
  },
];

function pathFromFn(fn, a, b, X, Y, steps = 110) {
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const x = a + ((b - a) * i) / steps;
    pts.push(`${X(x).toFixed(1)} ${Y(fn(x)).toFixed(1)}`);
  }
  return `M ${pts.join(' L ')}`;
}

export default function IntermediateValueExplorer({initial = 0, caption}) {
  const [modeIdx, setModeIdx] = useState(initial);
  const mode = MODES[modeIdx] ?? MODES[0];
  const [nByMode, setNByMode] = useState(() => MODES.map((m) => m.nInitial));

  const N = nByMode[modeIdx];
  const setN = (val) => {
    setNByMode((prev) => prev.map((v, i) => (i === modeIdx ? val : v)));
  };

  const hits = mode.solve(N);

  const W = 470;
  const H = 266;
  const PL = 50;
  const PR = 26;
  const PT = 22;
  const PB = 38;
  const plotW = W - PL - PR;
  const plotH = H - PT - PB;
  const [xMin, xMax] = mode.xWin;
  const [yMin, yMax] = mode.yWin;

  const X = (x) => PL + ((x - xMin) / (xMax - xMin)) * plotW;
  const Y = (y) => PT + plotH - ((y - yMin) / (yMax - yMin)) * plotH;
  const axisX = Math.min(Math.max(X(0), PL), PL + plotW);

  return (
    <div className={shared.wrapper} data-explorer="intermediate-value-explorer">
      <figure className={styles.figure}>
        <svg
          className={styles.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label="Gráfico do Teorema do Valor Intermediário com reta horizontal na altura N"
        >
          {mode.xTicks.map((xg) => (
            <line
              key={`gx-${xg}`}
              x1={X(xg)}
              y1={PT}
              x2={X(xg)}
              y2={PT + plotH}
              stroke="var(--ifm-color-emphasis-200)"
              strokeWidth={1}
            />
          ))}
          {mode.yTicks.map((yg) => (
            <line
              key={`gy-${yg}`}
              x1={PL}
              y1={Y(yg)}
              x2={PL + plotW}
              y2={Y(yg)}
              stroke="var(--ifm-color-emphasis-200)"
              strokeWidth={1}
            />
          ))}

          {/* Faixa de valores entre f(a) e f(b) no eixo vertical */}
          <line
            x1={axisX}
            y1={Y(mode.fb)}
            x2={axisX}
            y2={Y(mode.fa)}
            stroke="var(--mv-tone-1)"
            strokeWidth={5}
            opacity={0.22}
          />
          {/* Intervalo [a, b] destacado no eixo x */}
          <line
            x1={X(mode.a)}
            y1={Y(0)}
            x2={X(mode.b)}
            y2={Y(0)}
            stroke="var(--mv-tone-1)"
            strokeWidth={4.5}
            opacity={0.28}
          />

          <line
            x1={PL}
            y1={Y(0)}
            x2={PL + plotW}
            y2={Y(0)}
            stroke="var(--ifm-color-emphasis-600)"
            strokeWidth={1.4}
          />
          <line
            x1={axisX}
            y1={PT}
            x2={axisX}
            y2={PT + plotH}
            stroke="var(--ifm-color-emphasis-600)"
            strokeWidth={1.4}
          />

          {/* Na cúbica, o ponto (2, −1) fica logo abaixo do eixo, em cima do
              número 2: os números do eixo x descem um pouco */}
          {mode.xTicks.map((xt) => (
            <SvgMath
              key={`xt-${xt}`}
              x={X(xt)}
              y={Y(0) + (mode.id === 'cubic' ? 22 : 16)}
              math={fmtTex(xt, 1)}
              fontSize={11}
              halo
            />
          ))}
          {mode.yTicks.map((yt) => (
            <SvgMath key={`yt-${yt}`} x={PL - 7} y={Y(yt)} math={String(yt)} fontSize={11} anchor="end" />
          ))}
          <SvgMath x={PL + plotW - 4} y={Y(0) - 11} math="x" fontSize={12} anchor="end" />
          <SvgMath x={axisX} y={11} math="y" fontSize={12} anchor="middle" />

          {/* Reta horizontal y = N */}
          <line
            x1={PL}
            y1={Y(N)}
            x2={PL + plotW}
            y2={Y(N)}
            stroke="var(--mv-tone-3)"
            strokeWidth={2}
            strokeDasharray="6 4"
          />
          <SvgMath
            x={PL + 8}
            y={Y(N) < PT + 22 ? Y(N) + 15 : Y(N) - 13}
            math={`y = N = ${fmtTex(N, 2)}`}
            fontSize={11}
            tone={3}
            anchor="start"
            halo
          />

          {/* Curva de f */}
          {mode.continuous ? (
            <path
              d={pathFromFn(mode.fn, mode.a, mode.b, X, Y)}
              fill="none"
              stroke="var(--mv-tone-1)"
              strokeWidth={3.1}
            />
          ) : (
            <>
              <path
                d={pathFromFn(mode.fnLeft, 0, 3, X, Y, 60)}
                fill="none"
                stroke="var(--mv-tone-1)"
                strokeWidth={3.1}
              />
              <path
                d={pathFromFn(mode.fnRight, 3.04, 6, X, Y, 60)}
                fill="none"
                stroke="var(--mv-tone-1)"
                strokeWidth={3.1}
              />
              <line
                x1={X(3)}
                y1={Y(3)}
                x2={X(3)}
                y2={Y(6)}
                stroke="var(--mv-guide)"
                strokeWidth={1.3}
                strokeDasharray="3 3"
              />
              <circle cx={X(3)} cy={Y(3)} r={4.6} fill="var(--mv-tone-1)" />
              <circle cx={X(3)} cy={Y(6)} r={4.6} fill="var(--mv-paper)" stroke="var(--mv-tone-1)" strokeWidth={2.2} />
            </>
          )}

          {/* Pontas f(a) e f(b) */}
          <circle cx={X(mode.a)} cy={Y(mode.fa)} r={4.6} fill="var(--mv-tone-1)" />
          <circle cx={X(mode.b)} cy={Y(mode.fb)} r={4.6} fill="var(--mv-tone-1)" />

          {/* Encontros (c, N) e projecao ate c no eixo x */}
          {hits.length > 0 ? (
            hits.map((c, k) => {
              const labelTex =
                hits.length === 1
                  ? `c \\approx ${fmtTex(c, 2)}`
                  : `c_${k + 1}`;
              return (
                <g key={`hit-${k}`}>
                  <line
                    x1={X(c)}
                    y1={Y(N)}
                    x2={X(c)}
                    y2={Y(0)}
                    stroke="var(--mv-tone-2)"
                    strokeWidth={1.6}
                    strokeDasharray="4 3"
                  />
                  <circle cx={X(c)} cy={Y(N)} r={5.4} fill="var(--mv-tone-2)" />
                  <circle cx={X(c)} cy={Y(0)} r={4} fill="var(--mv-tone-2)" />
                  {/* Com um encontro só, a curva sobe para a direita: o rótulo
                      vai para baixo e à direita do ponto, fora do traço */}
                  <SvgMath
                    x={X(c) + (hits.length === 1 ? 8 : 0)}
                    y={hits.length === 1 ? Y(N) + 16 : Y(N) - 16}
                    math={labelTex}
                    fontSize={11}
                    tone={2}
                    anchor={hits.length === 1 ? 'start' : 'middle'}
                    halo
                  />
                </g>
              );
            })
          ) : (
            /* Vao do salto: nenhum c produz N */
            <>
              <line x1={X(3) - 5.5} y1={Y(N) - 5.5} x2={X(3) + 5.5} y2={Y(N) + 5.5} stroke="var(--mv-tone-2)" strokeWidth={2.3} />
              <line x1={X(3) - 5.5} y1={Y(N) + 5.5} x2={X(3) + 5.5} y2={Y(N) - 5.5} stroke="var(--mv-tone-2)" strokeWidth={2.3} />
              <SvgMath
                x={X(3) + 12}
                y={Y(N) + 14}
                math="\text{vão: nenhum } c"
                fontSize={11}
                tone={2}
                anchor="start"
                halo
              />
            </>
          )}
        </svg>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Altura-alvo <Formula math={`N = ${fmtTex(N, 2)}`} /> (entre{' '}
            <Formula math={`f(${mode.a}) = ${mode.fa}`} /> e{' '}
            <Formula math={`f(${mode.b}) = ${mode.fb}`} />)
          </span>
          <input
            type="range"
            min={mode.nMin}
            max={mode.nMax}
            step={mode.nStep}
            value={N}
            onChange={(e) => setN(Number(e.target.value))}
            aria-label="Altura-alvo N"
          />
        </label>
      </div>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={mode.formulaTex} />
        </p>
        {hits.length > 0 ? (
          <p>
            <span className={styles.tone2}>
              {hits.length === 1
                ? `Encontro garantido: c ≈ ${fmtTxt(hits[0], 3)}, onde f(c) = ${fmtTxt(N, 2)}.`
                : `Encontrados ${hits.length} valores de c em [${mode.a}, ${mode.b}]: ${hits.map((c) => fmtTxt(c, 2)).join(', ')}.`}
            </span>{' '}
            {mode.id === 'cubic' && N === 0
              ? 'Na altura N = 0, o teorema garante a raiz real da equação sem precisar resolvê-la por fórmula.'
              : hits.length > 1
                ? 'O teorema promete pelo menos um c, e uma curva que oscila pode cruzar a mesma altura várias vezes.'
                : 'A reta horizontal y = N corta a curva e projeta c dentro do intervalo.'}
          </p>
        ) : (
          <p>
            <span className={styles.tone2}>Nenhum c em [0, 6] produz f(c) = {fmtTxt(N, 2)}.</span>{' '}
            Embora {fmtTxt(N, 2)} esteja entre f(0) = 1 e f(6) = 7, a função salta de 3 para 6 em x = 3: a reta y = {fmtTxt(N, 2)} passa pelo vão aberto sem tocar no gráfico.
          </p>
        )}
      </div>

      <div className={shared.buttons}>
        {MODES.map((m, j) => (
          <button
            key={m.id}
            type="button"
            className={j === modeIdx ? styles.active : undefined}
            aria-pressed={j === modeIdx}
            onClick={() => setModeIdx(j)}
          >
            {m.button}
          </button>
        ))}
        {mode.id === 'cubic' && (
          <button type="button" onClick={() => setN(0)}>
            Testar N = 0 (raiz)
          </button>
        )}
      </div>
    </div>
  );
}
