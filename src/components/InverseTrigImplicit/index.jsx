import React, {useMemo, useState} from 'react';
import shared from '../mathviz/explorer.module.css';
import Formula, {mathNumber} from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import useAnimation, {stage} from '../mathviz/useAnimation';

const POWER_PRESETS = [
  {
    id: '2_3',
    label: 'p/q = 2/3 (em x = 8)',
    p: 2,
    q: 3,
    xDefault: 8,
    xMax: 10,
    yMax: 5.2,
    exactAtDefault: {x: '8', y: '4', deriv: '\\frac{1}{3} \\approx 0{,}333'},
  },
  {
    id: '3_2',
    label: 'p/q = 3/2 (em x = 4)',
    p: 3,
    q: 2,
    xDefault: 4,
    xMax: 6,
    yMax: 14,
    exactAtDefault: {x: '4', y: '8', deriv: '3'},
  },
  {
    id: '1_2',
    label: 'p/q = 1/2 (em x = 4)',
    p: 1,
    q: 2,
    xDefault: 4,
    xMax: 9,
    yMax: 3.6,
    exactAtDefault: {x: '4', y: '2', deriv: '\\frac{1}{4} = 0{,}25'},
  },
  {
    id: '5_3',
    label: 'p/q = 5/3 (em x = 8)',
    p: 5,
    q: 3,
    xDefault: 8,
    xMax: 9.5,
    yMax: 42,
    exactAtDefault: {x: '8', y: '32', deriv: '\\frac{20}{3} \\approx 6{,}667'},
  },
];

