import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import useAnimation, {stage} from '../mathviz/useAnimation';
import shared from '../mathviz/explorer.module.css';
import {numTex, igualOuAprox} from '../probabilidade/distribuicoes';

// 12.8 Variância e desvio-padrão: os desvios e os quadrados dos desvios.
//
// Em cima, as barras de p(x) (tom 3) sobre a reta dos valores. Embaixo, uma
// segunda reta com a esperança μ no meio, e, conforme o modo:
//
// - `desvios`: uma seta por valor, de μ até o valor (tom 1 para a direita,
//   tom 2 para a esquerda), cada uma numa linha; o painel mostra que a soma
//   pesada dos desvios dá 0;
// - `quadrados` (padrão): o quadrado de cada desvio, desenhado como quadrado
//   de verdade, com um lado sobre a reta, de μ até o valor (tom 1); depois, o
//   quadrado médio, de área Var(X) e lado σ, tracejado no tom 2, dos dois
//   lados de μ (o lado de cima dos dois é a faixa μ ± σ). Animado: cada
//   segmento de μ até o valor desce e vira o quadrado; o quadrado médio vem
//   no fim.
//
// Com `escala`, o painel ganha deslizantes em a e b e a figura mostra
// Y = aX + b: a reta fica centrada na nova esperança e na mesma escala
// (somar b só troca os números da régua; multiplicar por a estica os lados,
// e as áreas, por a²).

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const W = 520;
const PADX = 22;
const Y_TOPO = 16;
const BASE_BARRAS = 112;
const ALT_BARRAS = 62;
const Y_EIXO = BASE_BARRAS + 34;
const LINHA_SETA = 22;

const FAIXAS_PADRAO = {a: [-2, 2, 0.5], b: [-3, 3, 0.5]};

// junta valores iguais (com a = 0, todos caem no mesmo ponto)
function agrupar(valores, probs, probsTex) {
  const lista = [];
  valores.forEach((v, i) => {
    const achado = lista.find((e) => Math.abs(e.v - v) < 1e-9);
    if (achado) {
      achado.p += probs[i];
      achado.pTex = null;
    } else lista.push({v, p: probs[i], pTex: probsTex ? probsTex[i] : null});
  });
  return lista.sort((x, y) => x.v - y.v);
}

