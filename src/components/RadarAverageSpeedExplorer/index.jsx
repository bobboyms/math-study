import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage, fmt} from '../mathviz/useAnimation';

// Tres viagens fisicamente possiveis entre os mesmos dois radares:
// Radar 1 em (0, 0) e Radar 2 em (0,1 h; 10 km), media de 100 km/h.
const TRIPS = [
  {
    id: 'steady-accel',
    label: '1. Acelera aos poucos',
    summary:
      'Passa a 60 km/h no 1º radar e vai acelerando até 140 km/h no 2º radar.',
    s: (t) => 60 * t + 400 * t * t,
    ds: (t) => 60 + 800 * t,
    matches: [{c: 0.05, label: 'c = 0{,}05\\text{ h}', dx: 42, dy: 16}],
    formulaLatex: 's(t) = 60t + 400t^2',
  },
  {
    id: 'late-sprint',
    label: '2. Arrancada no fim',
    summary:
      'Mantém perto de 70 km/h nos primeiros minutos e acelera forte na metade final.',
    s: (t) => 70 * t + 3000 * t * t * t,
    ds: (t) => 70 + 9000 * t * t,
    matches: [
      {
        c: 1 / (10 * Math.sqrt(3)),
        label: 'c \\approx 0{,}058\\text{ h}',
        dx: 48,
        dy: 16,
      },
    ],
    formulaLatex: 's(t) = 70t + 3000t^3',
  },
  {
    id: 'brake-radars',
    label: '3. Freia nos dois radares',
    summary:
      'Passa a 40 km/h na foto dos dois radares, mas acelera até 130 km/h no meio do trecho.',
    s: (t) => 40 * t + 1800 * t * t - 12000 * t * t * t,
    ds: (t) => 40 + 3600 * t - 36000 * t * t,
    matches: [
      {
        c: (3 - Math.sqrt(3)) / 60,
        label: 'c_1 \\approx 0{,}021\\text{ h}',
        dx: 48,
        dy: 16,
      },
      {
        c: (3 + Math.sqrt(3)) / 60,
        label: 'c_2 \\approx 0{,}079\\text{ h}',
        dx: -50,
        dy: -16,
      },
    ],
    formulaLatex: 's(t) = 40t + 1800t^2 - 12000t^3',
  },
];

export default function RadarAverageSpeedExplorer({caption}) {
  const [tripIdx, setTripIdx] = useState(0);
  const {ref, t, play} = useAnimation({duration: 3});

  const trip = TRIPS[tripIdx];
  const progress = stage(t, 0, 2.3);
  const reveal = stage(t, 2.3, 3);
  const tau = 0.1 * progress;
  const done = reveal >= 0.99;

  const chooseTrip = (index) => {
    setTripIdx(index);
    play();
  };

  const tangentSpan = 0.022;
  const matchSegments =
    reveal > 0.05
      ? trip.matches.map((m) => {
          const y0 = trip.s(m.c);
          const t1 = Math.max(0, m.c - tangentSpan);
          const t2 = Math.min(0.108, m.c + tangentSpan);
          return {
            from: [t1, y0 + 100 * (t1 - m.c)],
            to: [t2, y0 + 100 * (t2 - m.c)],
            tone: 3,
            dashed: true,
          };
        })
      : [];

  const movingSegments =
    !done && tau > 0.002
      ? [
          {
            from: [
              Math.max(0, tau - 0.016),
              trip.s(tau) + trip.ds(tau) * (Math.max(0, tau - 0.016) - tau),
            ],
            to: [
              Math.min(0.108, tau + 0.016),
              trip.s(tau) + trip.ds(tau) * (Math.min(0.108, tau + 0.016) - tau),
            ],
            tone: 3,
            dashed: true,
          },
        ]
      : [];

  const points = [
    {at: [0, 0], tone: 2, label: 'A(0,\\ 0)', dx: -32, dy: -14},
    {at: [0.1, 10], tone: 2, label: 'B(0{,}1;\\ 10)', dx: -44, dy: -22},
  ];

  if (!done && tau > 0.002) {
    points.push({
      at: [tau, trip.s(tau)],
      tone: 1,
      label: `${fmt(trip.ds(tau), 0)}\\text{ km/h}`,
      dx: 38,
      dy: -16,
    });
  }

  if (reveal > 0.25) {
    trip.matches.forEach((m) => {
      points.push({
        at: [m.c, trip.s(m.c)],
        tone: 3,
        label: m.label,
        dx: m.dx,
        dy: m.dy,
      });
    });
  }

  const firstC = trip.matches[0].c;

  return (
    <div className={shared.wrapper} data-explorer="radar-average-speed">
      <div ref={ref}>
        <CartesianPlane
          xMin={-0.008}
          xMax={0.112}
          yMin={-1.2}
          yMax={11.5}
          xUnit={3250}
          yUnit={20}
          xStep={0.02}
          yStep={2}
          xTicks={[
            {at: 0.02, label: '0{,}02'},
            {at: 0.04, label: '0{,}04'},
            {at: 0.06, label: '0{,}06'},
            {at: 0.08, label: '0{,}08'},
            {at: 0.1, label: '0{,}10'},
          ]}
          axisLabels={['t', 's']}
          functions={[
            {
              f: trip.s,
              domain: [0, Math.max(0.001, tau)],
              tone: 1,
            },
          ]}
          segments={[
            {from: [0, 0], to: [0.1, 10], tone: 2, dashed: true},
            ...movingSegments,
            ...matchSegments,
          ]}
          points={points}
          labels={[
            {
              at: [0.033, 6.5],
              math: '\\text{média: } 100\\text{ km/h}',
              tone: 2,
              fontSize: 13,
            },
          ]}
        />
      </div>

      <div className={shared.readout}>
        <p className={shared.hint}>{trip.summary}</p>
        <div className={shared.formula}>
          <Formula
            math={`${trip.formulaLatex} \\quad\\Longrightarrow\\quad \\frac{s(0{,}1) - s(0)}{0{,}1 - 0} = 100\\text{ km/h}, \\quad s'(${mathNumber(firstC, 3)}) = 100\\text{ km/h}`}
          />
        </div>
      </div>

      <div className={shared.buttons}>
        {TRIPS.map((item, idx) => {
          const active = idx === tripIdx;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              style={
                active
                  ? {borderColor: 'var(--mv-tone-1)', fontWeight: 600}
                  : undefined
              }
              onClick={() => chooseTrip(idx)}
            >
              {item.label}
            </button>
          );
        })}
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