function TrigPanels() {
  const [xa, setXa] = useState(0.6);
  const [xt, setXt] = useState(1.0);
  const {ref, t, total, play} = useAnimation({duration: 3.0});

  const isFinal = t >= total - 1e-4;
  const drawProg = isFinal ? 1 : stage(t, 0, 1.6);
  const detailProg = isFinal ? 1 : stage(t, 1.4, 3.0);

  // --- Painel 1: y = arcsen(x) ---
  const ya = Math.asin(xa);
  const cosYa = Math.sqrt(1 - xa * xa);
  const slopeA = 1 / cosYa;

  const aCx = 125;
  const aCy = 115;
  const aSx = 84;
  const aSy = 54;
  const apx = (x) => aCx + x * aSx;
  const apy = (y) => aCy - y * aSy;

  const arcsinPath = useMemo(() => {
    const N = 120;
    const pts = [];
    for (let i = 0; i <= N; i += 1) {
      const x = -0.995 + (1.99 * i) / N;
      pts.push([x, Math.asin(x)]);
    }
    return pts;
  }, []);

  const aVis = Math.max(2, Math.round(arcsinPath.length * drawProg));
  const aCurveD = arcsinPath
    .slice(0, aVis)
    .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${apx(x).toFixed(2)} ${apy(y).toFixed(2)}`)
    .join(' ');

  const aTanDx = Math.min(0.45, 0.9 / Math.hypot(1, slopeA));

  // Triangulo retangulo de sen(y) = x (hipotenusa 1, cateto oposto |xa|, cateto adjacente sqrt(1 - xa^2))
  const triBx = 52;
  const triBy = 296;
  const triScale = 108;
  const adjW = Math.max(18, cosYa * triScale);
  const oppH = Math.max(12, Math.abs(xa) * triScale);

  // --- Painel 2: y = arctg(x) ---
  const yt = Math.atan(xt);
  const slopeT = 1 / (1 + xt * xt);
  const secYt = Math.sqrt(1 + xt * xt);

  const tCx = 125;
  const tCy = 115;
  const tSx = 28;
  const tSy = 54;
  const tpx = (x) => tCx + x * tSx;
  const tpy = (y) => tCy - y * tSy;

  const arctanPath = useMemo(() => {
    const N = 120;
    const pts = [];
    for (let i = 0; i <= N; i += 1) {
      const x = -3.4 + (6.8 * i) / N;
      pts.push([x, Math.atan(x)]);
    }
    return pts;
  }, []);

  const tVis = Math.max(2, Math.round(arctanPath.length * drawProg));
  const tCurveD = arctanPath
    .slice(0, tVis)
    .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${tpx(x).toFixed(2)} ${tpy(y).toFixed(2)}`)
    .join(' ');

  const tTanDx = 1.25;

  // Triangulo retangulo de tg(y) = x (cateto adjacente 1, cateto oposto |xt|, hipotenusa sqrt(1 + xt^2))
  const tTriScale = Math.min(72, 95 / Math.max(1, Math.abs(xt)));
  const tAdjW = tTriScale;
  const tOppH = Math.max(10, Math.abs(xt) * tTriScale);

  return (
    <>
      <figure ref={ref} style={{margin: 0}}>
        <div className={shared.parameterGrid}>
          {/* Coluna 1: arcsen(x) */}
          <div>
            <svg
              viewBox="0 0 250 325"
              width="100%"
              style={{display: 'block', margin: '0 auto'}}
              role="img"
              aria-label="Gráfico de arco seno de x e triângulo retângulo de hipotenusa 1"
            >
              {/* Eixos do grafico de arcsen */}
              <line x1={22} y1={apy(0)} x2={228} y2={apy(0)} stroke="var(--ifm-color-emphasis-600)" strokeWidth="1.2" />
              <line x1={apx(0)} y1={206} x2={apx(0)} y2={20} stroke="var(--ifm-color-emphasis-600)" strokeWidth="1.2" />
              {/* Guias verticais em x = -1 e x = 1 */}
              <line x1={apx(-1)} y1={22} x2={apx(-1)} y2={204} stroke="var(--ifm-color-emphasis-300)" strokeDasharray="4 3" />
              <line x1={apx(1)} y1={22} x2={apx(1)} y2={204} stroke="var(--ifm-color-emphasis-300)" strokeDasharray="4 3" />
              <SvgMath x={apx(-1)} y={apy(0) + 16} math="-1" fontSize={11} halo />
              <SvgMath x={apx(1)} y={apy(0) + 16} math="1" fontSize={11} halo />
              <SvgMath x={apx(0) - 8} y={apy(Math.PI / 2)} math="\tfrac{\pi}{2}" fontSize={11} anchor="end" halo />
              <SvgMath x={apx(0) + 8} y={apy(-Math.PI / 2)} math="-\tfrac{\pi}{2}" fontSize={11} anchor="start" halo />

              <path d={aCurveD} fill="none" stroke="var(--mv-tone-1)" strokeWidth="2.4" />

              {detailProg > 0.05 && (
                <>
                  <line
                    x1={apx(xa - aTanDx)}
                    y1={apy(ya - slopeA * aTanDx)}
                    x2={apx(xa + aTanDx)}
                    y2={apy(ya + slopeA * aTanDx)}
                    stroke="var(--mv-tone-3)"
                    strokeWidth="2.3"
                    opacity={detailProg}
                  />
                  <circle cx={apx(xa)} cy={apy(ya)} r="4.8" fill="var(--mv-tone-3)" stroke="var(--mv-paper)" strokeWidth="1.4" opacity={detailProg} />
                </>
              )}
              <SvgMath x={12} y={14} math="y = \arcsen x" fontSize={12.5} tone={1} anchor="start" halo />

              {/* Separador e Triangulo retangulo sen(y) = x */}
              <line x1={18} y1={216} x2={232} y2={216} stroke="var(--ifm-color-emphasis-200)" />
              <polygon
                points={`${triBx},${triBy} ${triBx + adjW},${triBy} ${triBx + adjW},${triBy - oppH}`}
                fill="none"
                stroke="var(--mv-tone-2)"
                strokeWidth="2"
              />
              {/* Angulo reto no canto inferior direito */}
              <polyline
                points={`${triBx + adjW - 8},${triBy} ${triBx + adjW - 8},${triBy - 8} ${triBx + adjW},${triBy - 8}`}
                fill="none"
                stroke="var(--mv-tone-2)"
                strokeWidth="1.3"
              />
              <SvgMath x={triBx + adjW / 2} y={triBy + 15} math="\cos y = \sqrt{1 - x^2}" fontSize={12} tone={2} halo />
              <SvgMath x={triBx + adjW + 8} y={triBy - oppH / 2} math="\lvert x \rvert" fontSize={12} anchor="start" tone={3} halo />
              <SvgMath x={triBx + adjW / 2 - 12} y={triBy - oppH / 2 - 10} math="1" fontSize={12} tone={1} halo />
            </svg>

            <div className={shared.control}>
              <label htmlFor="arcsin-x-slider">
                Ponto em <Formula math="\arcsen x" /> (<Formula math={`x = ${mathNumber(xa, 2)}`} />)
              </label>
              <input
                id="arcsin-x-slider"
                type="range"
                min="-0.95"
                max="0.95"
                step="0.05"
                value={xa}
                onChange={(e) => setXa(Number(e.target.value))}
              />
            </div>
            <div className={shared.buttons}>
              {[0, 0.6, 0.8, 0.95].map((val) => (
                <button key={val} type="button" onClick={() => setXa(val)}>
                  x = {String(val).replace('.', ',')}
                </button>
              ))}
            </div>
            <p className={shared.formula} style={{marginTop: '0.5rem'}}>
              <Formula math={`(\\arcsen x)' = \\frac{1}{\\sqrt{1 - x^2}} = \\frac{1}{${mathNumber(cosYa, 3)}} = ${mathNumber(slopeA, 3)}`} />
            </p>
          </div>

          {/* Coluna 2: arctg(x) */}
          <div>
            <svg
              viewBox="0 0 250 325"
              width="100%"
              style={{display: 'block', margin: '0 auto'}}
              role="img"
              aria-label="Gráfico de arco tangente de x e triângulo retângulo de base 1"
            >
              {/* Assintotas horizontais +/- pi/2 */}
              <line x1={20} y1={tpy(Math.PI / 2)} x2={230} y2={tpy(Math.PI / 2)} stroke="var(--ifm-color-emphasis-300)" strokeDasharray="4 3" />
              <line x1={20} y1={tpy(-Math.PI / 2)} x2={230} y2={tpy(-Math.PI / 2)} stroke="var(--ifm-color-emphasis-300)" strokeDasharray="4 3" />
              {/* Eixos */}
              <line x1={20} y1={tpy(0)} x2={230} y2={tpy(0)} stroke="var(--ifm-color-emphasis-600)" strokeWidth="1.2" />
              <line x1={tpx(0)} y1={206} x2={tpx(0)} y2={20} stroke="var(--ifm-color-emphasis-600)" strokeWidth="1.2" />
              <SvgMath x={226} y={tpy(Math.PI / 2) - 10} math="\tfrac{\pi}{2}" fontSize={11} anchor="end" halo />
              <SvgMath x={28} y={tpy(-Math.PI / 2) + 12} math="-\tfrac{\pi}{2}" fontSize={11} anchor="start" halo />

              <path d={tCurveD} fill="none" stroke="var(--mv-tone-1)" strokeWidth="2.4" />

              {detailProg > 0.05 && (
                <>
                  <line
                    x1={tpx(xt - tTanDx)}
                    y1={tpy(yt - slopeT * tTanDx)}
                    x2={tpx(xt + tTanDx)}
                    y2={tpy(yt + slopeT * tTanDx)}
                    stroke="var(--mv-tone-3)"
                    strokeWidth="2.3"
                    opacity={detailProg}
                  />
                  <circle cx={tpx(xt)} cy={tpy(yt)} r="4.8" fill="var(--mv-tone-3)" stroke="var(--mv-paper)" strokeWidth="1.4" opacity={detailProg} />
                </>
              )}
              <SvgMath x={28} y={48} math="y = \arctg x" fontSize={13} tone={1} anchor="start" halo />

              {/* Separador e Triangulo retangulo tg(y) = x */}
              <line x1={18} y1={216} x2={232} y2={216} stroke="var(--ifm-color-emphasis-200)" />
              <polygon
                points={`${64},${triBy} ${64 + tAdjW},${triBy} ${64 + tAdjW},${triBy - tOppH}`}
                fill="none"
                stroke="var(--mv-tone-2)"
                strokeWidth="2"
              />
              <polyline
                points={`${64 + tAdjW - 8},${triBy} ${64 + tAdjW - 8},${triBy - 8} ${64 + tAdjW},${triBy - 8}`}
                fill="none"
                stroke="var(--mv-tone-2)"
                strokeWidth="1.3"
              />
              <SvgMath x={64 + tAdjW / 2} y={triBy + 15} math="1" fontSize={12} tone={2} halo />
              <SvgMath x={64 + tAdjW + 8} y={triBy - tOppH / 2} math="\lvert x \rvert" fontSize={12} anchor="start" tone={3} halo />
              {/* Ancorado pela direita, acima e à esquerda do meio da hipotenusa, para não cobrir o lado */}
              <SvgMath x={64 + tAdjW / 2 - 6} y={triBy - tOppH / 2 - 9} math="\sqrt{1 + x^2}" fontSize={12} tone={1} anchor="end" halo />
            </svg>

            <div className={shared.control}>
              <label htmlFor="arctan-x-slider">
                Ponto em <Formula math="\arctg x" /> (<Formula math={`x = ${mathNumber(xt, 1)}`} />)
              </label>
              <input
                id="arctan-x-slider"
                type="range"
                min="-3"
                max="3"
                step="0.5"
                value={xt}
                onChange={(e) => setXt(Number(e.target.value))}
              />
            </div>
            <div className={shared.buttons}>
              {[0, 1, 2, 3].map((val) => (
                <button key={val} type="button" onClick={() => setXt(val)}>
                  x = {val}
                </button>
              ))}
            </div>
            <p className={shared.formula} style={{marginTop: '0.5rem'}}>
              <Formula math={`(\\arctg x)' = \\frac{1}{1 + x^2} = \\frac{1}{${mathNumber(secYt * secYt, 2)}} = ${mathNumber(slopeT, 3)}`} />
            </p>
          </div>
        </div>
      </figure>

      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </>
  );
}

