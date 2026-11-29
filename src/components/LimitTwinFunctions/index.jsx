import React, {useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import styles from './styles.module.css';

// Duas funções gêmeas fora de x = 2:
// f(x) = (x² - 4) / (x - 2), que tem um buraco em (2, 4),
// e g(x) = x + 2, que é a reta inteira.
// Em todo x != 2 elas entregam o mesmo número; em x = 2 uma falha e a outra vale 4,
// mas a vizinhança é idêntica, então as duas têm limite 4 em x = 2.

const fmt = (v, digits = 2) => {
  const r = Number(v.toFixed(digits));
  const clean = Object.is(r, -0) ? 0 : r;
  return String(clean).replace('.', '{,}');
};

export default function LimitTwinFunctions({initialX = 1.2, caption}) {
  const [xSel, setXSel] = useState(initialX);
  const duration = 3.8;
  const {ref, t, play, playing} = useAnimation({duration});

  // Na animação: caminha de 0,4 até 2 (pausa breve mostrando o buraco),
  // segue até 3,4 e pousa em xSel no quadro final.
  let xAnim = xSel;
  if (playing) {
    if (t < 1.3) {
      xAnim = 0.4 + (2.0 - 0.4) * ease(t / 1.3);
    } else if (t < 2.2) {
      xAnim = 2.0;
    } else if (t < 3.2) {
      xAnim = 2.0 + (3.4 - 2.0) * ease((t - 2.2) / 1.0);
    } else {
      xAnim = 3.4 + (xSel - 3.4) * ease((t - 3.2) / (duration - 3.2));
    }
  }

  const xNow = playing ? Number(xAnim.toFixed(2)) : xSel;
  const atHole = Math.abs(xNow - 2) < 1e-6;
  const numVal = xNow * xNow - 4;
  const denVal = xNow - 2;
  const gVal = xNow + 2;
  const fVal = atHole ? null : numVal / denVal;

  const W = 250;
  const H = 248;
  const PAD_L = 36;
  const PAD_R = 22;
  const PAD_T = 44;
  const PAD_B = 34;
  const xMin = -0.4;
  const xMax = 4.4;
  const yMin = 0.6;
  const yMax = 6.8;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  const X = (v) => PAD_L + ((v - xMin) / (xMax - xMin)) * plotW;
  const Y = (v) => PAD_T + ((yMax - v) / (yMax - yMin)) * plotH;

  const axisY = H - PAD_B;
  const axisX = X(0);
  const xTicks = [1, 2, 3, 4];
  const yTicks = [2, 4, 6];

  const renderGraph = ({isF}) => {
    const tone = isF ? 1 : 3;
    const strokeVar = `var(--mv-tone-${tone})`;
    const titleMath = isF
      ? 'f(x) = \\frac{x^2 - 4}{x - 2}'
      : 'g(x) = x + 2';

    return (
      <svg
        className={styles.svg}
        viewBox={`0 0 ${W} ${H}`}
        style={{maxWidth: `${W}px`}}
        role="img"
        aria-label={
          isF
            ? 'Gráfico de f(x) com buraco em (2, 4)'
            : 'Gráfico de g(x) = x + 2 inteiro em (2, 4)'
        }
      >
        {/* Grade */}
        {xTicks.map((xv) => (
          <line
            key={`gx-${xv}`}
            x1={X(xv)}
            y1={PAD_T}
            x2={X(xv)}
            y2={axisY}
            stroke="var(--ifm-color-emphasis-200)"
            strokeWidth={1}
          />
        ))}
        {yTicks.map((yv) => (
          <line
            key={`gy-${yv}`}
            x1={PAD_L}
            y1={Y(yv)}
            x2={W - PAD_R}
            y2={Y(yv)}
            stroke="var(--ifm-color-emphasis-200)"
            strokeWidth={1}
          />
        ))}

        {/* Eixos */}
        <line
          x1={PAD_L - 4}
          y1={axisY}
          x2={W - PAD_R + 6}
          y2={axisY}
          stroke="var(--ifm-color-emphasis-600)"
          strokeWidth={1.4}
        />
        <line
          x1={axisX}
          y1={axisY + 4}
          x2={axisX}
          y2={PAD_T - 6}
          stroke="var(--ifm-color-emphasis-600)"
          strokeWidth={1.4}
        />

        {xTicks.map((xv) => (
          <SvgMath
            key={`tx-${xv}`}
            x={X(xv)}
            y={axisY + 15}
            math={String(xv)}
            fontSize={11}
            halo
          />
        ))}
        <SvgMath x={W - PAD_R + 12} y={axisY - 10} math="x" fontSize={12} halo />

        {/* Título do painel */}
        <SvgMath x={W / 2} y={20} math={titleMath} fontSize={13} tone={tone} />

        {/* Reta */}
        {isF ? (
          <>
            <line
              x1={X(xMin)}
              y1={Y(xMin + 2)}
              x2={X(1.88)}
              y2={Y(3.88)}
              stroke={strokeVar}
              strokeWidth={2.6}
            />
            <line
              x1={X(2.12)}
              y1={Y(4.12)}
              x2={X(xMax)}
              y2={Y(xMax + 2)}
              stroke={strokeVar}
              strokeWidth={2.6}
            />
          </>
        ) : (
          <line
            x1={X(xMin)}
            y1={Y(xMin + 2)}
            x2={X(xMax)}
            y2={Y(xMax + 2)}
            stroke={strokeVar}
            strokeWidth={2.6}
          />
        )}

        {/* Sem o número 2: a reta corta o eixo y bem em cima dele, e o halo
            abriria na reta um vão parecido com o buraco */}
        {yTicks.filter((yv) => yv !== 2).map((yv) => (
          <SvgMath
            key={`ty-${yv}`}
            x={axisX - 8}
            y={Y(yv)}
            math={String(yv)}
            anchor="end"
            space={axisX - 8}
            fontSize={11}
            halo
          />
        ))}

        {/* Guias do ponto móvel xNow */}
        <line
          x1={X(xNow)}
          y1={axisY}
          x2={X(xNow)}
          y2={Y(gVal)}
          stroke={atHole && isF ? 'var(--mv-tone-2)' : 'var(--mv-guide)'}
          strokeWidth={1.3}
          strokeDasharray="4 3"
        />
        {(!atHole || !isF) && (
          <line
            x1={axisX}
            y1={Y(gVal)}
            x2={X(xNow)}
            y2={Y(gVal)}
            stroke="var(--mv-guide)"
            strokeWidth={1.3}
            strokeDasharray="4 3"
          />
        )}

        {/* Ponto fixo ou buraco em (2, 4) */}
        {isF ? (
          <circle
            cx={X(2)}
            cy={Y(4)}
            r={atHole ? 7 : 5.5}
            fill="var(--mv-paper)"
            stroke="var(--mv-tone-2)"
            strokeWidth={2.4}
          />
        ) : (
          <circle
            cx={X(2)}
            cy={Y(4)}
            r={4.5}
            fill={strokeVar}
          />
        )}

        <SvgMath
          x={X(2) + (isF ? 46 : 34)}
          y={Y(4) + 18}
          math={isF ? '\\text{buraco }(2,\\ 4)' : '(2,\\ 4)'}
          fontSize={11}
          tone={isF ? 2 : 3}
          halo
        />

        {/* Ponto móvel em xNow */}
        {(!atHole || !isF) && (
          <circle
            cx={X(xNow)}
            cy={Y(gVal)}
            r={5.5}
            fill="var(--mv-tone-2)"
            stroke="var(--mv-paper)"
            strokeWidth={1.5}
          />
        )}
      </svg>
    );
  };

  return (
    <div className={shared.wrapper} data-explorer="limit-twin-functions">
      <figure ref={ref} className={styles.figure}>
        <div className={styles.row}>
          {renderGraph({isF: true})}
          {renderGraph({isF: false})}
        </div>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Entrada escolhida: <Formula math={`x = ${fmt(xNow, 2)}`} />
          </span>
          <input
            type="range"
            min={0}
            max={4}
            step={0.1}
            value={xNow}
            disabled={playing}
            onChange={(e) => setXSel(Number(e.target.value))}
            aria-label="Valor de x"
          />
        </label>
      </div>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <span className={styles.c1}>Com buraco: </span>
          {atHole ? (
            <>
              <Formula math={`f(2) = \\frac{2^2 - 4}{2 - 2} = \\frac{0}{0}`} />{' '}
              <span className={styles.badgeHole}>não existe em x = 2</span>
            </>
          ) : (
            <Formula
              math={`f(${fmt(xNow, 2)}) = \\frac{${fmt(xNow * xNow, 2)} - 4}{${fmt(denVal, 2)}} = ${fmt(fVal, 2)}`}
            />
          )}
        </p>
        <p className={shared.formula}>
          <span className={styles.c3}>Reta inteira: </span>
          <Formula
            math={`g(${fmt(xNow, 2)}) = ${fmt(xNow, 2)} + 2 = ${fmt(gVal, 2)}`}
          />{' '}
          {!atHole && (
            <span className={styles.badgeSame}>mesmo valor de f(x)</span>
          )}
        </p>
        <p>
          {atHole
            ? 'Exatamente em x = 2, f(2) não existe e g(2) = 4. Como o limite olha apenas para os vizinhos x ≠ 2, e em todos eles as duas funções valem a mesma coisa, ambas têm limite 4.'
            : 'Neste ponto x ≠ 2, as duas expressões entregam exatamente o mesmo número. Toda a vizinhança de 2 tem alturas idênticas nos dois gráficos.'}
        </p>
      </div>

      <div className={shared.buttons}>
        {[
          {label: 'Vizinho x = 1,9', val: 1.9},
          {label: 'No buraco: x = 2', val: 2.0},
          {label: 'Vizinho x = 2,1', val: 2.1},
        ].map((preset) => (
          <button
            key={preset.label}
            type="button"
            className={!playing && Math.abs(xSel - preset.val) < 1e-6 ? styles.activeBtn : undefined}
            disabled={playing}
            onClick={() => setXSel(preset.val)}
          >
            {preset.label}
          </button>
        ))}
        <button type="button" onClick={() => play()} disabled={playing}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
