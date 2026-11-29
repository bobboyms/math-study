import React, {useMemo, useState} from 'react';
import shared from '../mathviz/explorer.module.css';
import Formula, {mathNumber} from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import useAnimation, {stage} from '../mathviz/useAnimation';

// Parametrizacao exata de x^2 + xy + y^2 = 7:
// u = (x + y)/sqrt(2), v = (-x + y)/sqrt(2) => (3/2)u^2 + (1/2)v^2 = 7
const A_SEMI = Math.sqrt(14 / 3);
const B_SEMI = Math.sqrt(14);
const DURATION = 3.0;

function pointFromParam(s) {
  const u = A_SEMI * Math.cos(s);
  const v = B_SEMI * Math.sin(s);
  return [(u - v) / Math.SQRT2, (u + v) / Math.SQRT2];
}

// Notação da casa: ponto e vírgula entre as coordenadas só quando alguma tem vírgula decimal.
function coordPair(a, b) {
  const sep = a.includes('{,}') || b.includes('{,}') ? ';' : ',';
  return `(${a}${sep}\\ ${b})`;
}

function paramForPoint(x, y) {
  const u = (x + y) / Math.SQRT2;
  const v = (-x + y) / Math.SQRT2;
  const s = Math.atan2(v / B_SEMI, u / A_SEMI);
  return s < 0 ? s + 2 * Math.PI : s;
}

const PRESETS = [
  {
    id: 'p1_2',
    label: '(1, 2): inclinação -4/5',
    s: paramForPoint(1, 2),
    exact: {x: '1', y: '2', num: '-4', den: '5', frac: '-\\frac{4}{5}', dec: '-0{,}8'},
  },
  {
    id: 'p1_m3',
    label: '(1, -3): mesmo x = 1',
    s: paramForPoint(1, -3),
    exact: {x: '1', y: '-3', num: '1', den: '-5', frac: '-\\frac{1}{5}', dec: '-0{,}2'},
  },
  {
    id: 'pm2_3',
    label: '(-2, 3): inclinação 1/4',
    s: paramForPoint(-2, 3),
    exact: {x: '-2', y: '3', num: '1', den: '4', frac: '\\frac{1}{4}', dec: '0{,}25'},
  },
  {
    id: 'p2_1',
    label: '(2, 1): inclinação -5/4',
    s: paramForPoint(2, 1),
    exact: {x: '2', y: '1', num: '-5', den: '4', frac: '-\\frac{5}{4}', dec: '-1{,}25'},
  },
  {
    id: 'horiz',
    label: 'Topo: horizontal (y\' = 0)',
    s: paramForPoint(-Math.sqrt(7 / 3), 2 * Math.sqrt(7 / 3)),
    exact: null,
  },
  {
    id: 'vert',
    label: 'Borda: vertical (x + 2y = 0)',
    s: paramForPoint(2 * Math.sqrt(7 / 3), -Math.sqrt(7 / 3)),
    exact: null,
  },
];

