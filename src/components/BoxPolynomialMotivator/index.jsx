import React, {useState} from 'react';
import shared from '../mathviz/explorer.module.css';
import Formula, {mathNumber} from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import useAnimation, {stage, fmt} from '../mathviz/useAnimation';

const X_OPT = (50 - Math.sqrt(700)) / 6; // ~ 3.923748

function volume(x) {
  return 4 * x * x * x - 100 * x * x + 600 * x;
}

function dVolume(x) {
  return 12 * x * x - 200 * x + 600;
}

function clipTangentSegment(x0, y0, m, xMin, xMax, yMin, yMax, halfSpan) {
  let sMin = Math.max(-halfSpan, xMin - x0);
  let sMax = Math.min(halfSpan, xMax - x0);
  if (Math.abs(m) > 1e-9) {
    const sy1 = (yMin - y0) / m;
    const sy2 = (yMax - y0) / m;
    const lo = Math.min(sy1, sy2);
    const hi = Math.max(sy1, sy2);
    sMin = Math.max(sMin, lo);
    sMax = Math.min(sMax, hi);
  }
  if (sMin > sMax) {
    return [
      [x0, y0],
      [x0, y0],
    ];
  }
  return [
    [x0 + sMin, y0 + m * sMin],
    [x0 + sMax, y0 + m * sMax],
  ];
}

