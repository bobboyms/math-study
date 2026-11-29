import React, {useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import styles from './styles.module.css';

// Componente do problema motivador e do fechamento do confronto de (sen x)/x.
//
// mode="motivator": mostra o gráfico de (sen x)/x com buraco em (0, 1), dois
// cursores simétricos se aproximando de zero pelos dois lados, e botão para
// comparar com o ângulo medido em graus, onde a razão aponta para pi/180.
//
// mode="trapped": mostra (sen x)/x presa entre cos x e y = 1 nos dois lados de
// zero, destacando também o erro relativo 1 - (sen x)/x abaixo de 1 - cos x.

const DEG_LIMIT = Math.PI / 180;

const texNum = (v, digits = 5) => {
  const r = Number(v.toFixed(digits));
  const clean = Object.is(r, -0) ? 0 : r;
  return clean.toFixed(digits).replace('.', '{,}');
};

const plainNum = (v, digits = 2) => {
  const r = Number(v.toFixed(digits));
  const clean = Object.is(r, -0) ? 0 : r;
  return clean.toFixed(digits).replace('-', '\u2212').replace('.', ',');
};

const sincRad = (x) => (Math.abs(x) < 1e-8 ? 1 : Math.sin(x) / x);
const sincDegAtRad = (xRad) => {
  if (Math.abs(xRad) < 1e-8) return DEG_LIMIT;
  const deg = (xRad * 180) / Math.PI;
  return Math.sin(xRad) / deg;
};

export default function SincPromiseMotivator({
  mode = 'motivator',
  initialX = mode === 'trapped' ? 0.45 : 0.1,
  caption,
}) {
  const [unit, setUnit] = useState('rad');
  const [xSel, setXSel] = useState(initialX);
  const duration = 3.2;
  const {ref, t, play, playing} = useAnimation({duration});

  const trapped = mode === 'trapped';
  const isDeg = !trapped && unit === 'deg';

  // Na animação, x desliza de 1,45 rad até o valor selecionado xSel (ou 0,10 se xSel for 0).
  const targetMag = Math.abs(xSel) < 0.005 ? 0.1 : Math.abs(xSel);
  const sign = xSel < 0 ? -1 : 1;
  const progress = playing ? ease(Math.max(0, t - 0.15) / (duration - 0.15)) : 1;
  const animMag = 1.45 + (targetMag - 1.45) * progress;
  // Arredondado a 0,01 na animação, como o deslizante: assim sen x, x e a
  // razão do painel fecham a conta em todo quadro.
  const xNow = playing ? sign * (Math.round(animMag * 100) / 100) : xSel;
  const absX = Math.abs(xNow);
  const atZero = !playing && absX < 1e-6;

  // Geometria do gráfico: x em [-1,75; 1,75] radianos (equivale a cerca de [-100°; 100°]).
  const VW = 560;
  const VH = 286;
  const padL = 48;
  const padR = 28;
  const padT = 26;
  const padB = 38;
  const xMin = -1.75;
  const xMax = 1.75;
  const yMin = -0.12;
  const yMax = 1.22;

  const X = (x) => padL + ((x - xMin) / (xMax - xMin)) * (VW - padL - padR);
  const Y = (y) => padT + ((yMax - y) / (yMax - yMin)) * (VH - padT - padB);

  const buildPath = (fn, a = -1.68, b = 1.68, steps = 160) => {
    const pts = [];
    for (let i = 0; i <= steps; i += 1) {
      const xv = a + ((b - a) * i) / steps;
      pts.push(`${X(xv).toFixed(1)} ${Y(fn(xv)).toFixed(1)}`);
    }
    return `M ${pts.join(' L ')}`;
  };

  const activeFn = isDeg ? sincDegAtRad : sincRad;
  const yHole = isDeg ? DEG_LIMIT : 1;
  const yCur = activeFn(xNow);
  const cosCur = Math.cos(xNow);
  const degNow = (xNow * 180) / Math.PI;
  const sinNow = Math.sin(xNow);

  const xTicksRad = [
    {at: -1.5, label: '-1{,}5'},
    {at: -1.0, label: '-1'},
    {at: -0.5, label: '-0{,}5'},
    {at: 0.5, label: '0{,}5'},
    {at: 1.0, label: '1'},
    {at: 1.5, label: '1{,}5'},
  ];
  const xTicksDeg = [
    {at: (-90 * Math.PI) / 180, label: '-90^\\circ'},
    {at: (-60 * Math.PI) / 180, label: '-60^\\circ'},
    {at: (-30 * Math.PI) / 180, label: '-30^\\circ'},
    {at: (30 * Math.PI) / 180, label: '30^\\circ'},
    {at: (60 * Math.PI) / 180, label: '60^\\circ'},
    {at: (90 * Math.PI) / 180, label: '90^\\circ'},
  ];
  const xTicks = isDeg ? xTicksDeg : xTicksRad;
  const yGrid = [0, 0.25, 0.5, 0.75, 1];

  const presets = trapped
    ? [
        {label: 'x = 0,80', v: 0.8},
        {label: 'x = 0,45', v: 0.45},
        {label: 'x = 0,10', v: 0.1},
        {label: 'x = \u22120,45', v: -0.45},
      ]
    : [
        {label: isDeg ? '30°' : 'x = 0,50', v: isDeg ? (30 * Math.PI) / 180 : 0.5},
        {label: isDeg ? '6°' : 'x = 0,10', v: isDeg ? (6 * Math.PI) / 180 : 0.1},
        {label: isDeg ? '1°' : 'x = 0,01', v: isDeg ? (1 * Math.PI) / 180 : 0.01},
        {label: isDeg ? '\u22126°' : 'x = \u22120,10', v: isDeg ? (-6 * Math.PI) / 180 : -0.1},
        {label: 'x = 0', v: 0},
      ];

  const defaultCaption = trapped
    ? 'A curva azul de (sen x)/x fica presa entre cos x (laranja) e a reta y = 1 (verde) nos dois lados de zero. Perto de zero, as duas curvas de fora encostam em 1.'
    : 'Pelos dois lados de zero, a curva azul de (sen x)/x aponta para o buraco aberto na altura 1. Use o botão de graus para ver a razão cair para perto de 0,01745.';

  return (
    <div className={shared.wrapper} data-explorer={trapped ? 'sinc-trapped' : 'sinc-promise-motivator'}>
      <figure className={styles.figure} ref={ref} aria-label={trapped ? 'Gráfico de sen x sobre x preso entre cos x e 1' : 'Gráfico de sen x sobre x perto de zero'}>
        <svg
          className={styles.svg}
          viewBox={`0 0 ${VW} ${VH}`}
          style={{maxWidth: `${VW}px`}}
          role="img"
          aria-label={trapped ? 'Curva sen x sobre x entre cos x e 1' : 'Curva sen x sobre x com buraco em (0, 1)'}
        >
          {/* Malha horizontal e vertical */}
          {yGrid.map((yv) => (
            <line
              key={`gy-${yv}`}
              x1={X(xMin)}
              y1={Y(yv)}
              x2={X(xMax)}
              y2={Y(yv)}
              stroke="var(--ifm-color-emphasis-200)"
              strokeWidth={1}
            />
          ))}
          {xTicks.map((tk) => (
            <line
              key={`gx-${tk.label}`}
              x1={X(tk.at)}
              y1={Y(yMax)}
              x2={X(tk.at)}
              y2={Y(yMin)}
              stroke="var(--ifm-color-emphasis-200)"
              strokeWidth={1}
            />
          ))}

          {/* Eixos */}
          <line x1={X(xMin)} y1={Y(0)} x2={X(xMax)} y2={Y(0)} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.4} />
          <line x1={X(0)} y1={Y(yMin)} x2={X(0)} y2={Y(yMax)} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.4} />

          {/* Curvas auxiliares conforme o modo */}
          {trapped && (
            <>
              {/* Faixa vertical do erro no ponto escolhido */}
              {!atZero && (
                <line
                  x1={X(xNow)}
                  y1={Y(cosCur)}
                  x2={X(xNow)}
                  y2={Y(1)}
                  stroke="var(--mv-tone-2)"
                  strokeWidth={5}
                  strokeOpacity={0.28}
                />
              )}
              <line
                x1={X(-1.68)}
                y1={Y(1)}
                x2={X(1.68)}
                y2={Y(1)}
                stroke="var(--mv-tone-3)"
                strokeWidth={2}
                strokeDasharray="6 4"
              />
              <path
                d={buildPath((xv) => Math.cos(xv))}
                fill="none"
                stroke="var(--mv-tone-2)"
                strokeWidth={2.2}
                strokeDasharray="6 4"
              />
              <SvgMath x={X(1.36)} y={Y(1) - 13} math="y = 1" fontSize={12} tone={3} halo />
              <SvgMath x={X(1.36)} y={Y(0.36)} math="\cos x" fontSize={12} tone={2} anchor="start" space={60} halo />
            </>
          )}

          {!trapped && (
            <>
              <line
                x1={X(-1.68)}
                y1={Y(1)}
                x2={X(1.68)}
                y2={Y(1)}
                stroke={isDeg ? 'var(--mv-guide)' : 'var(--mv-tone-3)'}
                strokeWidth={1.8}
                strokeDasharray="5 4"
              />
              <SvgMath
                x={X(1.36)}
                y={Y(1) - 13}
                math="y = 1"
                fontSize={12}
                tone={isDeg ? undefined : 3}
                halo
              />
              {isDeg && (
                <>
                  <path
                    d={buildPath(sincRad)}
                    fill="none"
                    stroke="var(--mv-guide)"
                    strokeWidth={1.6}
                    strokeDasharray="4 4"
                  />
                  <SvgMath
                    x={X(-1.18)}
                    y={Y(sincRad(1.18)) - 18}
                    math="\text{em radianos}"
                    fontSize={11}
                    halo
                  />
                </>
              )}
            </>
          )}

          {/* Curva principal */}
          <path
            d={buildPath(activeFn)}
            fill="none"
            stroke="var(--mv-tone-1)"
            strokeWidth={2.8}
          />

          {!isDeg ? (
            <SvgMath
              x={X(-1.2)}
              y={Y(sincRad(1.2)) + 30}
              math="\dfrac{\sen x}{x}"
              fontSize={12}
              tone={1}
              halo
            />
          ) : (
            <SvgMath
              x={X(1.05)}
              y={Y(DEG_LIMIT) - 18}
              math="\dfrac{\sen(x^\circ)}{x} \to \dfrac{\pi}{180}"
              fontSize={12}
              tone={1}
              halo
            />
          )}

          {/* Buraco aberto em x = 0 */}
          <circle
            cx={X(0)}
            cy={Y(yHole)}
            r={5.5}
            fill="var(--mv-paper)"
            stroke="var(--mv-tone-1)"
            strokeWidth={2.3}
          />

          {/* Pontos móveis aproximando-se pelos dois lados */}
          {!atZero && (
            <>
              <line
                x1={X(xNow)}
                y1={Y(0)}
                x2={X(xNow)}
                y2={Y(yCur)}
                stroke="var(--mv-tone-2)"
                strokeWidth={1.4}
                strokeDasharray="3 3"
              />
              {!trapped && (
                <>
                  <line
                    x1={X(-xNow)}
                    y1={Y(0)}
                    x2={X(-xNow)}
                    y2={Y(yCur)}
                    stroke="var(--mv-guide)"
                    strokeWidth={1.2}
                    strokeDasharray="3 3"
                  />
                  <circle cx={X(-xNow)} cy={Y(yCur)} r={4.2} fill="var(--mv-paper)" stroke="var(--mv-tone-2)" strokeWidth={2} />
                </>
              )}
              {trapped && (
                <>
                  <circle cx={X(xNow)} cy={Y(cosCur)} r={4.5} fill="var(--mv-tone-2)" />
                  <circle cx={X(xNow)} cy={Y(1)} r={4.5} fill="var(--mv-tone-3)" />
                </>
              )}
              <circle cx={X(xNow)} cy={Y(yCur)} r={5.5} fill={trapped ? 'var(--mv-tone-1)' : 'var(--mv-tone-2)'} />
            </>
          )}

          {/* Rótulos dos eixos por último: a guia do ponto espelhado (x
              negativo pequeno) passava sobre o 1 e o 0,5, e o cos x tracejado
              cruza o eixo x sobre o −1,5 e o 1,5. O halo os mantém legíveis. */}
          {xTicks.map((tk) => (
            <SvgMath key={`lx-${tk.label}`} x={X(tk.at)} y={Y(0) + 16} math={tk.label} fontSize={11} halo />
          ))}
          <SvgMath x={X(0) - 8} y={Y(0.5)} math="0{,}5" fontSize={11} anchor="end" space={50} halo />
          <SvgMath x={X(0) - 10} y={Y(1) + 14} math="1" fontSize={11} anchor="end" space={40} halo />
          <SvgMath x={X(xMax) - 4} y={Y(0) - 13} math={isDeg ? 'x^\\circ' : 'x'} fontSize={13} anchor="end" space={50} halo />
          <SvgMath x={X(0) + 8} y={Y(yMax) + 8} math="y" fontSize={13} anchor="start" space={40} halo />
        </svg>
        <figcaption className={styles.caption}>{caption ?? defaultCaption}</figcaption>
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            {isDeg
              ? `Ângulo escolhido: ${plainNum(degNow, 1)}°`
              : `Ângulo x em radianos: ${plainNum(xNow, 2)} rad`}
          </span>
          <input
            type="range"
            min={-1.5}
            max={1.5}
            step={0.01}
            value={xNow}
            disabled={playing}
            onChange={(e) => setXSel(Number(e.target.value))}
            aria-label="Valor de x"
          />
        </label>
      </div>

      <div className={shared.readout} aria-live="polite">
        {atZero ? (
          <p>
            Em <Formula math="x = 0" />, numerador e denominador valem zero:{' '}
            <Formula math="\dfrac{\sen 0}{0} = \dfrac{0}{0}" /> não existe, e por isso o gráfico tem um buraco aberto. O limite olha só para os pontos vizinhos, com <Formula math="x \neq 0" />.
          </p>
        ) : trapped ? (
          <>
            <p className={shared.formula}>
              <span className={styles.tone2}>Piso: </span>
              <Formula math={`\\cos(${texNum(xNow, 2)}) \\approx ${texNum(cosCur, 5)}`} />
              {'   |   '}
              <span className={styles.tone1}>Meio: </span>
              <Formula math={`\\dfrac{\\sen(${texNum(xNow, 2)})}{${texNum(xNow, 2)}} \\approx ${texNum(yCur, 5)}`} />
              {'   |   '}
              <span className={styles.tone3}>Teto: </span>
              <Formula math="1" />
            </p>
            <p>
              Erro relativo de trocar <Formula math="\sen x" /> por <Formula math="x" />:{' '}
              <Formula math={`1 - \\dfrac{\\sen x}{x} \\approx ${texNum(1 - yCur, 5)}`} /> (ou{' '}
              <Formula math={`${texNum((1 - yCur) * 100, 3)}\\%`} />), garantido abaixo de{' '}
              <Formula math={`1 - \\cos x \\approx ${texNum(1 - cosCur, 5)}`} /> (ou{' '}
              <Formula math={`${texNum((1 - cosCur) * 100, 3)}\\%`} />).
            </p>
          </>
        ) : isDeg ? (
          <>
            <p className={shared.formula}>
              <Formula
                math={`\\sen(${texNum(degNow, 2)}^\\circ) \\approx ${texNum(sinNow, 5)}, \\qquad \\text{ângulo} = ${texNum(degNow, 2)}^\\circ, \\qquad \\dfrac{\\sen(${texNum(degNow, 2)}^\\circ)}{${texNum(degNow, 2)}} \\approx ${texNum(yCur, 5)}`}
              />
            </p>
            <p>
              Em graus, o denominador é um número grande para a mesma abertura, e a razão aponta para{' '}
              <Formula math={`\\dfrac{\\pi}{180} \\approx 0{,}01745`} />, não para <Formula math="1" />. É esse fator extra que os radianos evitam.
            </p>
          </>
        ) : (
          <>
            <p className={shared.formula}>
              <Formula
                math={`\\sen(${texNum(xNow, 2)}) \\approx ${texNum(sinNow, 5)}, \\qquad x = ${texNum(xNow, 2)}, \\qquad \\dfrac{\\sen x}{x} \\approx ${texNum(yCur, 5)}`}
              />
            </p>
            <p>
              No espelho negativo <Formula math={`x = ${texNum(-xNow, 2)}`} />, os dois sinais negativos se cancelam e a razão vale exatamente o mesmo:{' '}
              <Formula math={texNum(yCur, 5)} />.
            </p>
          </>
        )}
      </div>

      <div className={shared.buttons}>
        {presets.map((p) => (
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
        {!trapped && (
          <button
            type="button"
            className={isDeg ? styles.active : undefined}
            aria-pressed={isDeg}
            disabled={playing}
            onClick={() => setUnit((u) => (u === 'rad' ? 'deg' : 'rad'))}
          >
            {isDeg ? 'Voltar para radianos' : 'Comparar com graus'}
          </button>
        )}
        <button type="button" onClick={() => play()} disabled={playing}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
