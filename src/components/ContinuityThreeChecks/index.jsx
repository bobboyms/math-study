import React, {useId, useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation from '../mathviz/useAnimation';
import styles from './styles.module.css';

// Explorador das tres condicoes da continuidade e dos tipos de descontinuidade
// (licao 9.5):
// - mode="checks" (padrao): 5 casos em x = 2 ((1) Continua, (2) Buraco sem f(2),
//   (3) Buraco com ponto deslocado, (4) Salto, (5) Assintota vertical).
// - mode="domain": 3 casos sobre intervalos e familias ((1) Ponta de intervalo
//   com raiz de x, (2) 1/x no dominio contra [-1, 1], (3) Bico continuo |x|).

const CHECK_CASES = [
  {
    id: 'continuous',
    button: '1. Contínua',
    a: 2,
    xRange: [-0.5, 4.5],
    xTicks: [1, 2, 3, 4],
    formulaTex: 'f(x) = x + 2',
    yRange: [-0.5, 8],
    yTicks: [2, 4, 6],
    // A reta passa por (0, 2): sem o número 2, que ela cobriria
    yLabelSkip: [2],
    evalLeft: (x) => x + 2,
    evalRight: (x) => x + 2,
    questionsTex: [
      '1.\\ f(2)\\ \\text{existe?}',
      '2.\\ \\lim_{x \\to 2} f(x)\\ \\text{existe?}',
      '3.\\ \\lim_{x \\to 2} f(x) = f(2)\\text{?}',
    ],
    checks: [
      {ok: true, detailTex: 'f(2) = 4', note: 'O número 2 pertence ao domínio.'},
      {ok: true, detailTex: '\\lim_{x \\to 2} f(x) = 4', note: 'Esquerda e direita chegam a 4.'},
      {ok: true, detailTex: '4 = 4', note: 'O limite coincide com o valor no ponto.'},
    ],
    continuous: true,
    verdictTitle: 'Contínua em x = 2.',
    verdictBody: 'As três condições valem ao mesmo tempo: o traço atravessa (2, 4) sem interrupção.',
  },
  {
    id: 'hole-missing',
    button: '2. Buraco sem valor',
    a: 2,
    xRange: [-0.5, 4.5],
    xTicks: [1, 2, 3, 4],
    formulaTex: 'f(x) = \\dfrac{x^2 - 4}{x - 2}',
    yRange: [-0.5, 8],
    yTicks: [2, 4, 6],
    // A reta passa por (0, 2): sem o número 2, que ela cobriria
    yLabelSkip: [2],
    evalLeft: (x) => x + 2,
    evalRight: (x) => x + 2,
    questionsTex: [
      '1.\\ f(2)\\ \\text{existe?}',
      '2.\\ \\lim_{x \\to 2} f(x)\\ \\text{existe?}',
      '3.\\ \\lim_{x \\to 2} f(x) = f(2)\\text{?}',
    ],
    checks: [
      {ok: false, detailTex: 'f(2)\\ \\text{não existe}', note: 'O denominador zera em x = 2.'},
      {ok: true, detailTex: '\\lim_{x \\to 2} f(x) = 4', note: 'Para x ≠ 2, vale x + 2 e os dois lados vão a 4.'},
      {ok: false, detailTex: '\\text{sem } f(2)\\text{ para igualar}', note: 'Não há valor no ponto para comparar ao limite.'},
    ],
    continuous: false,
    verdictTitle: 'Descontinuidade removível (buraco): falhou na 1ª condição.',
    verdictBody: 'O limite existe e vale 4, mas falta o ponto (2, 4) no gráfico.',
  },
  {
    id: 'hole-displaced',
    button: '3. Ponto deslocado',
    a: 2,
    xRange: [-0.5, 4.5],
    xTicks: [1, 2, 3, 4],
    formulaTex: 'f(x) = \\begin{cases} \\dfrac{x^2 - 4}{x - 2}, & x \\neq 2 \\\\[4pt] 7, & x = 2 \\end{cases}',
    yRange: [-0.5, 8],
    yTicks: [2, 4, 7],
    // A reta passa por (0, 2): sem o número 2, que ela cobriria
    yLabelSkip: [2],
    evalLeft: (x) => x + 2,
    evalRight: (x) => x + 2,
    questionsTex: [
      '1.\\ f(2)\\ \\text{existe?}',
      '2.\\ \\lim_{x \\to 2} f(x)\\ \\text{existe?}',
      '3.\\ \\lim_{x \\to 2} f(x) = f(2)\\text{?}',
    ],
    checks: [
      {ok: true, detailTex: 'f(2) = 7', note: 'A segunda linha define valor em x = 2.'},
      {ok: true, detailTex: '\\lim_{x \\to 2} f(x) = 4', note: 'Perto de 2 (com x ≠ 2), os dois lados chegam a 4.'},
      {ok: false, detailTex: '4 \\neq 7', note: 'O limite e o valor existem, mas discordam.'},
    ],
    continuous: false,
    verdictTitle: 'Descontinuidade removível (ponto deslocado): falhou só na 3ª condição.',
    verdictBody: 'O buraco foi tampado na altura errada (7 em vez de 4).',
  },
  {
    id: 'jump',
    button: '4. Salto',
    a: 2,
    xRange: [-0.5, 4.5],
    xTicks: [1, 2, 3, 4],
    formulaTex: 'f(x) = \\begin{cases} x + 1, & x \\le 2 \\\\[2pt] 6 - x, & x > 2 \\end{cases}',
    yRange: [-0.5, 8],
    yTicks: [2, 3, 4, 6],
    evalLeft: (x) => x + 1,
    evalRight: (x) => 6 - x,
    questionsTex: [
      '1.\\ f(2)\\ \\text{existe?}',
      '2.\\ \\lim_{x \\to 2} f(x)\\ \\text{existe?}',
      '3.\\ \\lim_{x \\to 2} f(x) = f(2)\\text{?}',
    ],
    checks: [
      {ok: true, detailTex: 'f(2) = 3', note: 'Pela primeira linha, f(2) = 2 + 1 = 3.'},
      {ok: false, detailTex: '3 \\neq 4\\ (\\text{não existe})', note: 'Pela esquerda vai a 3; pela direita vai a 4.'},
      {ok: false, detailTex: '\\text{sem limite bilateral}', note: 'Como o limite não existe, não há igualdade.'},
    ],
    continuous: false,
    verdictTitle: 'Descontinuidade de salto: falhou na 2ª condição.',
    verdictBody: 'Os limites laterais existem, mas chegam a alturas diferentes (degrau de 3 para 4).',
  },
  {
    id: 'asymptote',
    button: '5. Assíntota vertical',
    a: 2,
    xRange: [-0.5, 4.5],
    xTicks: [1, 2, 3, 4],
    formulaTex: 'f(x) = \\dfrac{1}{x - 2}',
    yRange: [-5.5, 5.5],
    yTicks: [-4, -2, 2, 4],
    // Em x = 1 o ramo esquerdo passa logo abaixo do eixo: o número sobe.
    xTicksAbove: [1],
    evalLeft: (x) => 1 / (x - 2),
    evalRight: (x) => 1 / (x - 2),
    questionsTex: [
      '1.\\ f(2)\\ \\text{existe?}',
      '2.\\ \\lim_{x \\to 2} f(x)\\ \\text{existe?}',
      '3.\\ \\lim_{x \\to 2} f(x) = f(2)\\text{?}',
    ],
    checks: [
      {ok: false, detailTex: 'f(2)\\ \\text{não existe}', note: 'O denominador zera em x = 2.'},
      {ok: false, detailTex: '-\\infty\\ \\text{e}\\ {+\\infty}', note: 'A curva dispara sem se aproximar de um número.'},
      {ok: false, detailTex: '\\text{nenhum dos dois existe}', note: 'Nem f(2) nem o limite existem como números.'},
    ],
    continuous: false,
    verdictTitle: 'Descontinuidade infinita (assíntota vertical): falharam a 1ª e a 2ª.',
    verdictBody: 'Pela esquerda desce para −∞ e pela direita sobe para +∞.',
  },
];

const DOMAIN_CASES = [
  {
    id: 'sqrt-end',
    button: '1. Ponta: √x em [0, +∞[',
    a: 0,
    xRange: [-1, 4.2],
    xTicks: [-1, 1, 2, 3, 4],
    formulaTex: 'f(x) = \\sqrt{x} \\quad \\text{na ponta } x = 0',
    yRange: [-0.5, 2.5],
    yTicks: [1, 2],
    evalLeft: null,
    evalRight: (x) => Math.sqrt(Math.max(0, x)),
    questionsTex: [
      '1.\\ f(0)\\ \\text{existe?}',
      '2.\\ \\lim_{x \\to 0^{+}} \\sqrt{x}\\ \\text{existe?}',
      '3.\\ \\lim_{x \\to 0^{+}} \\sqrt{x} = f(0)\\text{?}',
    ],
    checks: [
      {ok: true, detailTex: 'f(0) = 0', note: 'A raiz de 0 vale 0.'},
      {ok: true, detailTex: '\\lim_{x \\to 0^{+}} \\sqrt{x} = 0', note: 'Na ponta esquerda do domínio, só faz sentido chegar pela direita.'},
      {ok: true, detailTex: '0 = 0', note: 'O limite lateral coincide com f(0).'},
    ],
    continuous: true,
    verdictTitle: 'Contínua em [0, +∞[.',
    verdictBody: 'Nas pontas de um intervalo fechado, cobra-se apenas o limite do lado que pertence ao intervalo.',
  },
  {
    id: 'inv-domain',
    button: '2. Domínio: 1/x em [-1, 1]',
    a: 0,
    xRange: [-2.2, 2.2],
    xTicks: [-2, -1, 1, 2],
    formulaTex: 'f(x) = \\dfrac{1}{x} \\quad \\text{olhada em } [-1,\\ 1]',
    yRange: [-5.5, 5.5],
    yTicks: [-4, -2, 2, 4],
    // O ramo de 1/x passa perto dos eixos onde ficariam −2 e −1 (no eixo x),
    // −2 e −4 (no eixo y) e o nome
    // y: esses vão para o lado vazio (acima do eixo x, à direita ou à
    // esquerda do eixo y).
    xTicksAbove: [-2, -1],
    yTicksRight: [-4, -2],
    yLabelLeft: true,
    evalLeft: (x) => 1 / x,
    evalRight: (x) => 1 / x,
    questionsTex: [
      '1.\\ \\text{Em } \\,]0,\\ +\\infty[\\text{?}',
      '2.\\ f(0)\\ \\text{existe em } [-1,\\ 1]\\text{?}',
      '3.\\ \\text{Contínua em } [-1,\\ 1]\\text{?}',
    ],
    checks: [
      {ok: true, detailTex: '\\text{contínua}', note: 'Em todo ponto positivo, o denominador não zera e o limite é 1/a.'},
      {ok: false, detailTex: '0 \\notin \\text{domínio}', note: 'O intervalo [-1, 1] inclui x = 0, onde a divisão não existe.'},
      {ok: false, detailTex: '\\text{assíntota em } x = 0', note: 'Falha num ponto do intervalo, logo não é contínua em [-1, 1].'},
    ],
    continuous: false,
    verdictTitle: 'Contínua no domínio, mas descontínua em [-1, 1].',
    verdictBody: 'Dizer que 1/x é contínua em todo o domínio não elimina a assíntota em 0, porque 0 está fora do domínio.',
  },
  {
    id: 'abs-corner',
    button: '3. Bico: |x| em x = 0',
    a: 0,
    xRange: [-2.4, 2.4],
    xTicks: [-2, -1, 1, 2],
    formulaTex: 'f(x) = \\lvert x \\rvert \\quad \\text{em } x = 0',
    yRange: [-0.5, 2.6],
    yTicks: [1, 2],
    evalLeft: (x) => Math.abs(x),
    evalRight: (x) => Math.abs(x),
    questionsTex: [
      '1.\\ f(0)\\ \\text{existe?}',
      '2.\\ \\lim_{x \\to 0} \\lvert x \\rvert\\ \\text{existe?}',
      '3.\\ \\lim_{x \\to 0} \\lvert x \\rvert = f(0)\\text{?}',
    ],
    checks: [
      {ok: true, detailTex: 'f(0) = 0', note: 'O módulo de 0 vale 0.'},
      {ok: true, detailTex: '\\lim_{x \\to 0} \\lvert x \\rvert = 0', note: 'Pela esquerda (−x) e pela direita (x), ambos chegam a 0.'},
      {ok: true, detailTex: '0 = 0', note: 'Limite e valor são iguais.'},
    ],
    continuous: true,
    verdictTitle: 'Contínua em x = 0 (e em toda a reta).',
    verdictBody: 'Bico não é descontinuidade: a direção muda de repente, mas o traço não se rompe.',
  },
];

function buildSegmentPath(fn, a, b, X, Y, steps = 80) {
  if (!fn || b <= a) return '';
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const x = a + ((b - a) * i) / steps;
    const y = fn(x);
    if (Number.isFinite(y)) {
      pts.push(`${X(x).toFixed(1)} ${Y(y).toFixed(1)}`);
    }
  }
  return pts.length > 1 ? `M ${pts.join(' L ')}` : '';
}