export default function BoxPolynomialMotivator({
  mode = 'question',
  initial = 3,
  caption,
}) {
  // No modo resolvido, um corte inicial perto do topo vira a raiz exata de V'(x) = 0:
  // em x = 3,92 arredondado, V'(3,92) = 0,4 e a tangente não seria horizontal.
  const [xUser, setXUser] = useState(
    mode === 'solved' && Math.abs(initial - X_OPT) < 0.01 ? X_OPT : initial,
  );
  const {ref, t, playing, play, stop} = useAnimation({duration: 3.2});

  const sCurve = stage(t, 0, 1.3);
  const sBox = stage(t, 0.9, 2.1);
  const sTan = stage(t, 1.9, 3.0);

  const x = xUser;
  const vx = volume(x);
  const mv = dVolume(x);
  const atTop = Math.abs(x - X_OPT) < 1e-9;
  const xs = atTop ? mathNumber(x, 3) : mathNumber(x, 2);
  const lenL = 30 - 2 * x;
  const lenW = 20 - 2 * x;

  // SVG esquerdo: chapa 30 x 20 e caixa dobrada
  const scaleSheet = 4.4;
  const sw = 30 * scaleSheet; // 132
  const sh = 20 * scaleSheet; // 88
  const sx0 = 130 - sw / 2; // 64
  const sy0 = 24;
  const cut = x * scaleSheet * (0.25 + 0.75 * sBox);

  // Caixa 3D em projecao cavaleira
  const k3 = 4.1;
  const wFront = lenL * k3;
  const dxDepth = lenW * k3 * 0.38;
  const dyDepth = -lenW * k3 * 0.25;
  const hBox = x * k3 * sBox;
  const bx0 = 130 - (wFront + dxDepth) / 2;
  const by0 = 220;

  // Vertices da base inferior: B0(frente-esq), B1(frente-dir), B2(tras-dir), B3(tras-esq)
  const b0 = [bx0, by0];
  const b1 = [bx0 + wFront, by0];
  const b2 = [bx0 + wFront + dxDepth, by0 + dyDepth];
  const b3 = [bx0 + dxDepth, by0 + dyDepth];
  // Vertices do topo aberto
  const t0 = [b0[0], b0[1] - hBox];
  const t1 = [b1[0], b1[1] - hBox];
  const t2 = [b2[0], b2[1] - hBox];
  const t3 = [b3[0], b3[1] - hBox];

  const poly = (pts) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

  // SVG direito: grafico de V(x) em [0, 10]
  const padL = 50;
  const padR = 18;
  const padT = 22;
  const padB = 34;
  const plotW = 380 - padL - padR; // 312
  const plotH = 250 - padT - padB; // 194
  const vMin = -100;
  const vMax = 1200;

  const px = (u) => padL + (u / 10) * plotW;
  const py = (v) => padT + ((vMax - v) / (vMax - vMin)) * plotH;

  const maxDrawX = 10 * sCurve;
  const curvePts = [];
  const steps = 100;
  for (let i = 0; i <= steps; i += 1) {
    const u = (maxDrawX * i) / steps;
    curvePts.push(`${i === 0 ? 'M' : 'L'} ${px(u).toFixed(2)} ${py(volume(u)).toFixed(2)}`);
  }
  const curvePath = curvePts.join(' ');

  const [[tx1, ty1], [tx2, ty2]] = clipTangentSegment(
    x,
    vx,
    mv,
    0,
    10,
    -70,
    1180,
    1.9,
  );
  const tanTone = mv >= -1e-6 ? 3 : 2;
  const tanColor = `var(--mv-tone-${tanTone})`;

  const vOpt = volume(X_OPT);

  const handleChangeX = (val) => {
    stop();
    setXUser(val);
  };

  const presetStyle = (target) =>
    Math.abs(x - target) < 0.03
      ? {
          borderColor: 'var(--mv-tone-1)',
          fontWeight: 600,
          background: 'var(--ifm-color-emphasis-200)',
        }
      : undefined;

  return (
    <div className={shared.wrapper} data-explorer="box-polynomial-motivator">
      <figure ref={ref}>
        <div className={shared.plots}>
          <svg
            viewBox="0 0 260 250"
            style={{width: '100%', height: 'auto', display: 'block'}}
            role="img"
            aria-label="Chapa de 30 por 20 centímetros com cortes de lado x nos quatro cantos e caixa dobrada"
          >
            {/* Chapa base */}
            <rect
              x={sx0}
              y={sy0}
              width={sw}
              height={sh}
              fill="var(--mv-tone-1)"
              fillOpacity={0.11}
              stroke="var(--mv-tone-1)"
              strokeWidth={1.6}
            />
            {/* Linhas internas de dobra */}
            <rect
              x={sx0 + cut}
              y={sy0 + cut}
              width={Math.max(0, sw - 2 * cut)}
              height={Math.max(0, sh - 2 * cut)}
              fill="var(--mv-tone-1)"
              fillOpacity={0.08}
              stroke="var(--mv-tone-1)"
              strokeWidth={1.2}
              strokeDasharray="4 3"
            />
            {/* Quatro cantos cortados */}
            {[
              [sx0, sy0],
              [sx0 + sw - cut, sy0],
              [sx0, sy0 + sh - cut],
              [sx0 + sw - cut, sy0 + sh - cut],
            ].map(([cx, cy], idx) => (
              <rect
                key={idx}
                x={cx}
                y={cy}
                width={cut}
                height={cut}
                fill="var(--mv-tone-2)"
                fillOpacity={0.28}
                stroke="var(--mv-tone-2)"
                strokeWidth={1.3}
                strokeDasharray="3 2"
              />
            ))}

            <SvgMath x={130} y={11} math="30\text{ cm}" fontSize={13} />
            <SvgMath x={sx0 - 8} y={sy0 + sh / 2} math="20" anchor="end" fontSize={13} space={52} />
            <SvgMath
              x={sx0 + sw + 7}
              y={sy0 + Math.max(cut / 2, 8)}
              math="x"
              anchor="start"
              tone={2}
              fontSize={13}
              space={45}
            />

            {/* Caixa 3D montada */}
            <g opacity={0.2 + 0.8 * sBox}>
              {/* Fundo interno */}
              <polygon
                points={poly([b0, b1, b2, b3])}
                fill="var(--mv-tone-1)"
                fillOpacity={0.14}
                stroke="var(--mv-tone-1)"
                strokeWidth={1}
                strokeDasharray="3 2"
              />
              {/* Parede traseira e esquerda */}
              <polygon
                points={poly([b3, b2, t2, t3])}
                fill="var(--mv-tone-1)"
                fillOpacity={0.1}
                stroke="var(--mv-tone-1)"
                strokeWidth={1.2}
              />
              <polygon
                points={poly([b0, b3, t3, t0])}
                fill="var(--mv-tone-1)"
                fillOpacity={0.16}
                stroke="var(--mv-tone-1)"
                strokeWidth={1.2}
              />
              {/* Parede frontal e direita */}
              <polygon
                points={poly([b0, b1, t1, t0])}
                fill="var(--mv-tone-1)"
                fillOpacity={0.22}
                stroke="var(--mv-tone-1)"
                strokeWidth={1.6}
              />
              <polygon
                points={poly([b1, b2, t2, t1])}
                fill="var(--mv-tone-1)"
                fillOpacity={0.3}
                stroke="var(--mv-tone-1)"
                strokeWidth={1.6}
              />
            </g>

            <SvgMath
              x={130}
              y={238}
              math={`\\text{caixa: } ${mathNumber(lenL, 1)} \\times ${mathNumber(lenW, 1)} \\times ${mathNumber(x, 1)}\\text{ cm}`}
              fontSize={12}
              space={250}
            />
          </svg>

          <svg
            viewBox="0 0 380 250"
            style={{width: '100%', height: 'auto', display: 'block'}}
            role="img"
            aria-label="Gráfico do volume V(x) em função do corte x, com a reta tangente no ponto escolhido"
          >
            {/* Grade */}
            {[300, 600, 900, 1200].map((gv) => (
              <line
                key={gv}
                x1={padL}
                y1={py(gv)}
                x2={380 - padR}
                y2={py(gv)}
                stroke="var(--mv-guide, var(--ifm-color-emphasis-200))"
                strokeWidth={1}
              />
            ))}
            {[2, 4, 6, 8, 10].map((gx) => (
              <line
                key={gx}
                x1={px(gx)}
                y1={padT}
                x2={px(gx)}
                y2={py(0)}
                stroke="var(--mv-guide, var(--ifm-color-emphasis-200))"
                strokeWidth={1}
              />
            ))}

            {/* Eixos */}
            <line
              x1={padL}
              y1={py(0)}
              x2={380 - padR + 4}
              y2={py(0)}
              stroke="var(--ifm-color-emphasis-700)"
              strokeWidth={1.4}
            />
            <line
              x1={padL}
              y1={py(-80)}
              x2={padL}
              y2={padT - 6}
              stroke="var(--ifm-color-emphasis-700)"
              strokeWidth={1.4}
            />

            {/* Rotulos dos eixos */}
            {[2, 4, 6, 8, 10].map((gx) => (
              <SvgMath key={gx} x={px(gx)} y={py(0) + 17} math={String(gx)} fontSize={12} />
            ))}
            {[600, 1200].map((gv) => (
              <SvgMath
                key={gv}
                x={padL - 6}
                y={py(gv)}
                math={String(gv)}
                anchor="end"
                fontSize={12}
                space={44}
              />
            ))}
            <SvgMath x={380 - 6} y={py(0) - 12} math="x" anchor="end" fontSize={13} space={30} />
            <SvgMath x={padL + 10} y={12} math="V(x)" anchor="start" fontSize={13} space={60} />

            {/* Marcacao do maximo no modo resolvido */}
            {mode === 'solved' && (
              <g opacity={sTan}>
                <line
                  x1={px(X_OPT) - 28}
                  y1={py(vOpt)}
                  x2={px(X_OPT) + 28}
                  y2={py(vOpt)}
                  stroke="var(--mv-tone-3)"
                  strokeWidth={1.5}
                  strokeDasharray="3 3"
                />
                <circle
                  cx={px(X_OPT)}
                  cy={py(vOpt)}
                  r={4}
                  fill="var(--mv-paper)"
                  stroke="var(--mv-tone-3)"
                  strokeWidth={1.8}
                />
              </g>
            )}

            {/* Curva V(x) */}
            <path
              d={curvePath}
              fill="none"
              stroke="var(--mv-tone-1)"
              strokeWidth={2.5}
            />

            {/* Linha guia vertical ate o ponto */}
            <line
              x1={px(x)}
              y1={py(0)}
              x2={px(x)}
              y2={py(vx)}
              stroke={tanColor}
              strokeWidth={1.2}
              strokeDasharray="3 3"
              opacity={0.7 * sBox}
            />

            {/* Reta tangente */}
            <line
              x1={px(tx1)}
              y1={py(ty1)}
              x2={px(tx2)}
              y2={py(ty2)}
              stroke={tanColor}
              strokeWidth={2.2}
              strokeDasharray="6 4"
              opacity={sTan}
            />

            {/* Ponto atual */}
            <circle
              cx={px(x)}
              cy={py(vx)}
              r={5}
              fill={tanColor}
              opacity={sBox}
            />

            {/* Placar no canto superior direito livre */}
            <g opacity={sTan}>
              <SvgMath
                x={364}
                y={38}
                math={
                  mode === 'solved'
                    ? atTop
                      ? `V'(${xs}) \\approx 0`
                      : `V'(${xs}) = ${mathNumber(mv, 1)}`
                    : `\\text{inclinação} \\approx ${mathNumber(mv, 1)}`
                }
                anchor="end"
                tone={tanTone}
                fontSize={13}
                space={190}
                halo
              />
            </g>
          </svg>
        </div>
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Corte nos cantos: <strong>x {atTop ? '≈' : '='} {fmt(x, atTop ? 3 : 2)} cm</strong> (domínio entre 0 e 10 cm)
          </span>
          <input
            type="range"
            min="0.5"
            max="9.5"
            step="0.05"
            value={x}
            onChange={(e) => handleChangeX(Number(e.target.value))}
          />
        </label>
      </div>

      <div className={shared.buttons}>
        <button type="button" style={presetStyle(2)} onClick={() => handleChangeX(2)}>
          x = 2 cm (sobe rápido)
        </button>
        <button type="button" style={presetStyle(3)} onClick={() => handleChangeX(3)}>
          x = 3 cm (ainda sobe)
        </button>
        {mode === 'solved' && (
          <button
            type="button"
            style={presetStyle(X_OPT)}
            onClick={() => handleChangeX(X_OPT)}
          >
            x ≈ 3,92 cm (topo)
          </button>
        )}
        <button type="button" style={presetStyle(4)} onClick={() => handleChangeX(4)}>
          x = 4 cm (já desce)
        </button>
        <button type="button" onClick={() => play()} disabled={playing}>
          Ver de novo
        </button>
      </div>

      <div className={shared.readout}>
        <div className={shared.formula}>
          <Formula
            math={`V(${xs}) = 4(${xs})^3 - 100(${xs})^2 + 600(${xs}) ${atTop ? '\\approx' : '='} ${mathNumber(vx, 1)}\\ \\text{cm}^3`}
          />
        </div>
        {mode === 'question' ? (
          <p className={shared.hint}>
            {mv > 0.5
              ? `Em x = ${fmt(x, 2)} cm, a reta tangente sobe (${fmt(mv, 1)} cm³ por cm): aumentar um pouco o corte ainda aumenta o volume. Qual é a fórmula exata dessa inclinação V'(x) para qualquer x, sem abrir (x + h)³ toda vez?`
              : mv < -0.5
                ? `Em x = ${fmt(x, 2)} cm, a reta tangente já desce (${fmt(mv, 1)} cm³ por cm): o corte passou do ponto ótimo e o volume está caindo. Qual é a fórmula exata de V'(x) para achar onde a inclinação zera?`
                : `Perto de x = ${fmt(x, 2)} cm, a reta tangente fica quase horizontal: estamos muito perto do maior volume possível!`}
          </p>
        ) : (
          <div className={shared.formula}>
            <Formula
              math={
                atTop
                  ? `V'(x) = 12x^2 - 200x + 600 \\implies V'(${xs}) \\approx 0\\ \\text{cm}^3/\\text{cm}`
                  : `V'(x) = 12x^2 - 200x + 600 \\implies V'(${xs}) = ${mathNumber(mv, 2)}\\ \\text{cm}^3/\\text{cm}`
              }
            />
          </div>
        )}
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
