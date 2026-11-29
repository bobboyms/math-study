import React, {useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {arcPath, ease, onCircle} from '../mathviz/useAnimation';
import styles from './styles.module.css';

// A cadeia geométrica no 1º quadrante do ciclo de raio 1:
// - À esquerda: triângulo interno OAP (tom 1), acréscimo do setor circular OAP
//   (tom 2) e acréscimo do triângulo externo OAT na reta x = 1 (tom 3).
// - À direita: barras horizontais comparando (1) as três áreas encaixadas
//   (1/2) sen x < (1/2) x < (1/2) tg x, e (2) após dividir por sen x e
//   inverter, cos x < (sen x)/x < 1 espremendo (sen x)/x até 1.

// Cinco casas: com quatro, em x = 0,05 o painel mostrava 0,0500 < 0,0500 < 0,0500.
const texDec = (v, digits = 5) => {
  const r = Number(v.toFixed(digits));
  const clean = Object.is(r, -0) ? 0 : r;
  return clean.toFixed(digits).replace('.', '{,}');
};

export default function SectorSqueezeGeometry({initialX = 0.55, caption}) {
  const [xSel, setXSel] = useState(initialX);
  const [animTarget, setAnimTarget] = useState(null);
  const duration = 3.4;
  const {ref, t, play, playing} = useAnimation({duration});

  const prog = playing ? ease(Math.max(0, t - 0.15) / (duration - 0.15)) : 1;
  const dest = animTarget ?? xSel;
  const startX = dest > 0.75 ? 0.2 : 0.95;
  const x = playing ? startX + (dest - startX) * prog : xSel;

  const sinX = Math.sin(x);
  const cosX = Math.cos(x);
  const tanX = Math.tan(x);

  const areaInner = 0.5 * sinX;
  const areaSector = 0.5 * x;
  const areaOuter = 0.5 * tanX;
  const sincX = sinX / x;

  // -----------------------------------------------------------------------
  // SVG 1: Primeiro quadrante do ciclo de raio 1
  // x matemático de -0,14 a 1,28; y matemático de -0,16 a 1,64 (comporta até x = 1,00 rad, tg 1 = 1,557)
  const CW = 280;
  const CH = 300;
  const R = 152;
  const cx = 36;
  const cy = 262;

  const [px, py] = onCircle(cx, cy, R, x);
  const ax = cx + R;
  const ay = cy;
  const tx = cx + R;
  const ty = cy - tanX * R;

  // Polígono da fatia lunar entre a corda AP e o arco AP (tom 2)
  const arcSteps = 28;
  const arcPtsForward = [];
  for (let i = 0; i <= arcSteps; i += 1) {
    const ang = (x * i) / arcSteps;
    const [ux, uy] = onCircle(cx, cy, R, ang);
    arcPtsForward.push(`${ux.toFixed(1)},${uy.toFixed(1)}`);
  }
  const arcPtsBackward = [...arcPtsForward].reverse();

  // Triângulo interno OAP (azul)
  const polyTriInner = `${cx},${cy} ${ax},${ay} ${px.toFixed(1)},${py.toFixed(1)}`;
  // Sobra do setor além da corda AP (laranja): setor inteiro é azul + laranja
  const polyLune = arcPtsForward.join(' ');
  // Sobra do triângulo externo além do arco AP (verde): OAT inteiro é azul + laranja + verde
  const polyOuterCap = `${ax},${ay} ${tx.toFixed(1)},${ty.toFixed(1)} ${arcPtsBackward.join(' ')}`;

  // -----------------------------------------------------------------------
  // SVG 2: Barras horizontais das três áreas e das três razões
  const BW = 315;
  const BH = 300;
  const barX = 76;
  const barMaxW = 172;
  const areaScale = barMaxW / 0.82; // 0,5 * tg(1,00) = 0,7787 cabe com folga

  const shrinkToSmall = () => {
    setXSel(0.1);
    setAnimTarget(0.1);
    play();
  };

  const replayCurrent = () => {
    setAnimTarget(null);
    play();
  };

  const defaultCaption =
    'À esquerda, o triângulo OAP (azul) cabe no setor OAP (azul + laranja), que cabe no triângulo OAT (azul + laranja + verde). À direita, encolher x faz as áreas irem a zero enquanto cos x aperta (sen x)/x contra 1.';

  return (
    <div className={shared.wrapper} data-explorer="sector-squeeze-geometry">
      <figure className={styles.figure} ref={ref} aria-label="Comparação geométrica de áreas no ciclo trigonométrico">
        <div className={styles.row}>
          {/* Ciclo trigonométrico */}
          <svg
            className={styles.svg}
            viewBox={`0 0 ${CW} ${CH}`}
            style={{maxWidth: `${CW}px`}}
            role="img"
            aria-label="Primeiro quadrante do ciclo com triângulo interno, setor e triângulo da tangente"
          >
            {/* Regiões preenchidas encaixadas */}
            <polygon points={polyTriInner} fill="var(--mv-tone-1)" fillOpacity={0.24} />
            <polygon points={polyLune} fill="var(--mv-tone-2)" fillOpacity={0.32} />
            <polygon points={polyOuterCap} fill="var(--mv-tone-3)" fillOpacity={0.25} />

            {/* Eixos e guia da reta x = 1 */}
            <line x1={cx - 16} y1={cy} x2={ax + 34} y2={cy} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.4} />
            <line x1={cx} y1={cy + 16} x2={cx} y2={16} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.4} />
            <line x1={ax} y1={cy} x2={ax} y2={16} stroke="var(--mv-guide)" strokeWidth={1.2} strokeDasharray="4 4" />

            {/* Quarto de circunferência completo */}
            <path d={arcPath(cx, cy, R, 0, Math.PI / 2)} fill="none" stroke="var(--ifm-color-emphasis-400)" strokeWidth={1.3} />

            {/* Altura de P (sen x) tracejada */}
            <line x1={px} y1={cy} x2={px} y2={py} stroke="var(--mv-tone-1)" strokeWidth={1.8} strokeDasharray="4 3" />

            {/* Corda AP (tom 1), arco AP (tom 2) e segmento AT = tg x (tom 3) */}
            <line x1={ax} y1={ay} x2={px} y2={py} stroke="var(--mv-tone-1)" strokeWidth={2.2} />
            <path d={arcPath(cx, cy, R, 0, x)} fill="none" stroke="var(--mv-tone-2)" strokeWidth={3.6} strokeLinecap="round" />
            <line x1={ax} y1={ay} x2={tx} y2={ty} stroke="var(--mv-tone-3)" strokeWidth={3.2} strokeLinecap="round" />

            {/* Raio prolongado de O até T */}
            <line x1={cx} y1={cy} x2={tx} y2={ty} stroke="var(--ifm-color-emphasis-700)" strokeWidth={1.6} />
            <line x1={cx} y1={cy} x2={ax} y2={ay} stroke="var(--ifm-color-emphasis-700)" strokeWidth={1.6} />

            {/* Marca de ângulo reto em A */}
            <polyline
              points={`${ax - 9},${ay} ${ax - 9},${ay - 9} ${ax},${ay - 9}`}
              fill="none"
              stroke="var(--ifm-color-emphasis-600)"
              strokeWidth={1.2}
            />

            {/* Arco do ângulo x na origem */}
            {x >= 0.16 && (
              <>
                <path d={arcPath(cx, cy, 32, 0, x)} fill="none" stroke="var(--mv-tone-2)" strokeWidth={1.6} />
                <SvgMath
                  x={cx + 44 * Math.cos(x / 2)}
                  y={cy - 44 * Math.sin(x / 2)}
                  math="x"
                  fontSize={13}
                  tone={2}
                  halo
                />
              </>
            )}

            {/* Vértices O, A, P, T em direções que nunca colidem mesmo para x pequeno */}
            <circle cx={cx} cy={cy} r={3.5} fill="var(--ifm-font-color-base)" />
            <circle cx={ax} cy={ay} r={3.8} fill="var(--ifm-font-color-base)" />
            <circle cx={px} cy={py} r={4.2} fill="var(--mv-tone-1)" />
            <circle cx={tx} cy={ty} r={4.2} fill="var(--mv-tone-3)" />

            <SvgMath x={cx - 12} y={cy + 16} math="O" fontSize={13} space={36} />
            <SvgMath x={ax} y={ay + 18} math="A(1,\ 0)" fontSize={12} space={70} />
            <SvgMath x={px - 14} y={py - 11} math="P" fontSize={13} tone={1} anchor="end" space={40} halo />
            <SvgMath x={tx + 10} y={ty - 4} math="T" fontSize={13} tone={3} anchor="start" space={40} halo />

            {x >= 0.32 && (
              <>
                <SvgMath x={px - 6} y={(cy + py) / 2} math="\sen x" fontSize={12} tone={1} anchor="end" space={60} halo />
                <SvgMath x={ax + 8} y={(ay + ty) / 2 + 8} math="\tg x" fontSize={12} tone={3} anchor="start" space={60} halo />
              </>
            )}
          </svg>

          {/* Painel de barras: áreas em cima, razões após dividir e inverter embaixo */}
          <svg
            className={styles.svg}
            viewBox={`0 0 ${BW} ${BH}`}
            style={{maxWidth: `${BW}px`}}
            role="img"
            aria-label="Barras comparando as três áreas e as três razões"
          >
            {/* Bloco 1: Áreas encaixadas */}
            <SvgMath x={12} y={20} math="\text{1. Áreas encaixadas:}" fontSize={12} anchor="start" space={240} />

            {[
              {y: 42, label: '\\tfrac{1}{2}\\sen x', val: areaInner, w: areaInner * areaScale, tone: 1},
              {y: 74, label: '\\tfrac{1}{2}x', val: areaSector, w: areaSector * areaScale, tone: 2},
              {y: 106, label: '\\tfrac{1}{2}\\tg x', val: areaOuter, w: areaOuter * areaScale, tone: 3},
            ].map((b) => (
              <g key={b.label}>
                <SvgMath x={barX - 8} y={b.y + 9} math={b.label} fontSize={12} tone={b.tone} anchor="end" space={68} />
                <rect
                  x={barX}
                  y={b.y}
                  width={Math.max(2, b.w)}
                  height={18}
                  rx={3}
                  fill={`var(--mv-tone-${b.tone})`}
                  fillOpacity={0.32}
                  stroke={`var(--mv-tone-${b.tone})`}
                  strokeWidth={1.6}
                />
                <SvgMath
                  x={barX + Math.max(2, b.w) + 7}
                  y={b.y + 9}
                  math={texDec(b.val)}
                  fontSize={11}
                  anchor="start"
                  space={56}
                />
              </g>
            ))}

            <line x1={12} y1={146} x2={BW - 12} y2={146} stroke="var(--ifm-color-emphasis-300)" strokeWidth={1} />

            {/* Bloco 2: Razões após dividir por sen x e inverter */}
            <SvgMath x={12} y={168} math="\text{2. Dividindo e invertendo:}" fontSize={12} anchor="start" space={260} />

            {/* Guia vertical em 1 */}
            <line
              x1={barX + barMaxW}
              y1={186}
              x2={barX + barMaxW}
              y2={282}
              stroke="var(--mv-guide)"
              strokeWidth={1.3}
              strokeDasharray="4 3"
            />

            {[
              {y: 192, label: '\\cos x', val: cosX, w: cosX * barMaxW, tone: 3},
              {y: 224, label: '\\tfrac{\\sen x}{x}', val: sincX, w: sincX * barMaxW, tone: 2},
              {y: 256, label: '1', val: 1, w: barMaxW, tone: 1},
            ].map((b) => (
              <g key={`r-${b.label}`}>
                <SvgMath x={barX - 8} y={b.y + 9} math={b.label} fontSize={12} tone={b.tone} anchor="end" space={68} />
                <rect
                  x={barX}
                  y={b.y}
                  width={Math.max(2, b.w)}
                  height={18}
                  rx={3}
                  fill={`var(--mv-tone-${b.tone})`}
                  fillOpacity={0.32}
                  stroke={`var(--mv-tone-${b.tone})`}
                  strokeWidth={1.6}
                />
                {/* O número fica à direita da guia tracejada em 1, para a guia não riscá-lo */}
                <SvgMath
                  x={barX + barMaxW + 7}
                  y={b.y + 9}
                  math={b.label === '1' ? '1{,}00000' : texDec(b.val)}
                  fontSize={11}
                  anchor="start"
                  space={56}
                />
              </g>
            ))}
          </svg>
        </div>
        <figcaption className={styles.caption}>{caption ?? defaultCaption}</figcaption>
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Ângulo x no 1º quadrante: {x.toFixed(2).replace('.', ',')} rad (cerca de{' '}
            {((x * 180) / Math.PI).toFixed(1).replace('.', ',')}°)
          </span>
          <input
            type="range"
            min={0.05}
            max={1.0}
            step={0.01}
            value={x}
            disabled={playing}
            onChange={(e) => {
              setAnimTarget(null);
              setXSel(Number(e.target.value));
            }}
            aria-label="Ângulo x em radianos"
          />
        </label>
      </div>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <span className={styles.tone1}>Altura: </span>
          <Formula math={`\\sen x \\approx ${texDec(sinX)}`} />
          {'  '}
          <Formula math="<" />
          {'  '}
          <span className={styles.tone2}>Arco: </span>
          <Formula math={`x = ${texDec(x)}`} />
          {'  '}
          <Formula math="<" />
          {'  '}
          <span className={styles.tone3}>Tangente: </span>
          <Formula math={`\\tg x \\approx ${texDec(tanX)}`} />
        </p>
        <p className={shared.formula}>
          <span className={styles.tone3}>Cerco: </span>
          <Formula math={`\\cos x \\approx ${texDec(cosX)}`} />
          {'  '}
          <Formula math="<" />
          {'  '}
          <span className={styles.tone2}>Razão: </span>
          <Formula math={`\\dfrac{\\sen x}{x} \\approx ${texDec(sincX)}`} />
          {'  '}
          <Formula math="<" />
          {'  '}
          <span className={styles.tone1}>Teto: </span>
          <Formula math="1" />
        </p>
      </div>

      <div className={shared.buttons}>
        {[
          {label: 'x = 0,85', v: 0.85},
          {label: 'x = 0,55', v: 0.55},
          {label: 'x = 0,25', v: 0.25},
          {label: 'x = 0,05', v: 0.05},
        ].map((p) => (
          <button
            key={p.label}
            type="button"
            disabled={playing}
            aria-pressed={!playing && Math.abs(xSel - p.v) < 0.005}
            onClick={() => {
              setAnimTarget(null);
              setXSel(p.v);
            }}
          >
            {p.label}
          </button>
        ))}
        <button type="button" onClick={shrinkToSmall} disabled={playing}>
          Apertar até x = 0,10
        </button>
        <button type="button" onClick={replayCurrent} disabled={playing}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
