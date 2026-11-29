import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula, {mathNumber} from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';

const X_OPT = (25 - 5 * Math.sqrt(7)) / 3;
const volume = (x) => 4 * x * x * x - 100 * x * x + 600 * x;
const dVolume = (x) => 12 * x * x - 200 * x + 600;
const V_OPT = volume(X_OPT);

export default function BoxCutoutOptimizer({solved = false, caption}) {
  const [manualX, setManualX] = useState(null);
  const {ref, t, play, stop} = useAnimation({duration: 3.2});

  let x = X_OPT;
  if (manualX !== null) x = manualX;
  else if (t < 1.8) x = 0.6 + 8.2 * ease(t / 1.8);
  else if (t < 3.2) x = 8.8 + (X_OPT - 8.8) * ease((t - 1.8) / 1.4);

  const v = volume(x);
  const dv = dVolume(x);
  const isOpt = Math.abs(x - X_OPT) < 0.015;
  const baseW = Math.max(0, 30 - 2 * x);
  const baseH = Math.max(0, 20 - 2 * x);

  // Chapa de 30 cm por 20 cm na escala 5,6 px/cm.
  const S = 5.6;
  const x0 = 52;
  const y0 = 34;
  const W = 30 * S;
  const H = 20 * S;
  const c = x * S;
  const corners = [[x0, y0], [x0 + W - c, y0], [x0, y0 + H - c], [x0 + W - c, y0 + H - c]];
  const crossPts = [
    [x0 + c, y0], [x0 + W - c, y0], [x0 + W - c, y0 + c], [x0 + W, y0 + c],
    [x0 + W, y0 + H - c], [x0 + W - c, y0 + H - c], [x0 + W - c, y0 + H], [x0 + c, y0 + H],
    [x0 + c, y0 + H - c], [x0, y0 + H - c], [x0, y0 + c], [x0 + c, y0 + c],
  ];
  const crossPath = crossPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ') + ' Z';

  const span = Math.min(1.2, 180 / (Math.abs(dv) + 1));
  const tx1 = Math.max(0, x - span);
  const tx2 = Math.min(10.3, x + span);

  const points = solved
    ? [
        {at: [0, 0], tone: 3, r: 4.5, label: '0', dx: -12, dy: -12},
        {at: [10, 0], tone: 3, r: 4.5, label: '0', dx: 12, dy: -12},
        {at: [X_OPT, V_OPT], tone: 3, r: 5.5, label: '\\text{máx. } 1\\,056{,}31', dx: 18, dy: -16},
        ...(!isOpt ? [{at: [x, v], tone: 2, r: 5}] : []),
      ]
    : [
        {at: [X_OPT, V_OPT], tone: 3, open: !isOpt, r: 5},
        {at: [x, v], tone: isOpt ? 3 : 2, r: 5.5, label: isOpt ? '\\text{pico } \\approx 1\\,056{,}31' : undefined, dx: 18, dy: -16},
      ];

  const pick = (val) => {
    stop();
    setManualX(val);
  };

  return (
    <div className={shared.wrapper} data-explorer="box-cutout-optimizer">
      <div ref={ref} className={shared.plots}>
        <figure>
          <svg
            viewBox="0 0 260 196"
            style={{width: '100%', maxWidth: '280px', display: 'block', margin: '0 auto'}}
            role="img"
            aria-label="Chapa retangular de 30 cm por 20 cm com quatro cantos quadrados recortados."
          >
            <rect x={x0} y={y0} width={W} height={H} fill="none" stroke="var(--mv-guide)" strokeWidth="1.5" strokeDasharray="4 3" />
            {x > 0.02 && x < 9.98 && (
              <path d={crossPath} fill="var(--mv-tone-1)" fillOpacity="0.14" stroke="var(--mv-tone-1)" strokeWidth="2" />
            )}
            {baseH > 0.05 && (
              <rect
                x={x0 + c}
                y={y0 + c}
                width={W - 2 * c}
                height={H - 2 * c}
                fill="var(--mv-tone-1)"
                fillOpacity="0.2"
                stroke="var(--mv-tone-1)"
                strokeWidth="1.5"
                strokeDasharray="5 3"
              />
            )}
            {c > 0.8 &&
              corners.map(([cx, cy], idx) => (
                <rect
                  key={idx}
                  x={cx}
                  y={cy}
                  width={c}
                  height={c}
                  fill="var(--mv-tone-2)"
                  fillOpacity="0.22"
                  stroke="var(--mv-tone-2)"
                  strokeWidth="1.4"
                  strokeDasharray="3 3"
                />
              ))}
            <SvgMath x={x0 + W / 2} y={16} math={`\\text{fundo } ${mathNumber(baseW, 1)} \\times ${mathNumber(baseH, 1)}`} fontSize={12.5} tone={1} halo />
            <SvgMath x={24} y={y0 + H / 2} math="20" fontSize={13} halo />
            <SvgMath x={x0 + W / 2} y={y0 + H + 18} math="30\text{ cm}" fontSize={13} halo />
            <SvgMath x={x0 + W / 2} y={y0 + H + 38} math={`\\text{corte } x = ${mathNumber(x, 2)}\\text{ cm}`} fontSize={12.5} tone={isOpt ? 3 : 2} halo />
          </svg>
        </figure>

        <CartesianPlane
          xMin={0}
          xMax={10.5}
          yMin={0}
          yMax={1200}
          xUnit={24}
          yUnit={0.155}
          xStep={2}
          yStep={300}
          padding={48}
          axisLabels={['x', 'V']}
          functions={[{f: volume, domain: [0, 10], tone: 1}]}
          segments={[
            {from: [x, 0], to: [x, v], dashed: true, tone: isOpt ? 3 : 2},
            {from: [tx1, v + dv * (tx1 - x)], to: [tx2, v + dv * (tx2 - x)], tone: isOpt ? 3 : 2},
          ]}
          points={points}
        />
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>Tamanho do corte nos cantos: <Formula math={`x = ${mathNumber(x, 3)}\\text{ cm}`} /></span>
          <input type="range" min="0" max="10" step="0.05" value={x} onChange={(e) => pick(Number(e.target.value))} />
        </label>
      </div>

      <div className={shared.readout}>
        <div className={shared.formula}>
          <Formula
            math={
              isOpt
                ? `x = \\frac{25 - 5\\sqrt{7}}{3} \\approx 3{,}924\\text{ cm}, \\quad V(x) \\approx 1\\,056{,}31\\text{ cm}^3, \\quad V'(x) = 0`
                : `V(${mathNumber(x, 2)}) = ${mathNumber(x, 2)} \\times ${mathNumber(baseW, 2)} \\times ${mathNumber(baseH, 2)} \\approx ${mathNumber(v, 2)}\\text{ cm}^3, \\quad V'(${mathNumber(x, 2)}) \\approx ${mathNumber(dv, 1)}`
            }
          />
        </div>
      </div>

      <div className={shared.buttons}>
        <button type="button" onClick={() => pick(X_OPT)}>Corte ótimo (3,924 cm)</button>
        <button type="button" onClick={() => pick(5)}>Corte de 5 cm (1000 cm³)</button>
        <button type="button" onClick={() => pick(x < 5 ? 10 : 0)}>Testar pontas (0 e 10 cm)</button>
        <button type="button" onClick={() => { setManualX(null); play(); }}>Ver de novo</button>
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