export default function ContinuityThreeChecks({
  mode = 'checks',
  initial = 0,
  caption,
}) {
  const list = mode === 'domain' ? DOMAIN_CASES : CHECK_CASES;
  const [idx, setIdx] = useState(initial);
  const clipId = useId().replace(/:/g, '-');
  const duration = 2.4;
  const {ref, t, play, playing} = useAnimation({duration});

  const cur = list[idx] ?? list[0];
  const [xMin, xMax] = cur.xRange;
  const [yMin, yMax] = cur.yRange;
  const a = cur.a;

  const W = 356;
  const H = 258;
  const PL = 44;
  const PR = 22;
  const PT = 22;
  const PB = 34;
  const plotW = W - PL - PR;
  const plotH = H - PT - PB;

  const X = (x) => PL + ((x - xMin) / (xMax - xMin)) * plotW;
  const Y = (y) => PT + plotH - ((y - yMin) / (yMax - yMin)) * plotH;

  const prog = Math.min(1, Math.max(0, t / duration));
  const isAsymptote = cur.id === 'asymptote' || cur.id === 'inv-domain';
  const deltaMin = isAsymptote ? 0.22 : 0.14;
  const deltaSpan = mode === 'domain' ? 1.3 : 1.45;
  const delta = deltaSpan - (deltaSpan - deltaMin) * prog;
  const xL = a - delta;
  const xR = a + delta;
  const yL = cur.evalLeft ? cur.evalLeft(xL) : null;
  const yR = cur.evalRight ? cur.evalRight(xR) : null;

  const leftStop =
    cur.id === 'asymptote' || cur.id === 'inv-domain'
      ? a - 0.18
      : cur.id === 'continuous' || cur.id === 'abs-corner'
        ? a
        : a - 0.07;
  const rightStart =
    cur.id === 'asymptote' || cur.id === 'inv-domain'
      ? a + 0.18
      : cur.id === 'continuous' || cur.id === 'abs-corner' || cur.id === 'sqrt-end'
        ? a
        : a + 0.07;

  return (
    <div className={shared.wrapper} data-explorer="continuity-three-checks">
      <div className={styles.layout}>
        <figure className={styles.figure} ref={ref}>
          <svg
            className={styles.svg}
            viewBox={`0 0 ${W} ${H}`}
            style={{maxWidth: `${W}px`}}
            role="img"
            aria-label={`Gráfico do caso ${cur.button}`}
          >
            <defs>
              <clipPath id={clipId}>
                <rect x={PL} y={PT} width={plotW} height={plotH} />
              </clipPath>
            </defs>

            {cur.xTicks.map((xg) => (
              <line
                key={`gx-${xg}`}
                x1={X(xg)}
                y1={PT}
                x2={X(xg)}
                y2={PT + plotH}
                stroke="var(--ifm-color-emphasis-200)"
                strokeWidth={1}
              />
            ))}
            {cur.yTicks.map((yg) => (
              <line
                key={`gy-${yg}`}
                x1={PL}
                y1={Y(yg)}
                x2={PL + plotW}
                y2={Y(yg)}
                stroke="var(--ifm-color-emphasis-200)"
                strokeWidth={1}
              />
            ))}

            {/* Eixos */}
            <line
              x1={PL}
              y1={Y(0)}
              x2={PL + plotW}
              y2={Y(0)}
              stroke="var(--ifm-color-emphasis-600)"
              strokeWidth={1.4}
            />
            <line
              x1={X(0)}
              y1={PT}
              x2={X(0)}
              y2={PT + plotH}
              stroke="var(--ifm-color-emphasis-600)"
              strokeWidth={1.4}
            />

            {/* Destaque de intervalo em inv-domain */}
            {cur.id === 'inv-domain' && (
              <line
                x1={X(-1)}
                y1={Y(0)}
                x2={X(1)}
                y2={Y(0)}
                stroke="var(--mv-tone-2)"
                strokeWidth={5}
                opacity={0.45}
              />
            )}

            {/* Guia vertical em x = a */}
            {a !== 0 || isAsymptote ? (
              <line
                x1={X(a)}
                y1={PT}
                x2={X(a)}
                y2={PT + plotH}
                stroke={isAsymptote ? 'var(--mv-tone-2)' : 'var(--mv-guide)'}
                strokeWidth={isAsymptote ? 1.8 : 1.2}
                strokeDasharray="5 4"
              />
            ) : null}

            {cur.xTicks.map((xt) => (
              <SvgMath
                key={`xt-${xt}`}
                x={X(xt)}
                y={cur.xTicksAbove?.includes(xt) ? Y(0) - 12 : Y(0) + 15}
                math={String(xt)}
                fontSize={11}
                halo
              />
            ))}
            {/* O nome x fica depois da ponta do eixo: acima dela passam os
                ramos de 1/x e 1/(x - 2) */}
            <SvgMath x={PL + plotW + 5} y={Y(0)} math="x" fontSize={12} anchor="start" />
            <SvgMath
              x={cur.yLabelLeft ? X(0) - 9 : X(0) + 9}
              y={PT + 8}
              math="y"
              fontSize={12}
              anchor={cur.yLabelLeft ? 'end' : 'start'}
            />

            {/* Ramos da funcao recortados */}
            <g clipPath={`url(#${clipId})`}>
              {cur.evalLeft && (
                <path
                  d={buildSegmentPath(cur.evalLeft, xMin, leftStop, X, Y)}
                  fill="none"
                  stroke="var(--mv-tone-1)"
                  strokeWidth={3}
                />
              )}
              {cur.evalRight && (
                <path
                  d={buildSegmentPath(cur.evalRight, rightStart, xMax, X, Y)}
                  fill="none"
                  stroke="var(--mv-tone-1)"
                  strokeWidth={3}
                />
              )}

              {/* Cursores laterais aproximando-se de x = a */}
              {yL !== null && Number.isFinite(yL) && (
                <circle cx={X(xL)} cy={Y(yL)} r={4.2} fill="var(--mv-tone-3)" opacity={0.9} />
              )}
              {yR !== null && Number.isFinite(yR) && (
                <circle cx={X(xR)} cy={Y(yR)} r={4.2} fill="var(--mv-tone-3)" opacity={0.9} />
              )}
            </g>

            {/* Números do eixo y depois das curvas, com halo */}
            {cur.yTicks.filter((yt) => !cur.yLabelSkip?.includes(yt)).map((yt) => {
              const right = cur.yTicksRight?.includes(yt);
              return (
                <SvgMath
                  key={`yt-${yt}`}
                  x={right ? X(0) + 8 : X(0) - 8}
                  y={Y(yt)}
                  math={String(yt)}
                  fontSize={11}
                  anchor={right ? 'start' : 'end'}
                  halo
                />
              );
            })}

            {/* Marcacoes especificas de cada caso */}
            {cur.id === 'continuous' && (
              <>
                <circle cx={X(2)} cy={Y(4)} r={5.2} fill="var(--mv-tone-3)" />
                <SvgMath x={X(2) + 12} y={Y(4) + 16} math="f(2) = 4 = \lim" fontSize={11} tone={3} anchor="start" halo />
              </>
            )}

            {cur.id === 'hole-missing' && (
              <>
                <circle cx={X(2)} cy={Y(4)} r={5.2} fill="var(--mv-paper)" stroke="var(--mv-tone-2)" strokeWidth={2.4} />
                <SvgMath x={X(2) + 12} y={Y(4) + 17} math="\text{buraco em } (2,\ 4)" fontSize={11} tone={2} anchor="start" halo />
              </>
            )}

            {cur.id === 'hole-displaced' && (
              <>
                <circle cx={X(2)} cy={Y(4)} r={5.2} fill="var(--mv-paper)" stroke="var(--mv-tone-1)" strokeWidth={2.3} />
                <circle cx={X(2)} cy={Y(7)} r={5.4} fill="var(--mv-tone-2)" />
                <SvgMath x={X(2) + 12} y={Y(7) + 2} math="f(2) = 7" fontSize={11} tone={2} anchor="start" halo />
                <SvgMath x={X(2) + 12} y={Y(4) + 17} math="\lim = 4" fontSize={11} tone={1} anchor="start" halo />
              </>
            )}

            {cur.id === 'jump' && (
              <>
                <circle cx={X(2)} cy={Y(3)} r={5.2} fill="var(--mv-tone-1)" />
                <circle cx={X(2)} cy={Y(4)} r={5.2} fill="var(--mv-paper)" stroke="var(--mv-tone-2)" strokeWidth={2.4} />
                <SvgMath x={X(2) - 12} y={Y(3) - 13} math="f(2) = 3" fontSize={11} tone={1} anchor="end" halo />
                <SvgMath x={X(2) + 12} y={Y(4) - 12} math="\text{direita} \to 4" fontSize={11} tone={2} anchor="start" halo />
              </>
            )}

            {cur.id === 'asymptote' && (
              <SvgMath x={X(2) - 9} y={PT + 16} math="x = 2" fontSize={11} tone={2} anchor="end" halo />
            )}

            {cur.id === 'sqrt-end' && (
              <>
                <circle cx={X(0)} cy={Y(0)} r={5.2} fill="var(--mv-tone-3)" />
                <SvgMath x={X(0) + 12} y={Y(0) - 17} math="x \to 0^{+}" fontSize={11} tone={3} anchor="start" halo />
              </>
            )}

            {cur.id === 'inv-domain' && (
              <SvgMath x={X(0) + 26} y={PT + 24} math="x = 0\ (\text{assíntota})" fontSize={11} tone={2} anchor="start" halo />
            )}

            {cur.id === 'abs-corner' && (
              <>
                <circle cx={X(0)} cy={Y(0)} r={5.2} fill="var(--mv-tone-3)" />
                <SvgMath x={X(0) + 12} y={Y(0) + 17} math="\text{bico contínuo em } (0,\ 0)" fontSize={11} tone={3} anchor="start" halo />
              </>
            )}
          </svg>
        </figure>

        {/* Painel vivo com as 3 perguntas */}
        <div className={styles.panel} aria-live="polite">
          <div className={styles.formulaHeader}>
            <Formula math={cur.formulaTex} />
          </div>

          <div className={styles.checkList}>
            {cur.checks.map((chk, i) => (
              <div
                key={cur.questionsTex[i]}
                className={`${styles.checkItem} ${chk.ok ? styles.checkPass : styles.checkFail}`}
              >
                <span className={chk.ok ? styles.badgePass : styles.badgeFail}>
                  {chk.ok ? '✓ Vale' : '✗ Falhou'}
                </span>
                <div>
                  <div className={styles.question}>
                    <Formula math={cur.questionsTex[i]} />
                    {'  '}
                    <Formula math={`\\rightarrow\\ ${chk.detailTex}`} />
                  </div>
                  <div className={styles.detail}>{chk.note}</div>
                </div>
              </div>
            ))}
          </div>

          <p className={`${styles.verdict} ${cur.continuous ? styles.verdictPass : styles.verdictFail}`}>
            <span className={cur.continuous ? styles.tone3 : styles.tone2}>{cur.verdictTitle}</span>{' '}
            {cur.verdictBody}
          </p>
        </div>
      </div>

      {caption && <p className={styles.caption}>{caption}</p>}

      <div className={shared.buttons}>
        {list.map((item, j) => (
          <button
            key={item.id}
            type="button"
            className={j === idx ? styles.active : undefined}
            aria-pressed={j === idx}
            onClick={() => {
              setIdx(j);
              play();
            }}
          >
            {item.button}
          </button>
        ))}
        <button type="button" disabled={playing} onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
