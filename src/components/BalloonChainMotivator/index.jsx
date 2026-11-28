import React, {useState} from 'react';
import GeoFigure from '../GeoFigure';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

const bar = (x0, w, y0, y1, tone) => ({
  points: [[x0, y0], [x0 + w, y0], [x0 + w, y1], [x0, y1]],
  tone,
});

export default function BalloonChainMotivator() {
  const [mode, setMode] = useState('balloon');
  const [t0, setT0] = useState(5);
  const [dt, setDt] = useState(0.5);
  const [d0, setD0] = useState(50);
  const [dd, setDd] = useState(10);

  const {ref, t: animT, playing, play, stop} = useAnimation({duration: 3});
  const prog = stage(animT, 0, 3);
  const isBalloon = mode === 'balloon';

  const tCurr = playing ? 0.5 + (t0 - 0.5) * prog : t0;
  const r = 2 * tCurr;
  const dr = 2 * dt;
  const rNext = r + dr;
  const vol = (4 / 3) * Math.PI * r ** 3;
  const dV = (4 / 3) * Math.PI * rNext ** 3 - vol;
  const rateV = dV / dr;
  const rateTotal = dV / dt;
  const s = 0.65;

  const dCurr = playing ? 10 + (d0 - 10) * prog : d0;
  const liters = 0.08 * dCurr;
  const dL = 0.08 * dd;
  const cost = 6 * liters;
  const dC = 6 * dL;

  const chainSegments = [
    {from: [-10.2, -11.2], to: [-2.0, -11.2], tone: 1, arrow: true},
    {from: [2.0, -11.2], to: [10.2, -11.2], tone: 2, arrow: true},
    {from: [-10.2, -13.6], to: [10.2, -13.6], tone: 3, arrow: true},
  ];

  const figureProps = isBalloon
    ? {
        arcs: [
          {at: [0, 1.5], r: rNext * s, from: 0, to: 360, sector: true, tone: 2},
          {at: [0, 1.5], r: rNext * s, from: 0, to: 360, tone: 2},
          {at: [0, 1.5], r: r * s, from: 0, to: 360, sector: true, tone: 1},
          {at: [0, 1.5], r: r * s, from: 0, to: 360, tone: 1},
        ],
        segments: [
          {from: [0, 1.5], to: [r * s, 1.5], tone: 1},
          {from: [r * s, 1.5], to: [rNext * s, 1.5], tone: 2},
          ...chainSegments,
        ],
        points: [{at: [0, 1.5], tone: 1, r: 3.5}],
        labels: [
          {at: [0, 1.5 + rNext * s + 1.3], math: `r = ${mathNumber(r, 1)}\\text{ cm},\\ \\Delta r = +${mathNumber(dr, 2)}`, tone: 1, fontSize: 12},
          {at: [-11.8, -11.2], math: 't', fontSize: 14},
          {at: [-6.1, -9.7], math: '\\times 2\\text{ cm/s}', tone: 1, fontSize: 12},
          {at: [0, -11.2], math: 'r', fontSize: 14},
          {at: [6.1, -9.7], math: `\\times ${mathNumber(rateV, 1)}`, tone: 2, fontSize: 12},
          {at: [11.8, -11.2], math: 'V', fontSize: 14},
          {at: [0, -14.9], math: `\\text{taxa total: } \\times ${mathNumber(rateTotal, 1)}\\text{ cm}^3\\text{/s}`, tone: 3, fontSize: 12},
        ],
        caption: 'A esfera interna mostra o volume no instante escolhido e a casca externa mostra o volume acrescentado no passo de tempo.',
      }
    : {
        polygons: [
          bar(-10, (dCurr / 120) * 20, 6.8, 8.8, 1),
          bar(-10 + (dCurr / 120) * 20, (dd / 120) * 20, 6.8, 8.8, 2),
          bar(-10, (liters / 9.6) * 20, 1.3, 3.3, 1),
          bar(-10 + (liters / 9.6) * 20, (dL / 9.6) * 20, 1.3, 3.3, 2),
          bar(-10, (cost / 57.6) * 20, -4.2, -2.2, 1),
          bar(-10 + (cost / 57.6) * 20, (dC / 57.6) * 20, -4.2, -2.2, 3),
        ],
        segments: chainSegments,
        labels: [
          {at: [0, 10.1], math: `d = ${mathNumber(dCurr, 0)}\\text{ km}\\ (+${mathNumber(dd, 0)}\\text{ km})`, tone: 1, fontSize: 12},
          {at: [0, 4.6], math: `L = ${mathNumber(liters, 2)}\\text{ L}\\ (+${mathNumber(dL, 2)}\\text{ L})`, tone: 2, fontSize: 12},
          {at: [0, -0.9], math: `\\text{custo: } ${mathNumber(cost, 2)}\\ (+${mathNumber(dC, 2)}\\text{ reais})`, tone: 3, fontSize: 12},
          {at: [-11.8, -11.2], math: '\\text{km}', fontSize: 13},
          {at: [-6.1, -9.7], math: '\\times 0{,}08\\text{ L/km}', tone: 1, fontSize: 12},
          {at: [0, -11.2], math: '\\text{L}', fontSize: 13},
          {at: [6.1, -9.7], math: '\\times 6\\text{ reais/L}', tone: 2, fontSize: 12},
          {at: [12.1, -11.2], math: '\\text{reais}', fontSize: 13},
          {at: [0, -14.9], math: '\\text{taxa total: } \\times 0{,}48\\text{ reais/km}', tone: 3, fontSize: 12},
        ],
        caption: 'No consumo constante, cada quilômetro multiplica por 0,08 litro e cada litro multiplica por 6 reais.',
      };

  return (
    <div className={shared.wrapper} data-explorer="balloon-chain-motivator">
      <div className={shared.buttons} style={{marginTop: 0, marginBottom: '0.75rem'}}>
        <button
          type="button"
          onClick={() => { setMode('balloon'); play(); }}
          style={isBalloon ? {fontWeight: 700, borderColor: 'var(--mv-tone-1)'} : undefined}
        >
          Balão inflando (t, r, V)
        </button>
        <button
          type="button"
          onClick={() => { setMode('fuel'); play(); }}
          style={!isBalloon ? {fontWeight: 700, borderColor: 'var(--mv-tone-1)'} : undefined}
        >
          Combustível (km, litros, reais)
        </button>
        <button type="button" onClick={() => play()}>Ver de novo</button>
      </div>

      <div className={shared.plots}>
        <div ref={ref}>
          <GeoFigure bounds={[-14, -15.5, 14, 12]} unit={13} padding={22} {...figureProps} />
        </div>

        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              {isBalloon ? (
                <>Instante <Formula math={`t = ${mathNumber(tCurr, 1)}\\text{ s}`} /> (raio <Formula math={`r = ${mathNumber(r, 1)}\\text{ cm}`} />)</>
              ) : (
                <>Distância percorrida <Formula math={`d = ${mathNumber(dCurr, 0)}\\text{ km}`} /></>
              )}
            </span>
            <input
              type="range"
              min={isBalloon ? 1 : 10}
              max={isBalloon ? 6 : 100}
              step={isBalloon ? 0.5 : 10}
              value={isBalloon ? t0 : d0}
              onChange={(e) => { stop(); (isBalloon ? setT0 : setD0)(Number(e.target.value)); }}
            />
          </label>
          <label className={shared.control}>
            <span>
              {isBalloon ? (
                <>Passo de tempo <Formula math={`\\Delta t = ${mathNumber(dt, 2)}\\text{ s}`} /></>
              ) : (
                <>Trecho extra <Formula math={`\\Delta d = ${mathNumber(dd, 0)}\\text{ km}`} /></>
              )}
            </span>
            <input
              type="range"
              min={isBalloon ? 0.05 : 1}
              max={isBalloon ? 1 : 20}
              step={isBalloon ? 0.05 : 1}
              value={isBalloon ? dt : dd}
              onChange={(e) => { stop(); (isBalloon ? setDt : setDd)(Number(e.target.value)); }}
            />
          </label>

          <div className={shared.readout}>
            {isBalloon ? (
              <>
                <p>Volume atual: <Formula math={`V \\approx ${mathNumber(vol, 1)}\\text{ cm}^3`} /></p>
                <div className={shared.formula}>
                  <Formula math={`\\frac{\\Delta V}{\\Delta t} = \\frac{\\Delta V}{\\Delta r} \\times \\frac{\\Delta r}{\\Delta t} \\approx ${mathNumber(rateV, 1)} \\times 2 = ${mathNumber(rateTotal, 1)}\\text{ cm}^3\\text{/s}`} />
                </div>
                <p className={shared.hint}>Em t = 5 s (r = 10 cm), reduza o passo para 0,05 s e veja a taxa total encostar em 2 513 cm³/s.</p>
              </>
            ) : (
              <>
                <p>Gasto acumulado: {mathNumber(liters, 2).replace('{,}', ',')} L, custando R$ {mathNumber(cost, 2).replace('{,}', ',')}.</p>
                <div className={shared.formula}>
                  <Formula math={`\\frac{\\text{reais}}{\\text{L}} \\times \\frac{\\text{L}}{\\text{km}} = 6 \\times 0{,}08 = 0{,}48\\ \\frac{\\text{reais}}{\\text{km}}`} />
                </div>
                <p className={shared.hint}>No carro as duas taxas são fixas; no balão, a taxa do volume depende do raio atual.</p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
