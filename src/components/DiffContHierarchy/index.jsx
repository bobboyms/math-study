import React, {useState} from 'react';
import shared from '../mathviz/explorer.module.css';
import Formula, {mathNumber} from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import useAnimation, {ease} from '../mathviz/useAnimation';

const W = 600;
const H = 278;

// Painel direito: lupa de zoom centrada em (0, f(0))
const LENS_X = 312;
const LENS_Y = 26;
const LENS_W = 268;
const LENS_H = 216;
const LENS_CX = LENS_X + LENS_W / 2;
const LENS_CY = LENS_Y + LENS_H / 2;

const ITEMS = [
  {
    id: 'parabola',
    button: 'x² (suave)',
    mathLabel: 'x^2',
    formula: 'f(x) = x^2',
    f0: 0,
    evalLeft: (x) => x * x,
    evalRight: (x) => x * x,
    continuous: true,
    differentiable: true,
    vennPos: [148, 115],
    note: 'Sob o zoom, a parábola endireita até parecer uma reta horizontal: Δy vai a 0 e a inclinação vai a 0.',
  },
  {
    id: 'abs',
    button: '|x| (bico)',
    mathLabel: '\\lvert x \\rvert',
    formula: 'f(x) = \\lvert x \\rvert',
    f0: 0,
    evalLeft: (x) => Math.abs(x),
    evalRight: (x) => Math.abs(x),
    continuous: true,
    differentiable: false,
    vennPos: [84, 165],
    note: 'Δy vai a 0 (é contínua), mas nem com zoom de 25 vezes o bico desaparece: as inclinações -1 e +1 continuam diferentes.',
  },
  {
    id: 'relu',
    button: 'ReLU(x) (bico)',
    mathLabel: '\\operatorname{ReLU}(x)',
    formula: '\\operatorname{ReLU}(x) = \\max(0,\\ x)',
    f0: 0,
    evalLeft: () => 0,
    evalRight: (x) => x,
    continuous: true,
    differentiable: false,
    vennPos: [152, 165],
    note: 'A função das redes neurais é contínua em 0 (Δy vai a 0), mas o cotovelo entre inclinação 0 e inclinação 1 permanece em qualquer escala.',
  },
  {
    id: 'cbrt',
    button: '∛x (vertical)',
    mathLabel: '\\sqrt[3]{x}',
    formula: 'f(x) = \\sqrt[3]{x}',
    f0: 0,
    evalLeft: (x) => Math.cbrt(x),
    evalRight: (x) => Math.cbrt(x),
    continuous: true,
    differentiable: false,
    vennPos: [222, 165],
    note: 'Δy vai a 0 (é contínua), mas na lupa a curva vira uma parede vertical: o quociente Δy / Δx cresce sem limite.',
  },
  {
    id: 'jump',
    button: 'Salto em 0',
    mathLabel: '\\text{salto}',
    formula:
      'f(x) = \\begin{cases} -0{,}3 + 0{,}3x, & x < 0 \\\\ 0{,}3 + 0{,}3x, & x \\ge 0 \\end{cases}',
    f0: 0.3,
    leftLimit: -0.3,
    evalLeft: (x) => -0.3 + 0.3 * x,
    evalRight: (x) => 0.3 + 0.3 * x,
    continuous: false,
    differentiable: false,
    vennPos: [148, 232],
    note: 'Pela esquerda Δy fica perto de -0,6 (não vai a 0!). Como Δy = (Δy/Δx) × Δx, para Δy não zerar quando Δx → 0 a inclinação precisa explodir.',
  },
];

