import React, {useRef, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import styles from '../LinearGridMorph/styles.module.css';
import {angle0, arcPts, num, numText, pairTex, piTex, toneVar} from './polares';

// Lição 9.46. Um ponto P do plano com as duas descrições: cartesiana (x, y) e
// polar (r, θ). A grade polar (círculos r constante e raios θ constante) fica
// por baixo. O aluno arrasta P (ou usa os deslizantes).
//
// mode="sistema": o arrasto anda na grade polar (r de 0,5 em 0,5; θ de 15° em
//   15°), e o painel escreve (r, θ) e a conta de volta x = r cos θ, y = r sen θ.
// mode="conversao": o arrasto anda na grade cartesiana (de 0,5 em 0,5), e o
//   painel faz a conversão de volta: r pela distância, o arco tangente de y/x,
//   a meia volta quando x < 0, e o atan2(y, x) das linguagens de programação.
//   A seta laranja tracejada aponta no ângulo do arco tangente.

const W = 340;
const H = 340;
const PAD = 16;
const LIM = 4.6;
const U = (W - 2 * PAD) / (2 * LIM);
const P = (p) => [W / 2 + p[0] * U, H / 2 - p[1] * U];
const STEP_T = Math.PI / 12;

export default function PolaresPonto({
  mode = 'sistema',
  initial = [2, 1],
  presets = [],
  caption,
  explorer = 'polares-ponto',
}) {
  const polar = mode === 'sistema';
  const toState = (q) => {
    if (polar) {
      const r = Math.min(4, Math.round(Math.hypot(q[0], q[1]) * 2) / 2);
      const k = Math.round(angle0(q[0], q[1]) / STEP_T) % 24;
      return {r, k};
    }
    const c = (v) => Math.max(-4, Math.min(4, Math.round(v * 2) / 2));
    return {x: c(q[0]), y: c(q[1])};
  };
  const [st, setSt] = useState(() => toState(initial));
  const [drag, setDrag] = useState(false);
  const svgRef = useRef(null);

  const x = polar ? st.r * Math.cos(st.k * STEP_T) : st.x;
  const y = polar ? st.r * Math.sin(st.k * STEP_T) : st.y;
  const r = Math.hypot(x, y);
  const atOrigin = r < 1e-9;
  const th = polar ? st.k * STEP_T : angle0(x, y);
  const at2 = Math.atan2(y, x);
  const arctg = Math.abs(x) > 1e-9 ? Math.atan(y / x) : null;

  const toMath = (e) => {
    const svg = svgRef.current;
    if (!svg || !svg.getScreenCTM) return null;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const q = pt.matrixTransform(svg.getScreenCTM().inverse());
    return [(q.x - W / 2) / U, (H / 2 - q.y) / U];
  };

  const Pp = P([x, y]);
  const O = P([0, 0]);
  const rings = [1, 2, 3, 4];
  const rays = Array.from({length: 12}, (_, i) => (i * Math.PI) / 6);
  const arcR = Math.min(0.8, Math.max(0.45, r * 0.35));
  const thLabel = P([(arcR + 0.38) * Math.cos(th / 2), (arcR + 0.38) * Math.sin(th / 2)]);
  const mid = P([x / 2, y / 2]);
  const nx = -y / (r || 1);
  const ny = x / (r || 1);
  const rLabel = [mid[0] + nx * 16, mid[1] - ny * 16];
  const textColor = 'var(--ifm-color-emphasis-800)';

  const thTex = (t) => {
    const p = piTex(t);
    return p ? `${p} \\approx ${num(t, 2)}` : `\\approx ${num(t, 2)}`;
  };
  const deg = (t) => numText((t * 180) / Math.PI, 1);

  // seta do arco tangente (modo conversão)
  const showArctg = !polar && arctg !== null && !atOrigin;
  const wrong = showArctg && x < 0;
  const aEnd = showArctg ? P([Math.min(r, 3.6) * Math.cos(arctg), Math.min(r, 3.6) * Math.sin(arctg)]) : null;

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure className={styles.figure}>
        <svg
          ref={svgRef}
          className={styles.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label={caption ?? 'Ponto P em coordenadas cartesianas e polares'}
          onClick={(e) => {
            const q = toMath(e);
            if (q) setSt(toState(q));
          }}
          onPointerMove={(e) => {
            if (!drag) return;
            const q = toMath(e);
            if (q) setSt(toState(q));
          }}
          onPointerUp={() => setDrag(false)}
          onPointerCancel={() => setDrag(false)}
        >
          {rings.map((rr) => (
            <circle key={rr} cx={O[0]} cy={O[1]} r={rr * U} fill="none" stroke="var(--mv-guide)" strokeWidth={1} strokeDasharray="3 4" />
          ))}
          {rays.map((t, i) => {
            const e = P([4.3 * Math.cos(t), 4.3 * Math.sin(t)]);
            return <line key={i} x1={O[0]} y1={O[1]} x2={e[0]} y2={e[1]} stroke="var(--mv-guide)" strokeWidth={0.8} strokeOpacity={0.6} />;
          })}
          <line x1={PAD} y1={O[1]} x2={W - PAD} y2={O[1]} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.3} />
          <line x1={O[0]} y1={H - PAD} x2={O[0]} y2={PAD} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.3} />
          <SvgMath x={W - PAD - 4} y={O[1] - 12} anchor="end" math="x" fontSize={14} space={30} />
          <SvgMath x={O[0] + 10} y={PAD + 6} anchor="start" math="y" fontSize={14} space={30} />
          {rings.map((rr) => (
            <SvgMath key={`t${rr}`} x={P([rr, 0])[0] + 7} y={O[1] + 11} math={`${rr}`} fontSize={11} space={20} />
          ))}
          {!atOrigin && (
            <>
              <line x1={Pp[0]} y1={Pp[1]} x2={Pp[0]} y2={O[1]} stroke="var(--ifm-color-emphasis-700)" strokeWidth={1.2} strokeDasharray="4 3" />
              <line x1={Pp[0]} y1={Pp[1]} x2={O[0]} y2={Pp[1]} stroke="var(--ifm-color-emphasis-700)" strokeWidth={1.2} strokeDasharray="4 3" />
              {th > 1e-9 && (
                <path d={arcPts(P, arcR, 0, th, 60)} fill="none" stroke={toneVar(2)} strokeWidth={2.2} />
              )}
              <line x1={O[0]} y1={O[1]} x2={Pp[0]} y2={Pp[1]} stroke={toneVar(1)} strokeWidth={3} strokeLinecap="round" />
              {wrong && (
                <line x1={O[0]} y1={O[1]} x2={aEnd[0]} y2={aEnd[1]} stroke={toneVar(2)} strokeWidth={2} strokeDasharray="6 4" />
              )}
              {r > 0.9 && <SvgMath x={rLabel[0]} y={rLabel[1]} math="r" tone={1} fontSize={15} halo space={30} />}
              {th > 0.2 && <SvgMath x={thLabel[0]} y={thLabel[1]} math="\theta" tone={2} fontSize={15} halo space={30} />}
            </>
          )}
          <circle cx={O[0]} cy={O[1]} r={3} fill="var(--ifm-color-emphasis-800)" />
          <g
            className={styles.handle}
            onPointerDown={(e) => {
              e.preventDefault();
              svgRef.current?.setPointerCapture?.(e.pointerId);
              setDrag(true);
            }}
          >
            <circle cx={Pp[0]} cy={Pp[1]} r={7} fill={toneVar(3)} stroke="var(--mv-paper)" strokeWidth={2} />
            <circle cx={Pp[0]} cy={Pp[1]} r={20} fill="transparent" />
          </g>
          <SvgMath
            x={Pp[0] + (x < 0 ? -12 : 12)}
            y={Pp[1] + (y < 0 ? 16 : -16)}
            anchor={x < 0 ? 'end' : 'start'}
            math={`P${pairTex(x, y, 2)}`}
            tone={3}
            fontSize={13}
            halo
            space={130}
          />
          <text x={PAD} y={H - PAD + 2} fontSize={11} fill={textColor}>
            arraste P ou toque no plano
          </text>
        </svg>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.controls}>
        {polar ? (
          <>
            <label className={shared.control}>
              <span>
                Distância: <strong>r = {numText(st.r, 1)}</strong>
              </span>
              <input type="range" min={0} max={4} step={0.5} value={st.r} onChange={(e) => setSt({...st, r: Number(e.target.value)})} aria-label="Distância r" />
            </label>
            <label className={shared.control}>
              <span>
                Ângulo: <strong>θ = {st.k * 15}°</strong>
              </span>
              <input type="range" min={0} max={23} step={1} value={st.k} onChange={(e) => setSt({...st, k: Number(e.target.value)})} aria-label="Ângulo θ, de 15 em 15 graus" />
            </label>
          </>
        ) : (
          <>
            <label className={shared.control}>
              <span>
                <strong>x = {numText(st.x, 1)}</strong>
              </span>
              <input type="range" min={-4} max={4} step={0.5} value={st.x} onChange={(e) => setSt({...st, x: Number(e.target.value)})} aria-label="Coordenada x" />
            </label>
            <label className={shared.control}>
              <span>
                <strong>y = {numText(st.y, 1)}</strong>
              </span>
              <input type="range" min={-4} max={4} step={0.5} value={st.y} onChange={(e) => setSt({...st, y: Number(e.target.value)})} aria-label="Coordenada y" />
            </label>
          </>
        )}
        {presets.length > 0 && (
          <div className={shared.buttons}>
            {presets.map((p) => (
              <button key={p.join(',')} type="button" onClick={() => setSt(toState(p))}>
                {`(${numText(p[0], 1)}; ${numText(p[1], 1)})`}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className={shared.readout} aria-live="polite">
        {atOrigin ? (
          <p>
            P está na origem: r = 0, e nenhum ângulo é “o” ângulo de P. Com r = 0, qualquer θ dá{' '}
            <Formula math="(0 \cos\theta,\ 0 \sen\theta) = (0,\ 0)" />.
          </p>
        ) : polar ? (
          <>
            <p>
              Polares: <Formula math={`r = ${num(st.r, 1)},\\quad \\theta = ${thTex(th)}\\ \\text{rad}\\ (${st.k * 15}^\\circ)`} />
            </p>
            <p className={shared.formula}>
              Cartesianas: <Formula math={`x = r\\cos\\theta \\approx ${num(x, 2)},\\quad y = r\\sen\\theta \\approx ${num(y, 2)}`} />
            </p>
          </>
        ) : (
          <>
            <p className={shared.formula}>
              Distância: <Formula math={`r = \\sqrt{x^2 + y^2} = \\sqrt{${num(x * x + y * y, 2)}} \\approx ${num(r, 3)}`} />
            </p>
            {arctg === null ? (
              <p>
                Com x = 0 não há divisão y/x: P está no eixo vertical, e θ ={' '}
                {y > 0 ? <Formula math="\frac{\pi}{2}" /> : <Formula math="\frac{3\pi}{2}" />}.
              </p>
            ) : (
              <p className={shared.formula}>
                Arco tangente: <Formula math={`\\arctg\\frac{y}{x} \\approx ${num(arctg, 3)}`} />
                {x < 0 ? (
                  <>
                    {' '}
                    (seta laranja tracejada). Como x &lt; 0, falta meia volta: <Formula math={`${num(arctg, 3)} + \\pi \\approx ${num(arctg + Math.PI, 3)}`} />.
                  </>
                ) : (
                  <>. Como x &gt; 0, ele já é o ângulo.</>
                )}
              </p>
            )}
            <p className={shared.formula}>
              <code>atan2(y, x)</code> ≈ {numText(at2, 3)} rad ({deg(at2)}°){at2 < 0 ? <>; somando 2π para ficar entre 0 e 2π: θ ≈ {numText(th, 3)} rad ({deg(th)}°).</> : '.'}
            </p>
            <p className={shared.formula}>
              Conferência: <Formula math={`r\\cos\\theta \\approx ${num(r * Math.cos(th), 2)},\\quad r\\sen\\theta \\approx ${num(r * Math.sin(th), 2)}`} />
            </p>
          </>
        )}
      </div>
    </div>
  );
}