function PowerPanel() {
  const [presetIdx, setPresetIdx] = useState(0);
  const preset = POWER_PRESETS[presetIdx];
  const [xVal, setXVal] = useState(preset.xDefault);
  const {ref, t, total, play} = useAnimation({duration: 2.8});

  const isFinal = t >= total - 1e-4;
  const drawProg = isFinal ? 1 : stage(t, 0, 1.5);
  const tanProg = isFinal ? 1 : stage(t, 1.3, 2.8);

  const {p, q, xMax, yMax} = preset;
  const r = p / q;
  const yVal = Math.pow(xVal, r);
  const slope = r * Math.pow(xVal, r - 1);

  const left = 52;
  const bottom = 225;
  const plotW = 385;
  const plotH = 195;
  const px = (x) => left + (x / xMax) * plotW;
  const py = (y) => bottom - (y / yMax) * plotH;

  const curvePts = useMemo(() => {
    const N = 120;
    const pts = [];
    for (let i = 0; i <= N; i += 1) {
      const x = (xMax * i) / N;
      pts.push([x, Math.pow(x, r)]);
    }
    return pts;
  }, [xMax, r]);

  const vis = Math.max(2, Math.round(curvePts.length * drawProg));
  const pathD = curvePts
    .slice(0, vis)
    .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${px(x).toFixed(2)} ${py(y).toFixed(2)}`)
    .join(' ');

  const dx = xMax * 0.28;
  const x1 = Math.max(0, xVal - dx);
  const y1 = yVal + slope * (x1 - xVal);
  const x2 = Math.min(xMax, xVal + dx);
  const y2 = yVal + slope * (x2 - xVal);

  const isAtDefault = Math.abs(xVal - preset.xDefault) < 0.04;
  const diffNum = p - q;
  const expMinusOne = diffNum === 1
    ? `\\frac{1}{${q}}`
    : diffNum === -1
      ? `-\\frac{1}{${q}}`
      : `\\frac{${diffNum}}{${q}}`;

  return (
    <>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox="0 0 465 260"
          width="100%"
          style={{maxWidth: '520px', display: 'block', margin: '0 auto'}}
          role="img"
          aria-label="Curva de potência fracionária com reta tangente"
        >
          <defs>
            <clipPath id="power-frac-clip">
              <rect x={left - 4} y={20} width={plotW + 20} height={plotH + 14} />
            </clipPath>
          </defs>

          <line x1={left} y1={bottom} x2={left + plotW + 10} y2={bottom} stroke="var(--ifm-color-emphasis-600)" strokeWidth="1.4" />
          <line x1={left} y1={bottom} x2={left} y2={22} stroke="var(--ifm-color-emphasis-600)" strokeWidth="1.4" />
          <SvgMath x={left + plotW + 6} y={bottom + 18} math="x" fontSize={14} anchor="end" halo />
          <SvgMath x={left + 12} y={30} math="y" fontSize={14} anchor="start" halo />

          <path d={pathD} fill="none" stroke="var(--mv-tone-1)" strokeWidth="2.5" />

          <g clipPath="url(#power-frac-clip)">
            {tanProg > 0.05 && (
              <line
                x1={px(x1)}
                y1={py(y1)}
                x2={px(x2)}
                y2={py(y2)}
                stroke="var(--mv-tone-3)"
                strokeWidth="2.4"
                opacity={tanProg}
              />
            )}
          </g>

          {tanProg > 0.05 && (
            <>
              <line
                x1={px(xVal)}
                y1={bottom}
                x2={px(xVal)}
                y2={py(yVal)}
                stroke="var(--mv-tone-2)"
                strokeDasharray="4 3"
                opacity={tanProg}
              />
              <circle cx={px(xVal)} cy={py(yVal)} r="5.2" fill="var(--mv-tone-3)" stroke="var(--mv-paper)" strokeWidth="1.5" opacity={tanProg} />
              <SvgMath
                // Acima e à esquerda do ponto: a curva cresce, e a tangente e a
                // curva sobem para a direita, por onde o rótulo centrado as cobria.
                // Perto do eixo y não cabe à esquerda: vai para baixo e à direita do
                // ponto, abaixo da altura dele, onde a curva crescente não passa.
                x={px(xVal) - 26 < left + 44 ? px(xVal) + 50 : Math.min(left + plotW - 36, px(xVal) - 26)}
                y={px(xVal) - 26 < left + 44 ? Math.min(bottom - 11, py(yVal) + 14) : Math.max(34, py(yVal) - 18)}
                math={isAtDefault ? `(${preset.exactAtDefault.x},\\ ${preset.exactAtDefault.y})` : `(${mathNumber(xVal, 1)};\\ ${mathNumber(yVal, 2)})`}
                fontSize={13}
                tone={3}
                halo
              />
            </>
          )}
        </svg>
      </figure>

      <div className={shared.controls}>
        <div className={shared.buttons}>
          {POWER_PRESETS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setPresetIdx(idx);
                setXVal(item.xDefault);
              }}
            >
              {item.label}
            </button>
          ))}
          <button type="button" onClick={() => play()}>
            Ver de novo
          </button>
        </div>

        <div className={shared.control}>
          <label htmlFor="power-frac-x">
            Escolher <Formula math={`x = ${mathNumber(xVal, 1)}`} /> (para <Formula math="x > 0" />)
          </label>
          <input
            id="power-frac-x"
            type="range"
            min="0.5"
            max={xMax - 0.5}
            step="0.5"
            value={xVal}
            onChange={(e) => setXVal(Number(e.target.value))}
          />
        </div>
      </div>

      <div className={shared.readout}>
        <p className={shared.formula}>
          <strong>1. Sem fração no expoente:</strong>{' '}
          <Formula math={`y = x^{${p}/${q}} \\implies y^{${q}} = x^{${p}}`} />
        </p>
        <p className={shared.formula}>
          <strong>2. Derivando potências inteiras (com cadeia em <Formula math="y" />):</strong>{' '}
          <Formula math={`${q}\\,y^{${q - 1}}\\,y' = ${p}\\,x^{${p - 1}} \\implies y' = \\frac{${p}}{${q}}\\,\\frac{x^{${p - 1}}}{y^{${q - 1}}} = \\frac{${p}}{${q}}\\,x^{${expMinusOne}}`} />
        </p>
        <p className={shared.formula}>
          <strong>3. Em <Formula math={`x = ${isAtDefault ? preset.exactAtDefault.x : mathNumber(xVal, 1)}`} />:</strong>{' '}
          <Formula math={`y' = ${isAtDefault ? preset.exactAtDefault.deriv : mathNumber(slope, 3)}`} />
        </p>
      </div>
    </>
  );
}

export default function InverseTrigImplicit({mode = 'trig', caption}) {
  return (
    <div className={shared.wrapper} data-explorer={`inverse-trig-implicit-${mode}`}>
      {mode === 'power' ? <PowerPanel /> : <TrigPanels />}
      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