export default function DiffContHierarchy({initialFunc = 'abs', caption}) {
  const {ref, t, play, stop} = useAnimation({duration: 3.2});
  const [funcId, setFuncId] = useState(initialFunc);
  const [manualZoom, setManualZoom] = useState(null);

  const current = ITEMS.find((i) => i.id === funcId) || ITEMS[1];
  const animZoom = 1 + 14 * ease(t / 3.2);
  const zoom = manualZoom !== null ? manualZoom : animZoom;

  // Semilargura da janela da lupa em x e y ao redor de (0, f0)
  const radius = 1.5 / zoom;
  const f0 = current.f0;

  const lx = (x) => LENS_CX + (x / radius) * (LENS_W / 2);
  const ly = (y) => LENS_CY - ((y - f0) / radius) * (LENS_H / 2);

  const buildBranch = (fn, xStart, xEnd, steps = 65) => {
    const pts = [];
    for (let i = 0; i <= steps; i += 1) {
      const xv = xStart + ((xEnd - xStart) * i) / steps;
      const yv = fn(xv);
      pts.push(`${i === 0 ? 'M' : 'L'} ${lx(xv).toFixed(2)} ${ly(yv).toFixed(2)}`);
    }
    return pts.join(' ');
  };

  // Passo lateral de teste na metade do raio da lupa
  const stepDx = radius * 0.5;
  const dyLeft = current.evalLeft(-stepDx) - f0;
  const dyRight = current.evalRight(stepDx) - f0;
  const qLeft = dyLeft / -stepDx;
  const qRight = dyRight / stepDx;

  const leftBranchOutOfLens =
    !current.continuous && ly(current.leftLimit) > LENS_Y + LENS_H - 6;

  return (
    <div className={shared.wrapper} data-explorer="diff-cont-hierarchy">
      <div className={shared.buttons} style={{marginTop: 0, marginBottom: '0.75rem'}}>
        {ITEMS.map((item) => {
          const active = item.id === current.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setFuncId(item.id);
                setManualZoom(null);
                play();
              }}
              style={
                active
                  ? {
                      borderColor: 'var(--mv-tone-1)',
                      fontWeight: 700,
                    }
                  : undefined
              }
            >
              {item.button}
            </button>
          );
        })}
      </div>

      <figure ref={ref}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{width: '100%', height: 'auto', display: 'block'}}
          role="img"
          aria-label="Hierarquia Derivável implica Contínua à esquerda e lupa de zoom ao redor de x = 0 à direita."
        >
          <defs>
            <clipPath id="dch-lens-clip">
              <rect x={LENS_X} y={LENS_Y} width={LENS_W} height={LENS_H} rx={10} />
            </clipPath>
          </defs>

          {/* PAINEL ESQUERDO: Conjuntos aninhados */}
          <rect
            x={14}
            y={18}
            width={272}
            height={238}
            rx={10}
            fill="none"
            stroke="var(--ifm-color-emphasis-400)"
            strokeWidth={1.4}
          />
          <SvgMath
            x={150}
            y={34}
            math="\text{Funções definidas em } a = 0"
            fontSize={12}
            space={250}
          />

          {/* Conjunto das continuas */}
          <rect
            x={28}
            y={50}
            width={244}
            height={146}
            rx={14}
            fill="none"
            stroke="var(--mv-tone-2)"
            strokeWidth={2}
          />
          <SvgMath
            x={150}
            y={65}
            math="\text{Contínuas em } 0\ (\Delta y \to 0)"
            tone={2}
            fontSize={12}
            space={230}
          />

          {/* Subconjunto das derivaveis */}
          <rect
            x={54}
            y={78}
            width={192}
            height={52}
            rx={12}
            fill="none"
            stroke="var(--mv-tone-1)"
            strokeWidth={2.2}
          />
          <SvgMath
            x={150}
            y={88}
            math="\text{Deriváveis em } 0"
            tone={1}
            fontSize={12}
            halo
            space={170}
          />

          <SvgMath
            x={150}
            y={142}
            math="\text{contínuas, não deriváveis:}"
            fontSize={11}
            space={220}
          />
          <SvgMath
            x={150}
            y={210}
            math="\text{descontínuas (nunca deriváveis):}"
            fontSize={11}
            space={230}
          />

          {/* Etiquetas clicaveis dos 5 casos no diagrama */}
          {ITEMS.map((item) => {
            const active = item.id === current.id;
            const [vx, vy] = item.vennPos;
            const tone = item.differentiable ? 1 : item.continuous ? 2 : 3;
            return (
              <g
                key={item.id}
                onClick={() => {
                  setFuncId(item.id);
                  setManualZoom(null);
                  play();
                }}
                style={{cursor: 'pointer'}}
              >
                <rect
                  x={vx - 31}
                  y={vy - 12}
                  width={62}
                  height={24}
                  rx={12}
                  fill="var(--mv-paper)"
                  stroke={`var(--mv-tone-${tone})`}
                  strokeWidth={active ? 2.6 : 1.2}
                  opacity={active ? 1 : 0.78}
                />
                <SvgMath
                  x={vx}
                  y={vy}
                  math={item.mathLabel}
                  tone={tone}
                  fontSize={active ? 13 : 12}
                  space={60}
                />
              </g>
            );
          })}

          {/* PAINEL DIREITO: Lupa centrada em (0, f(0)) */}
          <rect
            x={LENS_X}
            y={LENS_Y}
            width={LENS_W}
            height={LENS_H}
            rx={10}
            fill="none"
            stroke="var(--ifm-color-emphasis-400)"
            strokeWidth={1.6}
          />

          <g clipPath="url(#dch-lens-clip)">
            {/* Cruz central da lupa passando por (0, f(0)) */}
            <line
              x1={LENS_X}
              y1={LENS_CY}
              x2={LENS_X + LENS_W}
              y2={LENS_CY}
              stroke="var(--ifm-color-emphasis-300)"
              strokeDasharray="3 3"
            />
            <line
              x1={LENS_CX}
              y1={LENS_Y}
              x2={LENS_CX}
              y2={LENS_Y + LENS_H}
              stroke="var(--ifm-color-emphasis-300)"
              strokeDasharray="3 3"
            />

            {/* Traco da funcao sob zoom */}
            {current.id === 'cbrt' ? (
              <>
                <path
                  d={buildBranch(
                    (uVal) => -Math.pow(-uVal, 1 / 3),
                    -radius,
                    -radius * 0.0005,
                    60,
                  )}
                  fill="none"
                  stroke="var(--mv-tone-2)"
                  strokeWidth={3}
                />
                <path
                  d={buildBranch(
                    (uVal) => Math.pow(uVal, 1 / 3),
                    radius * 0.0005,
                    radius,
                    60,
                  )}
                  fill="none"
                  stroke="var(--mv-tone-2)"
                  strokeWidth={3}
                />
              </>
            ) : current.id === 'jump' ? (
              <>
                <path
                  d={buildBranch(current.evalLeft, -radius, -radius * 0.005, 40)}
                  fill="none"
                  stroke="var(--mv-tone-3)"
                  strokeWidth={3}
                />
                <path
                  d={buildBranch(current.evalRight, 0, radius, 40)}
                  fill="none"
                  stroke="var(--mv-tone-3)"
                  strokeWidth={3}
                />
                <circle
                  cx={lx(0)}
                  cy={ly(current.leftLimit)}
                  r={5.5}
                  fill="var(--mv-paper)"
                  stroke="var(--mv-tone-3)"
                  strokeWidth={2.2}
                />
              </>
            ) : (
              <>
                <path
                  d={buildBranch(current.evalLeft, -radius, 0, 45)}
                  fill="none"
                  stroke={
                    current.differentiable ? 'var(--mv-tone-1)' : 'var(--mv-tone-2)'
                  }
                  strokeWidth={3}
                />
                <path
                  d={buildBranch(current.evalRight, 0, radius, 45)}
                  fill="none"
                  stroke={
                    current.differentiable ? 'var(--mv-tone-1)' : 'var(--mv-tone-2)'
                  }
                  strokeWidth={3}
                />
              </>
            )}

            {/* Ponto central (0, f(0)) */}
            <circle
              cx={LENS_CX}
              cy={LENS_CY}
              r={5.5}
              fill={
                current.differentiable
                  ? 'var(--mv-tone-1)'
                  : current.continuous
                    ? 'var(--mv-tone-2)'
                    : 'var(--mv-tone-3)'
              }
              stroke="var(--mv-paper)"
              strokeWidth={2}
            />

            {leftBranchOutOfLens && (
              <SvgMath
                x={LENS_CX}
                y={LENS_Y + LENS_H - 18}
                math="\downarrow\ \text{ramo esq. ficou em } y \approx -0{,}3"
                tone={3}
                fontSize={12}
                halo
                space={240}
              />
            )}
          </g>

          <SvgMath
            x={LENS_X + 10}
            y={LENS_Y + 16}
            math={`\\text{Lupa } ${mathNumber(zoom, 1)}\\times`}
            anchor="start"
            fontSize={13}
            halo
            space={130}
          />
          <SvgMath
            x={LENS_CX}
            y={H - 14}
            math={`x \\in [${mathNumber(-radius, 2)};\\ ${mathNumber(radius, 2)}]`}
            anchor="middle"
            fontSize={12}
            space={240}
          />
        </svg>
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Zoom na vizinhança de <Formula math="x = 0" /> (atual:{' '}
            <Formula math={`${mathNumber(zoom, 1)}\\times`} />)
          </span>
          <input
            type="range"
            min={1}
            max={25}
            step={0.5}
            value={zoom}
            onChange={(e) => {
              stop();
              setManualZoom(Number(e.target.value));
            }}
          />
        </label>
      </div>

      <div className={shared.buttons}>
        <button
          type="button"
          onClick={() => {
            setManualZoom(null);
            play();
          }}
        >
          Ver de novo
        </button>
      </div>

      <div className={shared.readout}>
        <p>
          <strong>Ponte algébrica</strong> (para passo{' '}
          <Formula math={`\\Delta x = -${mathNumber(stepDx, 3)}`} /> à esquerda e{' '}
          <Formula math={`+${mathNumber(stepDx, 3)}`} /> à direita):
        </p>
        <div className={shared.formula}>
          <Formula
            math={`\\Delta y = \\frac{\\Delta y}{\\Delta x} \\times \\Delta x \\quad\\Longrightarrow\\quad \\text{esq.: } ${mathNumber(dyLeft, 3)} = (${mathNumber(qLeft, 2)}) \\times (${mathNumber(-stepDx, 3)}), \\quad \\text{dir.: } ${mathNumber(dyRight, 3)} = (${mathNumber(qRight, 2)}) \\times (${mathNumber(stepDx, 3)})`}
          />
        </div>
        <p>
          <strong>Contínua em 0?</strong> {current.continuous ? 'Sim' : 'Não'} |{' '}
          <strong>Derivável em 0?</strong>{' '}
          {current.differentiable ? 'Sim' : 'Não'}. {current.note}
        </p>
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
