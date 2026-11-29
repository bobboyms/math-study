import React, {useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {arcPath, ease, onCircle} from '../mathviz/useAnimation';
import styles from '../SectorSqueezeGeometry/styles.module.css';

// Corolário: lim_{x -> 0} (1 - cos x)/x = 0 e comparação com (1 - cos x)/x^2 -> 1/2.
// - À esquerda: arco do ciclo em torno de A = (1, 0), mostrando o arco x (tom 1)
//   e a folga horizontal 1 - cos x (tom 2) entre H = (cos x, 0) e A = (1, 0).
//   Como o ciclo sobe na vertical em A, 1 - cos x encolhe muito mais depressa que x.
// - À direita: gráfico de (1 - cos x)/x (tom 2, indo a 0) ao lado de
//   (1 - cos x)/x^2 (tom 3, indo a 1/2).

const texDec = (v, digits = 5) => {
  const r = Number(v.toFixed(digits));
  const clean = Object.is(r, -0) ? 0 : r;
  return clean.toFixed(digits).replace('.', '{,}');
};

const plainDec = (v, digits = 2) => {
  const r = Number(v.toFixed(digits));
  const clean = Object.is(r, -0) ? 0 : r;
  return clean.toFixed(digits).replace('-', '\u2212').replace('.', ',');
};

const ratioLin = (x) => (Math.abs(x) < 1e-8 ? 0 : (1 - Math.cos(x)) / x);
const ratioQuad = (x) => (Math.abs(x) < 1e-6 ? 0.5 : (1 - Math.cos(x)) / (x * x));

export default function OneMinusCosLimit({initialX = 0.45, caption}) {
  const [xSel, setXSel] = useState(initialX);
  const duration = 3.2;
  const {ref, t, play, playing} = useAnimation({duration});

  const prog = playing ? ease(Math.max(0, t - 0.15) / (duration - 0.15)) : 1;
  const sign = xSel < 0 ? -1 : 1;
  const targetMag = Math.abs(xSel) < 0.005 ? 0.2 : Math.abs(xSel);
  // Arredondado a 0,01 na animação, como o deslizante: com o x cru, o painel
  // mostrava x = 1,08 ao lado de "metade de x² vale 0,58643" (de x = 1,083).
  const xNow = playing ? sign * (Math.round((1.15 + (targetMag - 1.15) * prog) * 100) / 100) : xSel;
  const atZero = !playing && Math.abs(xNow) < 1e-6;

  const cosX = Math.cos(xNow);
  const gap = 1 - cosX;
  const r1 = ratioLin(xNow);
  const r2 = ratioQuad(xNow);

  // -----------------------------------------------------------------------
  // SVG 1: Ciclo perto de A = (1, 0), enquadrando de x_mat = 0 a 1,18 e y_mat = -0,98 a 0,98
  const CW = 255;
  const CH = 286;
  const R = 132;
  const cx = 24;
  const cy = 143;
  const ax = cx + R;
  const [px, py] = onCircle(cx, cy, R, xNow);
  const hx = cx + R * cosX;

  const a0 = Math.min(0, xNow);
  const a1 = Math.max(0, xNow);

  // -----------------------------------------------------------------------
  // SVG 2: Gráfico das duas razões em [-1,45; 1,45]
  const GW = 320;
  const GH = 286;
  const padL = 44;
  const padR = 22;
  const padT = 24;
  const padB = 36;
  const xMin = -1.45;
  const xMax = 1.45;
  const yMin = -0.62;
  const yMax = 0.72;

  const X = (xv) => padL + ((xv - xMin) / (xMax - xMin)) * (GW - padL - padR);
  const Y = (yv) => padT + ((yMax - yv) / (yMax - yMin)) * (GH - padT - padB);

  const buildCurve = (fn, steps = 130) => {
    const pts = [];
    for (let i = 0; i <= steps; i += 1) {
      const xv = -1.38 + (2.76 * i) / steps;
      pts.push(`${X(xv).toFixed(1)} ${Y(fn(xv)).toFixed(1)}`);
    }
    return `M ${pts.join(' L ')}`;
  };

  const defaultCaption =
    'À esquerda, quando o arco azul x encolhe pela metade, a folga horizontal laranja 1 \u2212 cos x encolhe quatro vezes. À direita, (1 \u2212 cos x)/x tende a 0, enquanto (1 \u2212 cos x)/x² aponta para 1/2.';

  return (
    <div className={shared.wrapper} data-explorer="one-minus-cos-limit">
      <figure className={styles.figure} ref={ref} aria-label="Folga 1 menos cos x no ciclo e no gráfico">
        <div className={styles.row}>
          {/* Ciclo de raio 1 focado na ponta direita A = (1, 0) */}
          <svg
            className={styles.svg}
            viewBox={`0 0 ${CW} ${CH}`}
            style={{maxWidth: `${CW}px`}}
            role="img"
            aria-label="Arco x e folga horizontal 1 menos cos x perto do ponto (1, 0)"
          >
            {/* Eixos e guia x = 1 */}
            <line x1={cx - 12} y1={cy} x2={CW - 14} y2={cy} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.4} />
            <line x1={cx} y1={18} x2={cx} y2={CH - 18} stroke="var(--ifm-color-emphasis-500)" strokeWidth={1.2} />
            <line x1={ax} y1={24} x2={ax} y2={CH - 24} stroke="var(--mv-guide)" strokeWidth={1.1} strokeDasharray="4 4" />

            {/* Arco do ciclo de -1,32 a +1,32 rad */}
            <path d={arcPath(cx, cy, R, -1.32, 1.32)} fill="none" stroke="var(--ifm-color-emphasis-400)" strokeWidth={1.4} />

            {!atZero && (
              <>
                {/* Raio OP e projeção vertical PH */}
                <line x1={cx} y1={cy} x2={px} y2={py} stroke="var(--mv-guide)" strokeWidth={1.5} />
                <line x1={px} y1={py} x2={hx} y2={cy} stroke="var(--mv-guide)" strokeWidth={1.4} strokeDasharray="3 3" />

                {/* Arco x em azul (tom 1) */}
                {a1 - a0 > 0.004 && (
                  <path d={arcPath(cx, cy, R, a0, a1)} fill="none" stroke="var(--mv-tone-1)" strokeWidth={4} strokeLinecap="round" />
                )}

                {/* Folga horizontal 1 - cos x em laranja (tom 2) */}
                <line
                  x1={hx}
                  y1={cy}
                  x2={ax}
                  y2={cy}
                  stroke="var(--mv-tone-2)"
                  strokeWidth={6}
                  strokeLinecap="round"
                />

                <circle cx={hx} cy={cy} r={3.5} fill="var(--mv-tone-2)" />
                <circle cx={px} cy={py} r={4.5} fill="var(--mv-tone-1)" />

                {/* Com x negativo, o P vai para a esquerda: à direita ele caía sobre o rótulo de A */}
                <SvgMath
                  x={xNow >= 0 ? px + 12 : px - 10}
                  y={py + (xNow >= 0 ? -8 : 12)}
                  math="P"
                  fontSize={13}
                  tone={1}
                  anchor={xNow >= 0 ? 'start' : 'end'}
                  space={40}
                  halo
                />
              </>
            )}

            <circle cx={cx} cy={cy} r={3.5} fill="var(--ifm-font-color-base)" />
            <circle cx={ax} cy={cy} r={4} fill="var(--ifm-font-color-base)" />

            <SvgMath x={cx - 6} y={cy + 16} math="O" fontSize={12} anchor="end" space={24} />
            <SvgMath x={ax + 8} y={cy + 18} math="A(1,\ 0)" fontSize={12} anchor="start" space={72} halo />

            {/* Legenda fixa dentro do painel esquerdo, longe do movimento */}
            <SvgMath x={18} y={28} math="\text{arco } x" fontSize={12} tone={1} anchor="start" space={120} halo />
            <SvgMath x={18} y={264} math="\text{folga } 1 - \cos x" fontSize={12} tone={2} anchor="start" space={160} halo />
          </svg>

          {/* Gráfico comparativo das duas razões */}
          <svg
            className={styles.svg}
            viewBox={`0 0 ${GW} ${GH}`}
            style={{maxWidth: `${GW}px`}}
            role="img"
            aria-label="Gráfico de (1 - cos x)/x tendendo a 0 e (1 - cos x)/x ao quadrado tendendo a 1/2"
          >
            {/* Malha */}
            {[-1, -0.5, 0.5, 1].map((xv) => (
              <line key={`gx-${xv}`} x1={X(xv)} y1={Y(yMax)} x2={X(xv)} y2={Y(yMin)} stroke="var(--ifm-color-emphasis-200)" strokeWidth={1} />
            ))}
            {[-0.5, 0.5].map((yv) => (
              <line key={`gy-${yv}`} x1={X(xMin)} y1={Y(yv)} x2={X(xMax)} y2={Y(yv)} stroke="var(--ifm-color-emphasis-200)" strokeWidth={1} />
            ))}

            {/* Eixos */}
            <line x1={X(xMin)} y1={Y(0)} x2={X(xMax)} y2={Y(0)} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.4} />
            <line x1={X(0)} y1={Y(yMin)} x2={X(0)} y2={Y(yMax)} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.4} />

            {/* Rótulos dos eixos */}
            <SvgMath x={X(-1)} y={Y(0) + 15} math="-1" fontSize={11} halo />
            <SvgMath x={X(1)} y={Y(0) + 15} math="1" fontSize={11} halo />
            <SvgMath x={X(0) - 8} y={Y(0.5) + 12} math="0{,}5" fontSize={11} anchor="end" space={42} halo />
            <SvgMath x={X(0) - 8} y={Y(-0.5)} math="-0{,}5" fontSize={11} anchor="end" space={46} halo />
            <SvgMath x={X(xMax) - 4} y={Y(0) - 12} math="x" fontSize={12} anchor="end" space={30} halo />

            {/* Curva (1 - cos x)/x^2 em verde (tom 3) */}
            <path d={buildCurve(ratioQuad)} fill="none" stroke="var(--mv-tone-3)" strokeWidth={2.2} strokeDasharray="6 4" />
            {/* Curva (1 - cos x)/x em laranja (tom 2) */}
            <path d={buildCurve(ratioLin)} fill="none" stroke="var(--mv-tone-2)" strokeWidth={2.7} />

            {/* Rótulos das duas curvas */}
            <SvgMath x={X(-0.92)} y={Y(0.47) - 18} math="\dfrac{1 - \cos x}{x^2}" fontSize={11} tone={3} halo />

            {/* Buracos abertos em x = 0 */}
            <circle cx={X(0)} cy={Y(0.5)} r={4.8} fill="var(--mv-paper)" stroke="var(--mv-tone-3)" strokeWidth={2.1} />
            <circle cx={X(0)} cy={Y(0)} r={5.2} fill="var(--mv-paper)" stroke="var(--mv-tone-2)" strokeWidth={2.2} />

            {/* Pontos móveis */}
            {!atZero && (
              <>
                <line x1={X(xNow)} y1={Y(0)} x2={X(xNow)} y2={Y(r1)} stroke="var(--mv-tone-2)" strokeWidth={1.3} strokeDasharray="3 3" />
                <circle cx={X(xNow)} cy={Y(r2)} r={4.4} fill="var(--mv-tone-3)" />
                <circle cx={X(xNow)} cy={Y(r1)} r={5.2} fill="var(--mv-tone-2)" />
              </>
            )}

            {/* Abaixo da curva laranja, que sobe para a direita: acima dela o rótulo cobria a curva e o ponto verde.
                Desenhado depois da guia tracejada, que passa por ele quando x vai de 0,8 a 1,2. */}
            <SvgMath x={X(1.12)} y={Y(0.23)} math="\dfrac{1 - \cos x}{x}" fontSize={11} tone={2} halo />
          </svg>
        </div>
        <figcaption className={styles.caption}>{caption ?? defaultCaption}</figcaption>
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>Ângulo x em radianos: {plainDec(xNow, 2)} rad</span>
          <input
            type="range"
            min={-1.2}
            max={1.2}
            step={0.01}
            value={xNow}
            disabled={playing}
            onChange={(e) => setXSel(Number(e.target.value))}
            aria-label="Valor de x em radianos"
          />
        </label>
      </div>

      <div className={shared.readout} aria-live="polite">
        {atZero ? (
          <p>
            Em <Formula math="x = 0" />, temos <Formula math="1 - \cos 0 = 0" /> e as duas divisões viram{' '}
            <Formula math="\dfrac{0}{0}" />. Pelos pontos vizinhos, <Formula math="\dfrac{1 - \cos x}{x}" /> chega a{' '}
            <Formula math="0" /> e <Formula math="\dfrac{1 - \cos x}{x^2}" /> chega a <Formula math="\dfrac{1}{2}" />.
          </p>
        ) : (
          <>
            <p className={shared.formula}>
              <span className={styles.tone1}>Arco: </span>
              <Formula math={`x = ${texDec(xNow, 2)}`} />
              {'   |   '}
              <span className={styles.tone2}>Folga: </span>
              <Formula math={`1 - \\cos x \\approx ${texDec(gap, 5)}`} />
              {'   '}
              (metade de <Formula math="x^2" /> vale <Formula math={texDec(0.5 * xNow * xNow, 5)} />)
            </p>
            <p className={shared.formula}>
              <span className={styles.tone2}>Corolário: </span>
              <Formula math={`\\dfrac{1 - \\cos x}{x} \\approx ${texDec(r1, 5)}`} />
              {'   |   '}
              <span className={styles.tone3}>Ritmo quadrático: </span>
              <Formula math={`\\dfrac{1 - \\cos x}{x^2} \\approx ${texDec(r2, 5)}`} />
            </p>
          </>
        )}
      </div>

      <div className={shared.buttons}>
        {[
          {label: 'x = 0,80', v: 0.8},
          {label: 'x = 0,40', v: 0.4},
          {label: 'x = 0,10', v: 0.1},
          {label: 'x = 0,02', v: 0.02},
          {label: 'x = \u22120,10', v: -0.1},
          {label: 'x = 0', v: 0},
        ].map((p) => (
          <button
            key={p.label}
            type="button"
            disabled={playing}
            aria-pressed={!playing && Math.abs(xSel - p.v) < 0.004}
            onClick={() => setXSel(p.v)}
          >
            {p.label}
          </button>
        ))}
        <button type="button" onClick={() => play()} disabled={playing}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
