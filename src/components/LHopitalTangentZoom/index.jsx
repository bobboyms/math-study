import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// Explorador de zoom nas tangentes e de armadilhas da regra de L'Hopital (licao 9.22).
// Modos:
// - 'zoom': compara f(x) e g(x) perto de x = a nos zooms 1x, 5x e 25x, mostrando
//   as curvas confundirem-se com suas retas tangentes f'(a)(x - a) e g'(a)(x - a).
// - 'traps': compara um caso valido 0/0 com o erro de derivar sem indeterminacao
//   e com o erro de aplicar a regra do quociente.

const texNum = (v, d = 4) => Number(v.toFixed(d)).toString().replace('.', '{,}');
const ptNum = (v, d = 4) => Number(v.toFixed(d)).toString().replace('-', '−').replace('.', ',');

const ZOOM_CASES = {
  exp: {
    id: 'exp',
    button: '(eˣ − 1) / x em a = 0',
    a: 0,
    f: (x) => Math.exp(x) - 1,
    g: (x) => x,
    df: 1,
    dg: 1,
    ratio: 1,
    limTex: '\\lim_{x \\to 0} \\frac{e^x - 1}{x}',
    fLabel: 'f(x) = e^x - 1',
    gLabel: 'g(x) = x',
    tanTex: '\\frac{1 \\times x}{1 \\times x} = \\frac{1}{1} = 1',
    // Posição dos rótulos em frações de halfX e halfY, a partir de (a, 0):
    // regiões sem curva em qualquer zoom.
    fAt: [-0.6, 0.75, 'middle'],
    gAt: [-0.1, -0.65, 'end'],
  },
  ln: {
    id: 'ln',
    button: 'ln(x) / (x − 1) em a = 1',
    a: 1,
    f: (x) => (x > 0 ? Math.log(x) : NaN),
    g: (x) => x - 1,
    df: 1,
    dg: 1,
    ratio: 1,
    limTex: '\\lim_{x \\to 1} \\frac{\\ln x}{x - 1}',
    fLabel: 'f(x) = \\ln x',
    gLabel: 'g(x) = x - 1',
    tanTex: '\\frac{1 \\times (x - 1)}{1 \\times (x - 1)} = \\frac{1}{1} = 1',
    fAt: [-0.05, -0.53, 'middle'],
    gAt: [0.4, 0.75, 'middle'],
  },
  sin: {
    id: 'sin',
    button: 'sen(3x) / (2x) em a = 0',
    a: 0,
    f: (x) => Math.sin(3 * x),
    g: (x) => 2 * x,
    df: 3,
    dg: 2,
    ratio: 1.5,
    limTex: '\\lim_{x \\to 0} \\frac{\\sen(3x)}{2x}',
    fLabel: 'f(x) = \\sen(3x)',
    gLabel: 'g(x) = 2x',
    tanTex: '\\frac{3x}{2x} = \\frac{3}{2} = 1{,}5',
    fAt: [-0.6, 0.75, 'middle'],
    gAt: [-0.53, -0.55, 'end'],
  },
};

const TRAP_CASES = {
  valid: {
    id: 'valid',
    button: 'Caso válido (forma 0/0)',
    q: (x) => (Math.abs(x) < 1e-7 ? NaN : (Math.exp(x) - 1) / x),
    wrongOrRight: (x) => Math.exp(x),
    realAt0: 1,
    otherAt0: 1,
    openAt0: true,
    formulaTex: '\\lim_{x \\to 0} \\frac{e^x - 1}{x}: \\quad \\frac{f(0)}{g(0)} = \\frac{0}{0} \\implies \\frac{f\'(0)}{g\'(0)} = \\frac{e^0}{1} = 1',
    note: 'Numerador e denominador zeram em x = 0. O quociente original (azul) e o quociente das derivadas separadas eˣ/1 (verde tracejado) encontram-se na mesma altura y = 1.',
  },
  noIndet: {
    id: 'noIndet',
    button: 'Erro 1: sem indeterminação',
    q: (x) => (x + 1) / (x + 2),
    wrongOrRight: () => 1,
    realAt0: 0.5,
    otherAt0: 1,
    openAt0: false,
    formulaTex: '\\lim_{x \\to 0} \\frac{x + 1}{x + 2} = \\frac{0 + 1}{0 + 2} = \\frac{1}{2} \\neq \\frac{1}{1}',
    note: 'Em x = 0, a substituição direta já dá 1/2 = 0,5 (ponto azul fechado). Derivar em cima e embaixo sem ter 0/0 produz a reta laranja y = 1, errando por 0,5.',
  },
  quotientRule: {
    id: 'quotientRule',
    button: 'Erro 2: regra do quociente',
    q: (x) => (Math.abs(x) < 1e-7 ? NaN : (Math.exp(x) - 1) / x),
    wrongOrRight: (x) => (Math.abs(x) < 1e-5 ? 0.5 + x / 3 : (x * Math.exp(x) - (Math.exp(x) - 1)) / (x * x)),
    realAt0: 1,
    otherAt0: 0.5,
    openAt0: true,
    formulaTex: '\\left(\\frac{e^x - 1}{x}\\right)\' = \\frac{x e^x - (e^x - 1)}{x^2} \\to \\frac{1}{2} \\neq 1',
    note: 'A regra do quociente calcula a inclinação da curva azul em x = 0 (que vale 0,5, curva laranja), e não a altura para onde a curva azul caminha (que vale 1). L\'Hôpital deriva em cima e embaixo separadamente.',
  },
};

