import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// Compara lado a lado a integral em x, int_a^b f(g(x))g'(x) dx, e a integral
// trocada em u = g(x), int_{g(a)}^{g(b)} f(u) du, destacando a deformação de
// cada fatia (du = g'(x) dx) e o erro de manter os limites antigos de x em u.

const pnum = (v, d = 2) =>
  Number(v.toFixed(d)).toString().replace('-', '−').replace('.', ',');
const mnum = (v, d = 2) => Number(v.toFixed(d)).toString().replace('.', '{,}');

function areaPolygon(fn, a, b, steps = 40, tone = 1) {
  if (Math.abs(b - a) < 1e-5) return [];
  const pts = [[a, 0]];
  for (let i = 0; i <= steps; i++) {
    const x = a + ((b - a) * i) / steps;
    pts.push([x, fn(x)]);
  }
  pts.push([b, 0]);
  return [{points: pts, tone}];
}

const CASES = [
  {
    id: 'exp',
    label: '∫ x e^(x²) dx em [1, 2]',
    xVar: 'x',
    a: 1,
    b: 2,
    ua: 1,
    ub: 4,
    fx: (x) => x * Math.exp(x * x),
    fu: (u) => 0.5 * Math.exp(u),
    g: (x) => x * x,
    gp: (x) => 2 * x,
    xPlane: {xMin: 0, xMax: 2.3, yMin: 0, yMax: 120, xUnit: 84, yUnit: 1.5, xStep: 0.5, yStep: 30},
    uPlane: {xMin: 0, xMax: 4.5, yMin: 0, yMax: 32, xUnit: 43, yUnit: 5.6, xStep: 1, yStep: 10},
    uDom: [0, 4.4],
    formulaTex: '\\int_1^2 x\\,e^{x^2}\\,dx = \\frac{1}{2}\\int_1^4 e^u\\,du = \\frac{e^4 - e}{2} \\approx 25{,}94',
    uSubTex: 'u = x^2, \\quad du = 2x\\,dx',
    exactVal: (Math.exp(4) - Math.E) / 2,
    wrongVal: (Math.exp(2) - Math.E) / 2,
    wrongMsg:
      'Manter os limites 1 e 2 de x na variável u calcula (e² − e)/2 ≈ 2,34, cerca de onze vezes menor que 25,94, porque corta a região de u = 2 até u = 4.',
  },
  {
    id: 'pump',
    label: 'Bomba: ∫ 200t/(t²+1) dt em [0, 5]',
    xVar: 't',
    a: 0,
    b: 5,
    ua: 1,
    ub: 26,
    fx: (t) => (200 * t) / (t * t + 1),
    fu: (u) => 100 / u,
    g: (t) => t * t + 1,
    gp: (t) => 2 * t,
    xPlane: {xMin: 0, xMax: 5.4, yMin: 0, yMax: 115, xUnit: 36, yUnit: 1.55, xStep: 1, yStep: 25},
    uPlane: {xMin: 0, xMax: 27, yMin: 0, yMax: 115, xUnit: 7.2, yUnit: 1.55, xStep: 5, yStep: 25},
    uDom: [0.88, 26.8],
    formulaTex: '\\int_0^5 \\frac{200\\,t}{t^2+1}\\,dt = 100\\int_1^{26} \\frac{1}{u}\\,du = 100\\ln 26 \\approx 325{,}81',
    uSubTex: 'u = t^2 + 1, \\quad du = 2t\\,dt',
    exactVal: 100 * Math.log(26),
    wrongVal: null,
    wrongSafeRange: [0.9, 5],
    wrongMsg:
      'Manter os limites antigos 0 e 5 na variável u tenta integrar 100/u a partir de u = 0, onde a função explode para +∞ e a integral nem converge!',
  },
  {
    id: 'rational',
    label: '∫ x/(x²+1)² dx em [0, 1]',
    xVar: 'x',
    a: 0,
    b: 1,
    ua: 1,
    ub: 2,
    fx: (x) => x / ((x * x + 1) * (x * x + 1)),
    fu: (u) => 0.5 / (u * u),
    g: (x) => x * x + 1,
    gp: (x) => 2 * x,
    xPlane: {xMin: 0, xMax: 1.3, yMin: 0, yMax: 0.42, xUnit: 148, yUnit: 420, xStep: 0.5, yStep: 0.1},
    uPlane: {xMin: 0, xMax: 2.4, yMin: 0, yMax: 0.62, xUnit: 80, yUnit: 285, xStep: 0.5, yStep: 0.2},
    uDom: [0.9, 2.35],
    formulaTex: '\\int_0^1 \\frac{x}{(x^2+1)^2}\\,dx = \\frac{1}{2}\\int_1^2 \\frac{1}{u^2}\\,du = \\frac{1}{4} = 0{,}25',
    uSubTex: 'u = x^2 + 1, \\quad du = 2x\\,dx',
    exactVal: 0.25,
    wrongVal: null,
    wrongSafeRange: [0.9, 1],
    wrongMsg:
      'Manter 0 e 1 em u joga o extremo inferior para u = 0, onde 1/u² não existe. Os extremos pertenciam a x, não a u!',
  },
];

