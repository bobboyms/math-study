import React, {useRef, useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import styles from '../SincPromiseMotivator/styles.module.css';

// Visualizador do Teorema do Confronto:
// - Caso principal: f(x) = x^2 sen(1/x) presa entre g(x) = -x^2 e h(x) = x^2.
//   Botões de zoom (1x, 5x, 25x) animados mostram que, por mais rápido que
//   sen(1/x) oscile entre -1 e 1, as paredes -x^2 e x^2 fecham na altura 0.
// - Botão de contraexemplo: f(x) = sen(1/x) entre g(x) = -1 e h(x) = 1. Mesmo
//   com zoom de 25x, as paredes continuam em -1 e +1 e não fecham o cerco.

const ZOOMS = [
  {factor: 1, label: 'Zoom 1×', xHalf: 0.5, yHalfTrap: 0.27, xTick: 0.25, yTickTrap: '0{,}2', yTickVal: 0.2},
  {factor: 5, label: 'Zoom 5×', xHalf: 0.1, yHalfTrap: 0.011, xTick: 0.05, yTickTrap: '0{,}01', yTickVal: 0.01},
  {factor: 25, label: 'Zoom 25×', xHalf: 0.02, yHalfTrap: 0.00044, xTick: 0.01, yTickTrap: '0{,}0004', yTickVal: 0.0004},
];

const texDec = (v, digits = 6) => {
  const r = Number(v.toFixed(digits));
  const clean = Object.is(r, -0) ? 0 : r;
  return String(clean).replace('.', '{,}');
};

// Amostra f(x) = amp(x) * sen(1/x) sem perder os picos e vales perto da origem.
function buildOscillatingPath(xHalf, X, Y, ampFn, minPxStep = 0.55, plotWidth = 460) {
  const halfPx = plotWidth / 2;
  const xCutoff = (xHalf * minPxStep) / halfPx;

  // Largura de 1 pixel em unidades de x. Abaixo de xBand, um período de
  // sen(1/x) (cerca de 2πx²) fica mais estreito que 2 px: ali a curva é
  // desenhada como uma faixa em zigue-zague entre -amp e +amp, que é o que o
  // olho veria. Antes, um trecho uniforme de 90 pontos serrilhava o Zoom 25×
  // e um segmento reto ligava o último pico ao ponto junto de 0.
  const pxX = xHalf / halfPx;
  const xBand = Math.max(xCutoff, Math.sqrt((2 * pxX) / (2 * Math.PI)));

  const sampleSide = (sign) => {
    const xs = [];
    // Trecho externo uniforme (curva lenta perto da borda da janela)
    const outerStart = Math.max(xCutoff, xHalf * 0.12);
    const outerSteps = 90;
    for (let i = 0; i <= outerSteps; i += 1) {
      const xv = xHalf - ((xHalf - outerStart) * i) / outerSteps;
      if (xv >= xBand) xs.push(xv);
    }
    // Múltiplos de pi/4 na fase u = 1/x desde a borda da janela até xBand
    // (pega todos os picos, zeros e vales)
    const uStart = Math.ceil((1 / xHalf) / (Math.PI / 4));
    const uEnd = Math.floor((1 / xBand) / (Math.PI / 4));
    for (let k = uStart; k <= uEnd; k += 1) {
      const xv = 1 / ((k * Math.PI) / 4);
      if (xv <= xHalf && xv >= xBand) xs.push(xv);
    }
    xs.sort((a, b) => b - a);
    const pt = (mag, yv) => `${X(sign * mag).toFixed(1)} ${Y(yv).toFixed(1)}`;
    const pts = xs.map((mag) => pt(mag, ampFn(sign * mag) * Math.sin(1 / (sign * mag))));
    // Faixa em zigue-zague, meio pixel por dente, até junto de 0
    let up = true;
    for (let mag = xBand - pxX / 2; mag > xCutoff; mag -= pxX / 2) {
      const amp = Math.abs(ampFn(sign * mag));
      pts.push(pt(mag, up ? amp : -amp));
      up = !up;
    }
    return pts;
  };

  const leftPts = sampleSide(-1);
  const rightPts = sampleSide(1).reverse();
  return `M ${leftPts.join(' L ')} M ${rightPts.join(' L ')}`;
}

export default function SqueezeTheoremTrap({initialZoom = 0, initialCounter = false, caption}) {
  const [zoomIdx, setZoomIdx] = useState(initialZoom);
  const [counter, setCounter] = useState(initialCounter);
  const [fracX, setFracX] = useState(0.55); // posição relativa na meia-janela [-1, 1]
  const prevZoom = useRef(initialZoom);
  const modeAnim = useRef('intro'); // 'intro' | 'zoom'

  const duration = 2.6;
  const {ref, t, play, playing} = useAnimation({duration});

  const prog = playing ? ease(t / duration) : 1;

  // Interpola escala suavemente quando o aluno troca o nível de zoom
  const zFrom = ZOOMS[prevZoom.current];
  const zTo = ZOOMS[zoomIdx];
  const isZoomAnim = playing && modeAnim.current === 'zoom';

  const xHalf = isZoomAnim ? zFrom.xHalf * (zTo.xHalf / zFrom.xHalf) ** prog : zTo.xHalf;
  const yHalf = counter
    ? 1.32
    : isZoomAnim
      ? zFrom.yHalfTrap * (zTo.yHalfTrap / zFrom.yHalfTrap) ** prog
      : zTo.yHalfTrap;

  // Na animação inicial ('intro'), um cursor varre da borda rumo a perto de zero
  const activeFrac = playing && modeAnim.current === 'intro' ? 0.92 - 0.37 * prog : fracX;
  const xProbe = Math.abs(activeFrac) < 0.04 ? 0.04 * xHalf : activeFrac * xHalf;

  const VW = 560;
  const VH = 286;
  const padL = 62;
  const padR = 26;
  const padT = 26;
  const padB = 38;
  const plotW = VW - padL - padR;

  const X = (x) => padL + ((x + xHalf) / (2 * xHalf)) * plotW;
  const Y = (y) => padT + ((yHalf - y) / (2 * yHalf)) * (VH - padT - padB);

  const buildSmooth = (fn, steps = 120) => {
    const pts = [];
    for (let i = 0; i <= steps; i += 1) {
      const xv = -xHalf + (2 * xHalf * i) / steps;
      pts.push(`${X(xv).toFixed(1)} ${Y(fn(xv)).toFixed(1)}`);
    }
    return `M ${pts.join(' L ')}`;
  };

  const upperFn = (x) => (counter ? 1 : x * x);
  const lowerFn = (x) => (counter ? -1 : -x * x);
  const midFn = (x) => (Math.abs(x) < 1e-9 ? 0 : (counter ? 1 : x * x) * Math.sin(1 / x));

  const gProbe = lowerFn(xProbe);
  const fProbe = midFn(xProbe);
  const hProbe = upperFn(xProbe);

  const curZoom = ZOOMS[zoomIdx];
  const digitsY = curZoom.factor === 25 && !counter ? 6 : curZoom.factor === 5 && !counter ? 5 : 4;
  const digitsX = curZoom.factor === 25 ? 4 : 3;

  const selectZoom = (idx) => {
    if (idx === zoomIdx) return;
    prevZoom.current = zoomIdx;
    modeAnim.current = 'zoom';
    setZoomIdx(idx);
    play({duration: 1.8});
  };

  const replayIntro = () => {
    modeAnim.current = 'intro';
    play({duration});
  };

  const defaultCaption =
    'A curva azul oscila cada vez mais rápido perto de zero, mas nunca atravessa o teto verde nem o piso laranja. Dê zoom para ver as duas parábolas fecharem o cerco na altura 0, e teste o contraexemplo.';

  return (
    <div className={shared.wrapper} data-explorer="squeeze-theorem-trap">
      <figure className={styles.figure} ref={ref} aria-label="Função presa entre duas curvas perto de zero">
        <svg
          className={styles.svg}
          viewBox={`0 0 ${VW} ${VH}`}
          style={{maxWidth: `${VW}px`}}
          role="img"
          aria-label={counter ? 'Contraexemplo: sen(1/x) entre -1 e 1' : 'Confronto: x ao quadrado sen(1/x) entre -x ao quadrado e x ao quadrado'}
        >
          {/* Malha */}
          {[-0.5, 0.5].map((fr) => (
            <line
              key={`gx-${fr}`}
              x1={X(fr * xHalf)}
              y1={Y(yHalf)}
              x2={X(fr * xHalf)}
              y2={Y(-yHalf)}
              stroke="var(--ifm-color-emphasis-200)"
              strokeWidth={1}
            />
          ))}
          {[-1, 1].map((sg) => {
            const yv = counter ? sg * 1 : sg * curZoom.yTickVal;
            return (
              <line
                key={`gy-${sg}`}
                x1={X(-xHalf)}
                y1={Y(yv)}
                x2={X(xHalf)}
                y2={Y(yv)}
                stroke="var(--ifm-color-emphasis-200)"
                strokeWidth={1}
              />
            );
          })}

          {/* Eixos */}
          <line x1={X(-xHalf)} y1={Y(0)} x2={X(xHalf)} y2={Y(0)} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.4} />
          <line x1={X(0)} y1={Y(-yHalf)} x2={X(0)} y2={Y(yHalf)} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.4} />

          {/* Marcas dos eixos (quando o zoom assentou). As marcas de x ficam na
              borda de baixo, fora da faixa onde a curva oscila. */}
          {!isZoomAnim && (
            <>
              <SvgMath
                x={X(-curZoom.xTick)}
                y={Y(-yHalf) + 14}
                math={`-${texDec(curZoom.xTick, 3)}`}
                fontSize={11}
                halo
              />
              <SvgMath
                x={X(curZoom.xTick)}
                y={Y(-yHalf) + 14}
                math={texDec(curZoom.xTick, 3)}
                fontSize={11}
                halo
              />
              <SvgMath
                x={padL - 6}
                y={Y(counter ? 1 : curZoom.yTickVal)}
                math={counter ? '1' : curZoom.yTickTrap}
                fontSize={11}
                anchor="end"
                space={58}
                halo
              />
              <SvgMath
                x={padL - 6}
                y={Y(counter ? -1 : -curZoom.yTickVal)}
                math={counter ? '-1' : `-${curZoom.yTickTrap}`}
                fontSize={11}
                anchor="end"
                space={58}
                halo
              />
            </>
          )}

          <SvgMath x={X(xHalf) + 6} y={Y(0)} math="x" fontSize={13} anchor="start" space={20} halo />
          <SvgMath x={X(0) + 8} y={Y(yHalf) + 8} math="y" fontSize={13} anchor="start" space={40} halo />

          {/* Faixa vertical entre o piso e o teto no ponto inspecionado */}
          <line
            x1={X(xProbe)}
            y1={Y(gProbe)}
            x2={X(xProbe)}
            y2={Y(hProbe)}
            stroke="var(--mv-guide)"
            strokeWidth={4}
            strokeOpacity={0.35}
          />

          {/* Paredes superior (tom 3) e inferior (tom 2) */}
          <path
            d={buildSmooth(upperFn)}
            fill="none"
            stroke="var(--mv-tone-3)"
            strokeWidth={2.2}
            strokeDasharray="6 4"
          />
          <path
            d={buildSmooth(lowerFn)}
            fill="none"
            stroke="var(--mv-tone-2)"
            strokeWidth={2.2}
            strokeDasharray="6 4"
          />

          {/* Função oscilante do meio (tom 1) */}
          <path
            d={buildOscillatingPath(xHalf, X, Y, upperFn, 0.55, plotW)}
            fill="none"
            stroke="var(--mv-tone-1)"
            strokeWidth={1.85}
          />

          {/* Rótulos das curvas */}
          <SvgMath
            x={X(-0.72 * xHalf)}
            y={Y(upperFn(0.72 * xHalf)) - 15}
            math={counter ? 'h(x) = 1' : 'h(x) = x^2'}
            fontSize={12}
            tone={3}
            halo
          />
          <SvgMath
            x={X(-0.72 * xHalf)}
            y={Y(lowerFn(0.72 * xHalf)) + 16}
            math={counter ? 'g(x) = -1' : 'g(x) = -x^2'}
            fontSize={12}
            tone={2}
            halo
          />
          <SvgMath
            x={X(0.68 * xHalf)}
            y={counter ? Y(0) - 16 : Y(upperFn(0.88 * xHalf)) - 15}
            math={counter ? '\\sen\\!\\left(\\tfrac{1}{x}\\right)' : 'x^2\\sen\\!\\left(\\tfrac{1}{x}\\right)'}
            fontSize={12}
            tone={1}
            halo
          />

          {/* Pontos no ponto inspecionado e na origem */}
          {!counter && (
            <circle
              cx={X(0)}
              cy={Y(0)}
              r={5}
              fill="var(--mv-paper)"
              stroke="var(--mv-tone-1)"
              strokeWidth={2.2}
            />
          )}
          <circle cx={X(xProbe)} cy={Y(hProbe)} r={4.2} fill="var(--mv-tone-3)" />
          <circle cx={X(xProbe)} cy={Y(gProbe)} r={4.2} fill="var(--mv-tone-2)" />
          <circle cx={X(xProbe)} cy={Y(fProbe)} r={5} fill="var(--mv-tone-1)" />
        </svg>
        <figcaption className={styles.caption}>{caption ?? defaultCaption}</figcaption>
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Ponto inspecionado na janela ({curZoom.label}): x ={' '}
            {String(Number(xProbe.toFixed(digitsX))).replace('-', '\u2212').replace('.', ',')}
          </span>
          <input
            type="range"
            min={-0.95}
            max={0.95}
            step={0.05}
            value={activeFrac}
            disabled={playing}
            onChange={(e) => {
              const v = Number(e.target.value);
              setFracX(Math.abs(v) < 0.04 ? 0.05 : v);
            }}
            aria-label="Posição de x na janela atual"
          />
        </label>
      </div>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <span className={styles.tone2}>Piso: </span>
          <Formula math={texDec(gProbe, digitsY)} />
          {'  '}
          <Formula math="\le" />
          {'  '}
          <span className={styles.tone1}>Meio: </span>
          <Formula math={texDec(fProbe, digitsY)} />
          {'  '}
          <Formula math="\le" />
          {'  '}
          <span className={styles.tone3}>Teto: </span>
          <Formula math={texDec(hProbe, digitsY)} />
        </p>
        <p>
          {counter ? (
            <>
              <strong>Contraexemplo:</strong> mesmo no {curZoom.label}, o piso continua em{' '}
              <Formula math="-1" /> e o teto continua em <Formula math="1" />. Como os limites de fora são diferentes, o cerco não fecha e{' '}
              <Formula math="\sen(1/x)" /> continua oscilando sem limite.
            </>
          ) : (
            <>
              No <strong>{curZoom.label}</strong> (janela até <Formula math={`\\pm ${texDec(curZoom.xHalf, 2)}`} />), a altura máxima da faixa inteira caiu para{' '}
              <Formula math={`\\pm ${texDec(curZoom.xHalf * curZoom.xHalf, 5)}`} />. As duas paredes se encontram em{' '}
              <Formula math="0" /> e obrigam <Formula math="x^2\sen(1/x)" /> a convergir para <Formula math="0" />.
            </>
          )}
        </p>
      </div>

      <div className={shared.buttons}>
        {ZOOMS.map((z, idx) => (
          <button
            key={z.label}
            type="button"
            disabled={playing}
            aria-pressed={idx === zoomIdx}
            onClick={() => selectZoom(idx)}
          >
            {z.label}
          </button>
        ))}
        <button
          type="button"
          className={counter ? styles.active : undefined}
          aria-pressed={counter}
          disabled={playing}
          onClick={() => setCounter((c) => !c)}
        >
          {counter ? 'Voltar para x² sen(1/x)' : 'Contraexemplo: sen(1/x)'}
        </button>
        <button type="button" onClick={replayIntro} disabled={playing}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