export default function LHopitalTangentZoom({
  mode = 'zoom',
  initialCase = 'exp',
  initialZoom = 1,
  caption,
}) {
  const [caseKey, setCaseKey] = useState(initialCase);
  const [zoomTarget, setZoomTarget] = useState(initialZoom);
  const [zoomFrom, setZoomFrom] = useState(initialZoom);
  const [probeFrac, setProbeFrac] = useState(0.5);
  const [trapKey, setTrapKey] = useState('valid');
  const [trapX, setTrapX] = useState(0.2);

  const duration = 0.9;
  const {t, play, playing} = useAnimation({duration, autoplay: false});
  const k = stage(t, 0, duration);

  if (mode === 'traps') {
    const tc = TRAP_CASES[trapKey];
    const xVal = Math.abs(trapX) < 0.02 ? 0.05 : trapX;
    const realVal = tc.q(xVal);
    const compVal = tc.wrongOrRight(xVal);
    const isValid = trapKey === 'valid';

    return (
      <div className={shared.wrapper} data-explorer="lhopital-traps">
        <CartesianPlane
          xMin={-1.6}
          xMax={1.6}
          yMin={-0.2}
          yMax={2.2}
          xUnit={105}
          yUnit={95}
          xStep={0.5}
          yStep={0.5}
          xLabelEvery={2}
          yLabelEvery={1}
          functions={[
            {f: tc.q, tone: 1, domain: [-1.6, 1.6]},
            {f: tc.wrongOrRight, tone: isValid ? 3 : 2, dashed: true, domain: [-1.6, 1.6]},
          ]}
          segments={
            !isValid
              ? [{from: [0, tc.realAt0], to: [0, tc.otherAt0], tone: 2, dashed: true}]
              : [{from: [xVal, 0], to: [xVal, realVal], muted: true, dashed: true}]
          }
          points={[
            {at: [0, tc.realAt0], tone: 1, open: tc.openAt0, r: 5},
            ...(!isValid ? [{at: [0, tc.otherAt0], tone: 2, open: trapKey === 'quotientRule', r: 5}] : []),
            {at: [xVal, realVal], tone: 1, r: 4},
          ]}
          labels={[
            // No caso válido e no erro 2, à direita a curva azul sobe rente ao
            // rótulo; à esquerda, acima dela, a região fica livre.
            trapKey === 'noIndet'
              ? {at: [0.95, tc.q(0.95)], math: 'f(x)/g(x)', tone: 1, dy: -16}
              : {at: [-1.0, tc.q(-1.0)], math: 'f(x)/g(x)', tone: 1, dy: -30},
            {
              at: trapKey === 'quotientRule' ? [1.25, tc.wrongOrRight(1.25)] : [-0.95, tc.wrongOrRight(-0.95)],
              math: isValid ? "f'(x)/g'(x)" : trapKey === 'noIndet' ? '\\text{falso } 1/1' : '(f/g)\'',
              tone: isValid ? 3 : 2,
              dy: trapKey === 'noIndet' ? -14 : trapKey === 'quotientRule' ? 34 : 24,
            },
          ]}
          axisLabels={['x', 'y']}
          caption={
            caption ??
            'Comparação entre o quociente original f(x)/g(x) (azul) e a conta testada nos três cenários. Em x = 0, só o caso 0/0 com derivadas separadas bate na mesma altura.'
          }
        />
        <div className={shared.readout} aria-live="polite" aria-atomic="true">
          <p className={shared.formula}>
            <Formula math={tc.formulaTex} />
          </p>
          <p>{tc.note}</p>
          <p>
            Teste em <strong>x = {ptNum(xVal, 2)}</strong>: o quociente original vale{' '}
            <strong>{ptNum(realVal, 4)}</strong> (rumo a <strong>{ptNum(tc.realAt0, 2)}</strong>), enquanto a outra
            expressão vale <strong>{ptNum(compVal, 4)}</strong>.
          </p>
        </div>
        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              Ponto de teste perto de zero: <strong>x = {ptNum(xVal, 2)}</strong>
            </span>
            <input
              type="range"
              min={-1}
              max={1}
              step={0.05}
              value={trapX}
              onChange={(e) => setTrapX(Number(e.target.value))}
              aria-label="Ponto de teste x perto de zero"
            />
          </label>
        </div>
        <div className={shared.buttons}>
          {Object.values(TRAP_CASES).map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={trapKey === item.id}
              onClick={() => setTrapKey(item.id)}
            >
              {item.button}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const c = ZOOM_CASES[caseKey];
  const z = playing ? zoomFrom * Math.pow(zoomTarget / zoomFrom, k) : zoomTarget;
  const halfX = 1.5 / z;
  const halfY = 2.25 / z;
  const xMin = c.a - halfX;
  const xMax = c.a + halfX;
  const yMin = -halfY;
  const yMax = halfY;
  const stepX = halfX > 0.7 ? 0.5 : halfX > 0.14 ? 0.1 : 0.02;
  const stepY = halfY > 0.9 ? 0.5 : halfY > 0.2 ? 0.1 : 0.02;
  // No zoom 25x o número do último traço (como 0,06) fica sob o rótulo x do
  // eixo: numera só os traços internos.
  const xTicks =
    !playing && Math.round(zoomTarget) === 25
      ? [-0.06, -0.02, 0.02].map((d) => ({at: Number((c.a + d).toFixed(4))})).filter((tk) => tk.at !== 0)
      : undefined;

  // O deslizante vai só até meia janela: além disso sen(3x) e 2x saem do quadro,
  // e no zoom 1x o ln x deixa de existir (x passaria de 0 para negativo).
  const safeFrac = Math.abs(probeFrac) < 0.1 ? 0.2 : probeFrac;
  const xProbe = c.a + safeFrac * halfX;
  const fx = c.f(xProbe);
  const gx = c.g(xProbe);
  const qReal = fx / gx;
  const errAbs = Math.abs(qReal - c.ratio);

  const chooseZoom = (nextZ) => {
    setZoomFrom(z);
    setZoomTarget(nextZ);
    play();
  };

  const chooseCase = (nextKey) => {
    setCaseKey(nextKey);
    setZoomFrom(1);
    setZoomTarget(1);
  };

  return (
    <div className={shared.wrapper} data-explorer="lhopital-zoom">
      <CartesianPlane
        xMin={xMin}
        xMax={xMax}
        yMin={yMin}
        yMax={yMax}
        xUnit={165 / halfX}
        yUnit={115 / halfY}
        xStep={stepX}
        yStep={stepY}
        xLabelEvery={2}
        yLabelEvery={2}
        xTicks={xTicks}
        padding={48}
        functions={[
          {f: (x) => c.df * (x - c.a), tone: 1, dashed: true},
          {f: c.f, tone: 1, domain: [c.id === 'ln' ? Math.max(0.02, xMin) : xMin, xMax]},
          {f: c.g, tone: 2},
        ]}
        segments={[
          {from: [xProbe, 0], to: [xProbe, fx], tone: 1, dashed: true},
          {from: [xProbe, 0], to: [xProbe, gx], tone: 2, dashed: true},
        ]}
        points={[
          {at: [c.a, 0], tone: 3, open: true, r: 5},
          {at: [xProbe, fx], tone: 1, r: 4},
          {at: [xProbe, gx], tone: 2, r: 4},
        ]}
        labels={[
          {at: [c.a + c.fAt[0] * halfX, c.fAt[1] * halfY], math: c.fLabel, tone: 1, anchor: c.fAt[2]},
          {at: [c.a + c.gAt[0] * halfX, c.gAt[1] * halfY], math: c.gLabel, tone: 2, anchor: c.gAt[2]},
        ]}
        axisLabels={['x', 'y']}
        caption={
          caption ??
          'Amplie de 1x para 5x e 25x em torno do zero comum x = a: a curva f(x) (azul) cola na própria tangente tracejada, e a razão f(x)/g(x) converge para a razão das inclinações.'
        }
      />

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p className={shared.formula}>
          <Formula math={`${c.limTex} = \\frac{f'(${c.a})}{g'(${c.a})}:\\quad \\frac{\\text{tangente de } f}{\\text{tangente de } g} = ${c.tanTex}`} />
        </p>
        <p>
          Zoom <strong>{ptNum(z, 0)}x</strong> | Em <strong>x = {ptNum(xProbe, 4)}</strong>: quociente real{' '}
          <Formula math={`\\frac{f(x)}{g(x)} = \\frac{${texNum(fx, 4)}}{${texNum(gx, 4)}} = ${texNum(qReal, 4)}`} />{' '}
          (diferença para as tangentes: <strong>{ptNum(errAbs, 5)}</strong>).
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Posição de leitura na janela: <strong>x = {ptNum(xProbe, 4)}</strong>
          </span>
          <input
            type="range"
            min={-0.5}
            max={0.5}
            step={0.1}
            value={probeFrac}
            onChange={(e) => setProbeFrac(Number(e.target.value))}
            aria-label="Posição relativa de x perto de a"
          />
        </label>
      </div>

      <div className={shared.buttons}>
        {Object.values(ZOOM_CASES).map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={playing}
            aria-pressed={caseKey === item.id}
            onClick={() => chooseCase(item.id)}
          >
            {item.button}
          </button>
        ))}
        {[1, 5, 25].map((zv) => (
          <button
            key={zv}
            type="button"
            disabled={playing}
            aria-pressed={Math.round(zoomTarget) === zv}
            onClick={() => chooseZoom(zv)}
          >
            Zoom {zv}x
          </button>
        ))}
      </div>
    </div>
  );
}
