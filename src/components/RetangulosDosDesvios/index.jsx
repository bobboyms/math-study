import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import useAnimation, {stage} from '../mathviz/useAnimation';
import shared from '../mathviz/explorer.module.css';
import {numTex, igualOuAprox, marcas} from '../probabilidade/distribuicoes';

// 12.14 Covariância e correlação: os produtos dos desvios como retângulos.
//
// Cada resultado é um ponto (x, y) com a sua chance. A cruz tracejada passa
// pelas esperanças (μX, μY). De lá até cada ponto sai um retângulo, de lados
// x − μX e y − μY (escalas iguais nos dois eixos: a área do desenho é o
// produto). Tom 1 quando o produto é positivo (o ponto está à direita e acima
// ou à esquerda e abaixo), tom 2 quando é negativo. Embaixo, a barra do saldo:
// cada produto pesado pela chance, os positivos para a direita e os
// negativos para a esquerda, e a marca do saldo, que é a covariância.
// Animado: os retângulos crescem da cruz até os pontos, um de cada vez, e o
// saldo vem no fim.
//
// Com `escala`, deslizantes em a e b trocam X por aX + b (sem animação): a
// figura fica centrada nas esperanças, b só troca os números da régua, e a
// estica as larguras (e as áreas) por a, com o sinal de a.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const W = 480;
const PL = 46;
const PR = 16;
const PT = 14;
const P = W - PL - PR;