export default function ImplicitCurveExplorer({caption}) {
  const [sParam, setSParam] = useState(() => PRESETS[0].s);
  const [activeId, setActiveId] = useState('p1_2');
  const {ref, t, total, play} = useAnimation({duration: DURATION});

  const cx = 230;
  const cy = 185;
  const S = 44; // 44 px por unidade
  const px = (x) => cx + x * S;
  const py = (y) => cy - y * S;

  const isFinal = t >= total - 1e-4;
  const curveProg = isFinal ? 1 : stage(t, 0, 1.1);
  const pointProg = isFinal ? 1 : stage(t, 1.0, 1.9);
  const tanProg = isFinal ? 1 : stage(t, 1.7, DURATION);

  const curvePoints = useMemo(() => {
    const N = 180;
    const pts = [];
    for (let i = 0; i <= N; i += 1) {
      pts.push(pointFromParam((2 * Math.PI * i) / N));
    }
    return pts;
  }, []);

  const visibleCount = Math.max(2, Math.round(curvePoints.length * curveProg));
  const polyPath = curvePoints
    .slice(0, visibleCount)
    .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${px(x).toFixed(2)} ${py(y).toFixed(2)}`)
    .join(' ');

  const [xp, yp] = pointFromParam(sParam);
  const activePreset = PRESETS.find((p) => p.id === activeId) || null;

  const denom = xp + 2 * yp;
  const numer = -(2 * xp + yp);
  const isVertical = Math.abs(denom) < 0.05;
  const isHorizontal = !isVertical && Math.abs(numer) < 0.05;
  const slope = isVertical ? null : numer / denom;

  // Segundo ponto com o mesmo x na curva: y^2 + x*y + (x^2 - 7) = 0 => soma das raizes = -x
  const disc = 28 - 3 * xp * xp;
  const yOther = disc > 0.08 ? -xp - yp : null;
  const showOther = yOther !== null && Math.abs(yOther - yp) > 0.25;

  // Segmento da reta tangente
  let t1x;
  let t1y;
  let t2x;
  let t2y;
  if (isVertical) {
    t1x = xp;
    t1y = -4.2;
    t2x = xp;
    t2y = 4.2;
  } else {
    const norm = Math.hypot(1, slope);
    const dx = (4.8 / norm);
    t1x = xp - dx;
    t1y = yp - slope * dx;
    t2x = xp + dx;
    t2y = yp + slope * dx;
  }

  // Direcao normal externa para afastar o rotulo do ponto da curva e da tangente
  const gradX = 2 * xp + yp;
  const gradY = xp + 2 * yp;
  const gradLen = Math.hypot(gradX, gradY) || 1;
  // O rótulo (cerca de 100 x 20 px) vai pela normal até sair da faixa da tangente:
  // quanto mais inclinada a tangente, mais longe, porque o rótulo é largo.
  const nX = gradX / gradLen;
  const nY = gradY / gradLen;
  const dPx = Math.max(32, 52 * Math.abs(nX) + 10 * Math.abs(nY) + 8);
  const outX = px(xp) + nX * dPx;
  // Nas bordas esquerda e direita (tangente quase vertical) não cabe do lado de
  // fora: preso à margem, ele cobria a reta tangente. Ali ele vai para dentro.
  const inward = outX + 50 > 456 || outX - 50 < 4;
  const labelX = inward ? px(xp) - nX * (dPx + 8) : outX;
  const labelY = inward ? py(yp) + nY * (dPx + 8) : py(yp) - nY * dPx;

  const pointMath = activePreset?.exact
    ? `(${activePreset.exact.x},\\ ${activePreset.exact.y})`
    : coordPair(mathNumber(xp, 2), mathNumber(yp, 2));

  const slopeMath = isVertical
    ? '\\text{não existe (divisão por zero)}'
    : activePreset?.exact
      ? `${activePreset.exact.frac} = ${activePreset.exact.dec}`
      : isHorizontal
        ? '0'
        : mathNumber(slope, 3);

  const sliderDeg = Math.round((sParam * 180) / Math.PI);

  return (
    <div className={shared.wrapper} data-explorer="implicit-curve-explorer">
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox="0 0 460 370"
          width="100%"
          style={{maxWidth: '500px', display: 'block', margin: '0 auto'}}
          role="img"
          aria-label="Elipse inclinada x ao quadrado mais x vezes y mais y ao quadrado igual a 7 com reta tangente"
        >
          <defs>
            <clipPath id="implicit-ellipse-clip">
              <rect x="14" y="12" width="432" height="346" />
            </clipPath>
          </defs>

          {/* Grade */}
          {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((gx) => (
            <line
              key={`gx-${gx}`}
              x1={px(gx)}
              y1={14}
              x2={px(gx)}
              y2={356}
              stroke="var(--ifm-color-emphasis-200)"
              strokeWidth="1"
            />
          ))}
          {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((gy) => (
            <line
              key={`gy-${gy}`}
              x1={16}
              y1={py(gy)}
              x2={444}
              y2={py(gy)}
              stroke="var(--ifm-color-emphasis-200)"
              strokeWidth="1"
            />
          ))}

          {/* Eixos */}
          <line x1={16} y1={py(0)} x2={444} y2={py(0)} stroke="var(--ifm-color-emphasis-600)" strokeWidth="1.4" />
          <line x1={px(0)} y1={356} x2={px(0)} y2={14} stroke="var(--ifm-color-emphasis-600)" strokeWidth="1.4" />
          <SvgMath x={436} y={py(0) + 18} math="x" fontSize={14} anchor="end" halo />
          {/* No alto da moldura: mais abaixo, as tangentes perto do topo da elipse o riscavam */}
          <SvgMath x={px(0) + 14} y={11} math="y" fontSize={14} anchor="start" halo />

          {/* Reta vertical x = xp mostrando os dois ramos */}
          {showOther && pointProg > 0.2 && (
            <line
              x1={px(xp)}
              y1={18}
              x2={px(xp)}
              y2={352}
              stroke="var(--ifm-color-emphasis-400)"
              strokeWidth="1.2"
              strokeDasharray="4 4"
              opacity={pointProg}
            />
          )}

          {/* Curva implicita x^2 + xy + y^2 = 7 */}
          <path
            d={polyPath}
            fill="none"
            stroke="var(--mv-tone-1)"
            strokeWidth="2.5"
          />

          <g clipPath="url(#implicit-ellipse-clip)">
            {/* Reta tangente */}
            {tanProg > 0.05 && (
              <line
                x1={px(xp + (t1x - xp) * tanProg)}
                y1={py(yp + (t1y - yp) * tanProg)}
                x2={px(xp + (t2x - xp) * tanProg)}
                y2={py(yp + (t2y - yp) * tanProg)}
                stroke="var(--mv-tone-3)"
                strokeWidth="2.5"
              />
            )}
          </g>

          {/* Segundo ponto de mesmo x */}
          {showOther && pointProg > 0.2 && (
            <circle
              cx={px(xp)}
              cy={py(yOther)}
              r="5"
              fill="var(--mv-paper)"
              stroke="var(--mv-tone-2)"
              strokeWidth="2"
              opacity={pointProg}
            />
          )}

          {/* Ponto escolhido */}
          {pointProg > 0.05 && (
            <>
              <circle
                cx={px(xp)}
                cy={py(yp)}
                r="5.8"
                fill="var(--mv-tone-3)"
                stroke="var(--mv-paper)"
                strokeWidth="1.6"
                opacity={pointProg}
              />
              <SvgMath
                x={Math.max(48, Math.min(412, labelX))}
                y={Math.max(30, Math.min(346, labelY))}
                math={pointMath}
                fontSize={13}
                tone={3}
                halo
              />
            </>
          )}
        </svg>

        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.controls}>
        <div className={shared.control}>
          <label htmlFor="implicit-curve-slider">
            Percorrer os pontos da curva <Formula math="x^2 + xy + y^2 = 7" />
          </label>
          <input
            id="implicit-curve-slider"
            type="range"
            min="0"
            max="360"
            step="1"
            value={sliderDeg}
            onChange={(e) => {
              setActiveId(null);
              setSParam((Number(e.target.value) * Math.PI) / 180);
            }}
          />
        </div>

        <div className={shared.buttons}>
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setActiveId(preset.id);
                setSParam(preset.s);
              }}
            >
              {preset.label}
            </button>
          ))}
          <button type="button" onClick={() => play()}>
            Ver de novo
          </button>
        </div>
      </div>

      <div className={shared.readout}>
        <p className={shared.formula}>
          <strong>1. Termo a termo em relação a <Formula math="x" />:</strong>{' '}
          <Formula math="\underbrace{2x}_{(x^2)'} + \underbrace{(1 \times y + x \times y')}_{(xy)'\text{ (produto)}} + \underbrace{2y \times y'}_{(y^2)'\text{ (cadeia)}} = 0" />
        </p>
        <p className={shared.formula}>
          <strong>2. Isolando <Formula math="y'" />:</strong>{' '}
          <Formula math="y'(x + 2y) = -(2x + y) \implies y' = -\frac{2x + y}{x + 2y}" />
        </p>
        <p className={shared.formula}>
          <strong>3. No ponto <Formula math={pointMath} />:</strong>{' '}
          <Formula
            math={
              activePreset?.exact
                ? `y' = -\\frac{2(${activePreset.exact.x}) + (${activePreset.exact.y})}{(${activePreset.exact.x}) + 2(${activePreset.exact.y})} = ${slopeMath}`
                : `y' = -\\frac{${mathNumber(2 * xp + yp, 2)}}{${mathNumber(denom, 2)}} = ${slopeMath}`
            }
          />
        </p>
        {showOther && (
          <p className={shared.hint}>
            O ponto vazado <Formula math={coordPair(mathNumber(xp, 2), mathNumber(yOther, 2))} /> tem o mesmo <Formula math="x" /> e inclinação diferente (<Formula math={mathNumber(-(2 * xp + yOther) / (xp + 2 * yOther), 2)} />): por isso a derivada precisa tanto de <Formula math="x" /> quanto de <Formula math="y" />.
          </p>
        )}
      </div>
    </div>
  );
}