export default function SubstitutionAreaMorph({
  mode = 'chain',
  initialCase = 0,
  caption,
}) {
  const [caseIdx, setCaseIdx] = useState(initialCase);
  const [sliceFrac, setSliceFrac] = useState(0.55);
  const [wrongLimits, setWrongLimits] = useState(false);
  const [missingFactor, setMissingFactor] = useState(false);

  const duration = 2.2;
  const {t, play, playing} = useAnimation({duration, autoplay: false});
  const sweep = playing ? stage(t, 0, duration) : 1;

  const c = CASES[caseIdx];
  const xEnd = c.a + (c.b - c.a) * sweep;
  const uEnd = c.g(xEnd);

  const dx = (c.b - c.a) * 0.08;
  const xs = c.a + (c.b - c.a - dx) * sliceFrac;
  const us1 = c.g(xs);
  const us2 = c.g(xs + dx);
  const sliceAreaX = c.fx(xs + dx / 2) * dx;
  const sliceAreaU = c.fu((us1 + us2) / 2) * (us2 - us1);

  const xPolys = [
    ...areaPolygon(c.fx, c.a, xEnd, 36, 1),
    ...(!playing ? areaPolygon(c.fx, xs, xs + dx, 8, 2) : []),
  ];

  const uPolys = wrongLimits
    ? areaPolygon(
        c.fu,
        c.wrongVal !== null ? c.a : c.wrongSafeRange[0],
        c.wrongVal !== null ? c.b : c.wrongSafeRange[1],
        28,
        3
      )
    : [
        ...areaPolygon(c.fu, c.ua, uEnd, 36, 1),
        ...(!playing ? areaPolygon(c.fu, us1, us2, 8, 2) : []),
      ];

  return (
    <div className={shared.wrapper} data-explorer={`substitution-${mode}`}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '0.6rem',
          alignItems: 'start',
        }}
      >
        <CartesianPlane
          {...c.xPlane}
          functions={[{f: c.fx, domain: [0, c.xPlane.xMax - 0.05], tone: 1}]}
          polygons={xPolys}
          axisLabels={[c.xVar, 'y']}
          caption={`Plano original em ${c.xVar}: intervalo de ${pnum(c.a, 0)} a ${pnum(c.b, 0)}.`}
        />
        <CartesianPlane
          {...c.uPlane}
          functions={[{f: c.fu, domain: c.uDom, tone: wrongLimits ? 3 : 1}]}
          polygons={uPolys}
          axisLabels={['u', 'y']}
          caption={
            wrongLimits
              ? `Erro: mantendo limites antigos [${pnum(c.a, 0)}, ${pnum(c.b, 0)}] no eixo u.`
              : `Plano trocado em u = g(${c.xVar}): intervalo convertido para [${pnum(c.ua, 0)}, ${pnum(c.ub, 0)}].`
          }
        />
      </div>

      {caption && <p style={{fontSize: '0.9rem', opacity: 0.85, marginTop: '0.25rem'}}>{caption}</p>}

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`${c.uSubTex} \\qquad \\Longrightarrow \\qquad ${c.formulaTex}`} />
        </p>

        {mode === 'chain' && !missingFactor && (
          <p>
            Fatia destacada em <Formula math={`${c.xVar} \\approx ${mnum(xs, 2)}`} />: a base{' '}
            <Formula math={`\\Delta ${c.xVar} = ${mnum(dx, 2)}`} /> fica multiplicada pelo fator{' '}
            <Formula math={`g^{\\prime}(${mnum(xs, 2)}) = ${mnum(c.gp(xs), 2)}`} /> e vira{' '}
            <Formula math={`\\Delta u \\approx ${mnum(us2 - us1, 2)}`} />, enquanto a altura fica
            dividida por esse mesmo fator. Área da fatia em <Formula math={c.xVar} />:{' '}
            <strong>{pnum(sliceAreaX, 3)}</strong>; em <Formula math="u" />:{' '}
            <strong>{pnum(sliceAreaU, 3)}</strong>.
          </p>
        )}

        {mode === 'chain' && missingFactor && (
          <p>
            <strong>Alarme do contraexemplo:</strong> em <Formula math={'\\int e^{x^2}\\,dx'} />, escolher{' '}
            <Formula math={'u = x^2'} /> exige <Formula math={'du = 2x\\,dx'} />, mas não há fator{' '}
            <Formula math={'x'} /> multiplicando no integrando! Trocando o que dá, sobra{' '}
            <Formula math={'\\int \\frac{e^u}{2x}\\,du'} /> com um <Formula math={'x'} /> solto (e tirar{' '}
            <Formula math={'\\frac{1}{2x}'} /> da integral é proibido porque varia com <Formula math={'x'} />).
          </p>
        )}

        {mode === 'limits' && (
          <p>
            {wrongLimits ? (
              <>
                <strong>Diagnóstico do erro:</strong> {c.wrongMsg}
              </>
            ) : (
              <>
                Quando <Formula math={`${c.xVar} = ${mnum(c.a, 0)}`} />, temos{' '}
                <Formula math={`u = ${mnum(c.ua, 0)}`} />; quando{' '}
                <Formula math={`${c.xVar} = ${mnum(c.b, 0)}`} />, temos{' '}
                <Formula math={`u = ${mnum(c.ub, 0)}`} />. As duas regiões sombreadas têm formatos
                diferentes, mas exatamente a mesma área total: <strong>{pnum(c.exactVal, 2)}</strong>.
              </>
            )}
          </p>
        )}
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Posição da fatia correspondente:{' '}
            <strong>
              {c.xVar} = {pnum(xs, 2)} → u = {pnum(us1, 2)}
            </strong>
          </span>
          <input
            type="range"
            min={0.05}
            max={0.95}
            step={0.05}
            value={sliceFrac}
            disabled={playing || wrongLimits}
            onChange={(e) => setSliceFrac(Number(e.target.value))}
          />
        </label>

        <div style={{display: 'flex', flexWrap: 'wrap', gap: '0.4rem'}}>
          {CASES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setCaseIdx(idx);
                setWrongLimits(false);
                setMissingFactor(false);
              }}
              style={{
                padding: '0.35rem 0.65rem',
                borderRadius: 6,
                border: '1px solid var(--ifm-color-emphasis-300)',
                background: idx === caseIdx ? 'var(--ifm-color-primary)' : 'transparent',
                color: idx === caseIdx ? '#fff' : 'inherit',
                cursor: 'pointer',
                fontSize: '0.85rem',
              }}
            >
              {item.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              setWrongLimits(false);
              setMissingFactor(false);
              play();
            }}
            style={{
              padding: '0.35rem 0.65rem',
              borderRadius: 6,
              border: '1px solid var(--ifm-color-emphasis-400)',
              background: 'transparent',
              cursor: 'pointer',
              fontSize: '0.85rem',
            }}
          >
            {playing ? 'Animando...' : 'Animar acumulação'}
          </button>

          {mode === 'chain' && (
            <button
              type="button"
              onClick={() => setMissingFactor((v) => !v)}
              style={{
                padding: '0.35rem 0.65rem',
                borderRadius: 6,
                border: '1px solid var(--ifm-color-danger-dark, #c0392b)',
                background: missingFactor ? 'var(--ifm-color-danger, #e74c3c)' : 'transparent',
                color: missingFactor ? '#fff' : 'inherit',
                cursor: 'pointer',
                fontSize: '0.85rem',
              }}
            >
              {missingFactor ? 'Voltar ao caso válido' : 'Testar sem g′(x): ∫ e^(x²) dx'}
            </button>
          )}

          {mode === 'limits' && (
            <button
              type="button"
              onClick={() => setWrongLimits((v) => !v)}
              style={{
                padding: '0.35rem 0.65rem',
                borderRadius: 6,
                border: '1px solid var(--ifm-color-danger-dark, #c0392b)',
                background: wrongLimits ? 'var(--ifm-color-danger, #e74c3c)' : 'transparent',
                color: wrongLimits ? '#fff' : 'inherit',
                cursor: 'pointer',
                fontSize: '0.85rem',
              }}
            >
              {wrongLimits ? 'Corrigir limites para u = g(x)' : 'Simular erro: manter limites de x em u'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