export default function RetangulosDosDesvios({
  distribuicoes,
  inicial = 0,
  escala = false,
  faixaA = [-2, 2, 0.25],
  faixaB = [-200, 200, 50],
  casas = 2,
  explorer = 'retangulos-dos-desvios',
  caption,
}) {
  const [qual, setQual] = useState(inicial);
  const [par, setPar] = useState({a: 1, b: 0});
  const d = distribuicoes[qual];
  const pts0 = d.pontos;
  const k = pts0.length;
  const DUR = 1 + 0.7 * k + 1.2;
  const anim = useAnimation({duration: DUR, autoplay: !escala});
  const t = escala ? DUR : anim.t;
  const [nx, ny] = d.nomes ?? ['X', 'Y'];
  const a = escala ? par.a : 1;
  const b = escala ? par.b : 0;
  const nomeX = escala ? `${nx}'` : nx;

  const pts = pts0.map((q) => ({...q, x: a * q.x + b}));
  const mx = pts.reduce((s, q) => s + q.p * q.x, 0);
  const my = pts.reduce((s, q) => s + q.p * q.y, 0);
  const prods = pts.map((q) => (q.x - mx) * (q.y - my));
  const cov = pts.reduce((s, q, i) => s + q.p * prods[i], 0);

  // escala fixa (a maior de todos os a dos deslizantes), centrada nas médias
  const mx0 = pts0.reduce((s, q) => s + q.p * q.x, 0);
  const fator = escala ? Math.max(Math.abs(faixaA[0]), Math.abs(faixaA[1])) : 1;
  const dxMax = Math.max(...pts0.map((q) => Math.abs(q.x - mx0))) * fator;
  const dyMax = Math.max(...pts0.map((q) => Math.abs(q.y - my)));
  const meia = Math.max(dxMax, dyMax) * 1.18 || 1;
  const largura = 2 * meia;
  // altura do quadro: só o necessário em y (escalas iguais)
  const meiaY = dyMax * 1.25 || meia * 0.3;
  const u = P / largura;
  const H0 = 2 * meiaY * u;
  const X = (x) => PL + P / 2 + (x - mx) * u;
  const Y = (y) => PT + H0 / 2 - (y - my) * u;
  const yEixo = PT + H0;
  const ticksX = marcas(mx - meia, mx + meia, 6);
  const ticksY = marcas(my - meiaY, my + meiaY, 4);

  // barra do saldo
  const ySaldo = yEixo + 66;
  const pesados = pts.map((q, i) => q.p * prods[i]);
  const somaPos = pesados.filter((v) => v > 0).reduce((s, v) => s + v, 0);
  const somaNeg = pesados.filter((v) => v < 0).reduce((s, v) => s + v, 0);
  const escSaldo = (P / 2 - 10) / (Math.max(somaPos, -somaNeg) || 1);
  const H = ySaldo + 40;
  const fimRet = (i) => stage(t, 1 + 0.7 * i, 1 + 0.7 * i + 0.65);
  const saldo = stage(t, 1 + 0.7 * k, DUR);

  const mudar = (chave, v) => setPar((velho) => ({...velho, [chave]: v}));
  const pTex = (q) => q.pTex ?? numTex(q.p, 3);
  const raio = (q) => 3 + 9 * Math.sqrt(q.p);

  let acumPos = 0;
  let acumNeg = 0;

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}} ref={anim.ref}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="Pontos de uma distribuição de duas variáveis, com um retângulo da cruz das esperanças até cada ponto; a área com sinal é o produto dos desvios."
        >
          {ticksX.map((v) => (
            <g key={`tx${v}`}>
              <line x1={X(v)} x2={X(v)} y1={PT} y2={yEixo} stroke={GRID} strokeWidth={0.7} />
              <SvgMath x={X(v)} y={yEixo + 12} math={numTex(v, casas)} fontSize={11} space={50} />
            </g>
          ))}
          {ticksY.map((v) => (
            <g key={`ty${v}`}>
              <line x1={PL} x2={PL + P} y1={Y(v)} y2={Y(v)} stroke={GRID} strokeWidth={0.7} />
              <SvgMath x={PL - 5} y={Y(v)} anchor="end" math={numTex(v, casas)} fontSize={11} space={44} />
            </g>
          ))}
          <rect x={PL} y={PT} width={P} height={H0} fill="none" stroke={INK} strokeWidth={1} />
          <SvgMath x={PL + P - 4} y={yEixo + 28} anchor="end" math={nomeX} fontSize={13} space={60} />
          <SvgMath x={PL - 40} y={PT + 8} anchor="start" math={ny} fontSize={13} space={30} />

          {/* cruz das esperanças */}
          <line x1={X(mx)} x2={X(mx)} y1={PT} y2={yEixo} stroke={INK} strokeWidth={1.2} strokeDasharray="5 4" />
          <line x1={PL} x2={PL + P} y1={Y(my)} y2={Y(my)} stroke={INK} strokeWidth={1.2} strokeDasharray="5 4" />

          {/* retângulos */}
          {pts.map((q, i) => {
            const f = fimRet(i);
            if (f <= 0) return null;
            const xa = X(mx);
            const ya = Y(my);
            const xb = xa + (X(q.x) - xa) * f;
            const yb = ya + (Y(q.y) - ya) * f;
            const pos = prods[i] > 0;
            const cor = Math.abs(prods[i]) < 1e-12 ? INK : pos ? tone(1) : tone(2);
            return (
              <rect
                key={`r${i}`}
                x={Math.min(xa, xb)}
                y={Math.min(ya, yb)}
                width={Math.abs(xb - xa)}
                height={Math.abs(yb - ya)}
                fill={cor}
                fillOpacity={0.12}
                stroke={cor}
                strokeWidth={1.6}
              />
            );
          })}

          {/* pontos e rótulos */}
          {pts.map((q, i) => {
            const cx = X(q.x);
            const cy = Y(q.y);
            const pos = prods[i] > 0;
            const zero = Math.abs(prods[i]) < 1e-12;
            const f = fimRet(i);
            // rótulo do produto do lado de fora do ponto, longe da cruz
            const sx = q.x >= mx ? 1 : -1;
            const sy = q.y >= my ? 1 : -1;
            const lado = q.rotulo ?? (sx > 0 ? 'end' : 'start');
            return (
              <g key={`p${i}`}>
                <circle cx={cx} cy={cy} r={raio(q)} fill={INK} fillOpacity={0.85} />
                {q.nome && (
                  <SvgMath
                    x={Math.min(PL + P - 62, Math.max(PL + 62, cx))}
                    y={cy - sy * (raio(q) + 11)}
                    anchor="middle"
                    math={`\\text{${q.nome}}\\ (${pTex(q)})`}
                    fontSize={11}
                    halo
                    space={130}
                  />
                )}
                {f > 0.98 && !zero && Math.abs(X(q.x) - X(mx)) > 40 && (
                  <SvgMath
                    x={lado === 'end' ? cx - raio(q) - 4 : cx + raio(q) + 4}
                    y={cy + sy * (raio(q) + 9)}
                    anchor={lado}
                    math={`${pos ? '+' : ''}${numTex(prods[i], casas)}`}
                    fontSize={11}
                    tone={pos ? 1 : 2}
                    halo
                    space={90}
                  />
                )}
              </g>
            );
          })}

          {/* saldo */}
          <line x1={PL} x2={PL + P} y1={ySaldo} y2={ySaldo} stroke={GRID} />
          <line x1={PL + P / 2} x2={PL + P / 2} y1={ySaldo - 14} y2={ySaldo + 14} stroke={INK} />
          <SvgMath x={PL + P / 2} y={ySaldo - 22} math="0" fontSize={11} space={30} />
          {saldo > 0 &&
            pesados.map((v, i) => {
              if (Math.abs(v) < 1e-12) return null;
              const w = Math.abs(v) * escSaldo * saldo;
              let x0;
              if (v > 0) {
                x0 = PL + P / 2 + acumPos;
                acumPos += w;
              } else {
                acumNeg += w;
                x0 = PL + P / 2 - acumNeg;
              }
              return <rect key={`s${i}`} x={x0} y={ySaldo - 8} width={w} height={16} fill={v > 0 ? tone(1) : tone(2)} fillOpacity={0.55} stroke="var(--mv-paper)" strokeWidth={1} />;
            })}
          {saldo > 0.98 && (
            <g>
              <path
                d={`M ${PL + P / 2 + cov * escSaldo} ${ySaldo + 10} l -6 10 l 12 0 Z`}
                fill={tone(3)}
              />
              <SvgMath
                x={Math.min(PL + P - 4, Math.max(PL + 4, PL + P / 2 + cov * escSaldo))}
                y={ySaldo + 30}
                anchor={cov * escSaldo > P / 2 - 90 ? 'end' : cov * escSaldo < -(P / 2 - 90) ? 'start' : 'middle'}
                math={`\\text{saldo} = \\operatorname{Cov} ${igualOuAprox(cov, 4)} ${numTex(cov, 4)}`}
                fontSize={12}
                tone={3}
                halo
                space={200}
              />
            </g>
          )}
        </svg>
        <p className={shared.legend} style={{textAlign: 'center', margin: '0.4rem 0 0'}}>
          <span style={{color: tone(1)}}>■</span> produto positivo &nbsp; <span style={{color: tone(2)}}>■</span> produto negativo &nbsp;
          <span style={{color: tone(3)}}>▲</span> saldo pesado pelas chances
        </p>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <div style={{overflowX: 'auto'}}>
          <table className="tabela-compacta-rdd" style={{margin: 0, fontSize: '0.82rem', display: 'table', width: '100%'}}>
            <style>{'.tabela-compacta-rdd th, .tabela-compacta-rdd td {padding: 0.3rem 0.35rem; text-align: center;} .tabela-compacta-rdd th {line-height: 1.15;}'}</style>
            <thead>
              <tr>
                <th>chance</th>
                <th><Formula math={`x - \\mu_{${nomeX}}`} /></th>
                <th><Formula math={`y - \\mu_{${ny}}`} /></th>
                <th>produto</th>
                <th>chance &times; produto</th>
              </tr>
            </thead>
            <tbody>
              {pts.map((q, i) => (
                <tr key={`l${i}`}>
                  <td><Formula math={pTex(q)} /></td>
                  <td><Formula math={numTex(q.x - mx, 4)} /></td>
                  <td><Formula math={numTex(q.y - my, 4)} /></td>
                  <td><Formula math={numTex(prods[i], 4)} /></td>
                  <td><Formula math={numTex(q.p * prods[i], 4)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={shared.formula}>
          <Formula
            math={`\\mu_{${nomeX}} ${igualOuAprox(mx, 4)} ${numTex(mx, 4)},\\quad \\mu_{${ny}} ${igualOuAprox(my, 4)} ${numTex(my, 4)},\\quad \\operatorname{Cov}(${nomeX}, ${ny}) ${igualOuAprox(cov, 4)} ${numTex(cov, 4)}`}
          />
        </p>
        {escala && (
          <p className={shared.formula}>
            <Formula math={`${nomeX} = ${numTex(a, 2)}\\,${nx} ${b < 0 ? '-' : '+'} ${numTex(Math.abs(b), 2)}`} />
          </p>
        )}
      </div>

      {escala && (
        <div className={shared.controls}>
          {[
            ['a', faixaA],
            ['b', faixaB],
          ].map(([chave, [mn, mxF, ps]]) => (
            <label key={chave} className={shared.control}>
              <span>
                <Formula math={`${chave} = ${numTex(par[chave], 2)}`} />
              </span>
              <input type="range" min={mn} max={mxF} step={ps} value={par[chave]} onChange={(e) => mudar(chave, Number(e.target.value))} aria-label={`parâmetro ${chave}`} />
            </label>
          ))}
        </div>
      )}

      {(distribuicoes.length > 1 || !escala) && (
        <div className={shared.buttons}>
          {distribuicoes.length > 1 &&
            distribuicoes.map((dd, i) => (
              <button
                key={dd.botao}
                type="button"
                aria-pressed={qual === i}
                onClick={() => {
                  setQual(i);
                  if (!escala) anim.play();
                }}
                style={qual === i ? {borderColor: tone(1), fontWeight: 700} : undefined}
              >
                {dd.botao}
              </button>
            ))}
          {!escala && (
            <button type="button" onClick={() => anim.play()}>
              Ver de novo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