export default function QuadradosDosDesvios({
  distribuicoes,
  inicial = 0,
  modo = 'quadrados',
  escala = false,
  faixas = {},
  nome = 'X',
  explorer = 'quadrados-dos-desvios',
  caption,
}) {
  const [qual, setQual] = useState(inicial);
  const [par, setPar] = useState({a: 1, b: 0});
  const [mexeu, setMexeu] = useState(false);
  const quadrados = modo === 'quadrados';
  const anim = useAnimation({duration: 3.8, autoplay: quadrados && !escala});
  const t = quadrados && !escala && !mexeu ? anim.t : 3.8;

  const d = distribuicoes[qual];
  const a = escala ? par.a : 1;
  const b = escala ? par.b : 0;
  const nomeY = escala ? 'Y' : nome;

  // distribuição original e transformada
  const mu0 = d.valores.reduce((s, v, i) => s + v * d.probs[i], 0);
  const var0 = d.valores.reduce((s, v, i) => s + (v - mu0) ** 2 * d.probs[i], 0);
  const pontos = agrupar(d.valores.map((v) => a * v + b), d.probs, d.probsTex);
  const mu = pontos.reduce((s, e) => s + e.v * e.p, 0);
  const vari = pontos.reduce((s, e) => s + (e.v - mu) ** 2 * e.p, 0);
  const sigma = Math.sqrt(vari);

  // escala fixa: cabe o maior desvio com o maior |a| dos deslizantes
  const [aMin, aMax] = faixas.a ?? FAIXAS_PADRAO.a;
  const fatorMax = escala ? Math.max(Math.abs(aMin), Math.abs(aMax)) : 1;
  const maxDev0 = Math.max(...d.valores.map((v) => Math.abs(v - mu0)));
  const meia = maxDev0 * fatorMax * 1.12;
  const u = (W - 2 * PADX) / (2 * meia);
  const X = (v) => W / 2 + (v - mu) * u;
  const maxQuadrado = maxDev0 * fatorMax * u;

  const altura = quadrados ? Y_EIXO + maxQuadrado + 22 : Y_EIXO + 18 + pontos.length * LINHA_SETA;

  // barras
  const pMax = Math.max(...pontos.map((e) => e.p));
  const larguraBarra = (() => {
    let menor = Infinity;
    for (let i = 1; i < pontos.length; i += 1) menor = Math.min(menor, (pontos[i].v - pontos[i - 1].v) * u);
    return Math.max(4, Math.min(26, Number.isFinite(menor) ? menor * 0.55 : 26));
  })();
  const pTexDe = (e) => e.pTex ?? numTex(e.p, 3);
  const vTex = (v) => numTex(v, 2);

  // animação: o segmento de μ até o valor desce e vira o quadrado; no fim, o quadrado médio
  const desce = stage(t, 0.3, 2.3);
  const medio = stage(t, 2.6, 3.6);

  const mudar = (k, v) => {
    setMexeu(true);
    setPar((velho) => ({...velho, [k]: v}));
  };

  const somaDesvios = pontos.reduce((s, e) => s + e.p * (e.v - mu), 0);

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}} ref={anim.ref}>
        <svg
          viewBox={`0 0 ${W} ${altura}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={
            quadrados
              ? 'Barras da distribuição e, embaixo, o quadrado de cada desvio em relação à esperança, com o quadrado médio de lado sigma tracejado.'
              : 'Barras da distribuição e, embaixo, uma seta da esperança até cada valor.'
          }
        >
          {/* esperança: linha tracejada atravessando a figura */}
          <line x1={X(mu)} x2={X(mu)} y1={Y_TOPO + 12} y2={altura - 4} stroke={INK} strokeWidth={1.2} strokeDasharray="5 4" />
          <SvgMath x={X(mu)} y={Y_TOPO} math={`\\mu = \\mathbb{E}[${nomeY}] ${igualOuAprox(mu, 3)} ${numTex(mu, 3)}`} fontSize={13} halo space={220} />

          {/* barras de p(x) */}
          <line x1={PADX - 8} x2={W - PADX + 8} y1={BASE_BARRAS} y2={BASE_BARRAS} stroke={INK} />
          {pontos.map((e) => {
            const h = (e.p / pMax) * ALT_BARRAS;
            return (
              <g key={`b${e.v}`}>
                <rect x={X(e.v) - larguraBarra / 2} y={BASE_BARRAS - h} width={larguraBarra} height={h} fill={tone(3)} opacity={0.85} />
                <SvgMath x={X(e.v)} y={BASE_BARRAS - h - 10} math={pTexDe(e)} fontSize={11} halo space={60} />
                <SvgMath x={X(e.v)} y={BASE_BARRAS + 13} math={vTex(e.v)} fontSize={12} halo space={60} />
              </g>
            );
          })}

          {/* reta dos desvios */}
          <line x1={PADX - 8} x2={W - PADX + 8} y1={Y_EIXO} y2={Y_EIXO} stroke={INK} />

          {!quadrados &&
            pontos.map((e, i) => {
              const y = Y_EIXO + 18 + i * LINHA_SETA;
              const dv = e.v - mu;
              const cor = dv >= 0 ? tone(1) : tone(2);
              const x1 = X(e.v);
              const x0 = X(mu);
              if (Math.abs(dv) < 1e-9) {
                return (
                  <g key={`s${i}`}>
                    <circle cx={x0} cy={y} r={3.5} fill={INK} />
                    <SvgMath x={x0 + 8} y={y} anchor="start" math="0" fontSize={12} halo space={50} />
                  </g>
                );
              }
              const dir = dv > 0 ? 1 : -1;
              return (
                <g key={`s${i}`}>
                  <line x1={x0} x2={x1 - dir * 6} y1={y} y2={y} stroke={cor} strokeWidth={2.4} />
                  <path d={`M ${x1} ${y} L ${x1 - dir * 9} ${y - 5} L ${x1 - dir * 9} ${y + 5} Z`} fill={cor} />
                  <line x1={x1} x2={x1} y1={Y_EIXO} y2={y} stroke={cor} strokeWidth={0.8} strokeDasharray="2 3" opacity={0.7} />
                  <SvgMath
                    x={x1 + dir * 6}
                    y={y}
                    anchor={dv > 0 ? 'start' : 'end'}
                    math={`${dv > 0 ? '+' : ''}${numTex(dv, 2)}`}
                    fontSize={12}
                    tone={dv > 0 ? 1 : 2}
                    halo
                    space={70}
                  />
                </g>
              );
            })}

          {quadrados &&
            pontos.map((e, i) => {
              const dv = e.v - mu;
              const lado = Math.abs(dv) * u;
              if (lado < 0.5) return null;
              const x = dv > 0 ? X(mu) : X(mu) - lado;
              const h = lado * desce;
              const area = dv * dv;
              return (
                <g key={`q${i}`}>
                  <rect x={x} y={Y_EIXO} width={lado} height={h} fill={tone(1)} fillOpacity={0.07} stroke={tone(1)} strokeWidth={1.6} />
                  {desce > 0.98 && lado >= 26 && (
                    <SvgMath
                      x={dv > 0 ? X(mu) + lado - 4 : X(mu) - lado + 4}
                      y={Y_EIXO + lado - 10}
                      anchor={dv > 0 ? 'end' : 'start'}
                      math={numTex(area, 2)}
                      fontSize={11}
                      tone={1}
                      halo
                      space={70}
                    />
                  )}
                </g>
              );
            })}

          {quadrados && medio > 0 && sigma > 1e-9 && (
            <g opacity={medio}>
              <line x1={X(mu - sigma)} x2={X(mu + sigma)} y1={Y_EIXO} y2={Y_EIXO} stroke={tone(2)} strokeWidth={4} />
              {[-1, 1].map((s) => {
                const lado = sigma * u * medio;
                return (
                  <rect
                    key={`m${s}`}
                    x={s > 0 ? X(mu) : X(mu) - lado}
                    y={Y_EIXO}
                    width={lado}
                    height={lado}
                    fill="none"
                    stroke={tone(2)}
                    strokeWidth={2.2}
                    strokeDasharray="6 4"
                  />
                );
              })}
              {medio > 0.98 && (
                <>
                  <SvgMath
                    x={X(mu) - (sigma * u) / 2}
                    y={Y_EIXO + sigma * u + 11}
                    math={`\\sigma^2 ${igualOuAprox(vari, 2)} ${numTex(vari, 2)}`}
                    fontSize={12}
                    tone={2}
                    halo
                    space={110}
                  />
                  <SvgMath
                    x={X(mu) + (sigma * u) / 2}
                    y={Y_EIXO + sigma * u + 11}
                    math={`\\sigma ${igualOuAprox(sigma, 2)} ${numTex(sigma, 2)}`}
                    fontSize={12}
                    tone={2}
                    halo
                    space={110}
                  />
                </>
              )}
            </g>
          )}
        </svg>
        <p className={shared.legend} style={{textAlign: 'center', margin: '0.4rem 0 0'}}>
          <span style={{color: tone(3)}}>▮</span> <Formula math={`p(x)`} />
          {quadrados ? (
            <>
              {' '}&nbsp; <span style={{color: tone(1)}}>□</span> quadrado do desvio, <Formula math="(x - \mu)^2" />
              {' '}&nbsp; <span style={{color: tone(2)}}>┅</span> quadrado médio: área <Formula math="\sigma^2" />, lado <Formula math="\sigma" />
            </>
          ) : (
            <>
              {' '}&nbsp; <span style={{color: tone(1)}}>→</span> desvio positivo &nbsp; <span style={{color: tone(2)}}>←</span> desvio negativo
            </>
          )}
        </p>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        {!escala && (
          <div style={{overflowX: 'auto'}}>
            <table style={{margin: 0, fontSize: '0.9rem'}}>
              <thead>
                <tr>
                  <th><Formula math="x" /></th>
                  <th><Formula math="p(x)" /></th>
                  <th><Formula math="x - \mu" /></th>
                  <th>{quadrados ? <Formula math="(x - \mu)^2" /> : <Formula math="p(x)\,(x - \mu)" />}</th>
                </tr>
              </thead>
              <tbody>
                {pontos.map((e) => (
                  <tr key={`l${e.v}`}>
                    <td><Formula math={vTex(e.v)} /></td>
                    <td><Formula math={pTexDe(e)} /></td>
                    <td><Formula math={numTex(e.v - mu, 2)} /></td>
                    <td>{quadrados ? <Formula math={numTex((e.v - mu) ** 2, 4)} /> : <Formula math={numTex(e.p * (e.v - mu), 4)} />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!quadrados && (
          <p className={shared.formula}>
            <Formula math={`\\mathbb{E}[${nome} - \\mu] = \\sum_x p(x)\\,(x - \\mu) = ${numTex(Math.abs(somaDesvios) < 1e-9 ? 0 : somaDesvios, 4)}`} />
          </p>
        )}
        {quadrados && !escala && (
          <>
            <p className={shared.formula}>
              <Formula math={`\\operatorname{Var}(${nome}) = \\sum_x p(x)\\,(x - \\mu)^2 ${igualOuAprox(vari, 4)} ${numTex(vari, 4)}`} />
            </p>
            <p className={shared.formula} style={{color: tone(2)}}>
              <Formula math={`\\sigma = \\sqrt{\\operatorname{Var}(${nome})} ${igualOuAprox(sigma, 4)} ${numTex(sigma, 4)}`} />
            </p>
          </>
        )}
        {escala && (
          <>
            <p className={shared.formula}>
              <Formula math={`Y = ${numTex(a, 2)}\\,${nome} ${b < 0 ? '-' : '+'} ${numTex(Math.abs(b), 2)}`} />
            </p>
            <p className={shared.formula}>
              <Formula math={`\\mathbb{E}[Y] = ${numTex(a, 2)} \\times ${numTex(mu0, 4)} ${b < 0 ? '-' : '+'} ${numTex(Math.abs(b), 2)} ${igualOuAprox(mu, 4)} ${numTex(mu, 4)}`} />
            </p>
            <p className={shared.formula}>
              <Formula math={`\\operatorname{Var}(Y) = (${numTex(a, 2)})^2 \\times ${numTex(var0, 4)} ${igualOuAprox(vari, 4)} ${numTex(vari, 4)}`} />
            </p>
            <p className={shared.formula} style={{color: tone(2)}}>
              <Formula math={`\\sigma_Y = \\lvert ${numTex(a, 2)} \\rvert \\times ${numTex(Math.sqrt(var0), 4)} ${igualOuAprox(sigma, 4)} ${numTex(sigma, 4)}`} />
            </p>
          </>
        )}
      </div>

      {escala && (
        <div className={shared.controls}>
          {['a', 'b'].map((k) => {
            const [mn, mx, ps] = faixas[k] ?? FAIXAS_PADRAO[k];
            return (
              <label key={k} className={shared.control}>
                <span>
                  <Formula math={`${k} = ${numTex(par[k], 2)}`} />
                </span>
                <input
                  type="range"
                  min={mn}
                  max={mx}
                  step={ps}
                  value={par[k]}
                  onChange={(ev) => mudar(k, Number(ev.target.value))}
                  aria-label={`parâmetro ${k}`}
                />
              </label>
            );
          })}
        </div>
      )}

      {(distribuicoes.length > 1 || (quadrados && !escala)) && (
        <div className={shared.buttons}>
          {distribuicoes.length > 1 &&
            distribuicoes.map((dd, i) => (
              <button
                key={dd.botao}
                type="button"
                aria-pressed={qual === i}
                onClick={() => {
                  setQual(i);
                  if (quadrados && !escala) {
                    setMexeu(false);
                    anim.play();
                  }
                }}
                style={qual === i ? {borderColor: tone(1), fontWeight: 700} : undefined}
              >
                {dd.botao}
              </button>
            ))}
          {quadrados && !escala && (
            <button
              type="button"
              onClick={() => {
                setMexeu(false);
                anim.play();
              }}
            >
              Ver de novo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
