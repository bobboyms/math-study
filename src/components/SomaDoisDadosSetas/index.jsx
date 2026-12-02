import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// A soma de dois dados como variável aleatória (lição 12.6).
//
// Em cima, os 36 resultados (a, b): linha = face do dado A, coluna = face do
// dado B, e dentro de cada casa o valor S(ω) = a + b. Embaixo, os valores
// possíveis 2, 3, …, 12. Três etapas:
//
// - 'resultados': só a grade e os valores, com “?” em cima de cada valor
//   (o problema motivador);
// - 'setas': de cada resultado sai UMA seta até o seu valor (animado): a
//   variável aleatória é uma função de Ω em ℝ, e um valor recebe várias
//   setas;
// - 'barras': as setas e depois cada resultado descendo pela sua seta até
//   empilhar em cima do seu valor (animado). A pilha do valor s tem uma
//   casinha por resultado do evento {S = s}, e a altura é P(S = s) em
//   36 avos.
//
// `destaque` (um valor de 2 a 12) pinta no tom 2 os resultados, as setas e a
// pilha desse valor; com `interativo`, um deslizante troca o valor
// destacado, e o painel lista o evento {S = s} e a chance dele.

const toneVar = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-300)';
const W = 440;
const H = 462;
const C = 32; // lado de uma casa da grade
const GX = 136; // canto esquerdo da grade
const GY = 46; // topo da grade
const BX0 = 40; // x do valor 2
const BDX = 36; // distância entre valores
const BASE = 410; // eixo dos valores
const UW = 26; // largura de uma casinha da pilha
const UH = 15; // altura de uma casinha da pilha

const resultados = [];
for (let a = 1; a <= 6; a += 1) {
  for (let b = 1; b <= 6; b += 1) resultados.push({a, b, s: a + b});
}
// posição de cada resultado na pilha do seu valor (de baixo para cima, a crescente)
const contagem = {};
resultados.forEach((r) => {
  r.k = contagem[r.s] ?? 0;
  contagem[r.s] = r.k + 1;
});

const cel = (r) => ({x: GX + (r.b - 1) * C, y: GY + (r.a - 1) * C});
const bx = (s) => BX0 + (s - 2) * BDX;
const slot = (r) => ({x: bx(r.s), y: BASE - (r.k + 0.5) * UH});

function Seta({x1, y1, x2, y2, prog, cor, largura, opacidade}) {
  if (prog <= 0) return null;
  const x = x1 + (x2 - x1) * prog;
  const y = y1 + (y2 - y1) * prog;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const L = 6;
  const ponta = prog > 0.97;
  const p1 = [x - L * Math.cos(ang - 0.4), y - L * Math.sin(ang - 0.4)];
  const p2 = [x - L * Math.cos(ang + 0.4), y - L * Math.sin(ang + 0.4)];
  return (
    <g opacity={opacidade}>
      <line x1={x1} y1={y1} x2={x} y2={y} stroke={cor} strokeWidth={largura} />
      {ponta && <polygon points={`${x},${y} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} fill={cor} />}
    </g>
  );
}

const ROTULO_PAR = (r) => `(${r.a},\\ ${r.b})`;

export default function SomaDoisDadosSetas({
  etapa = 'barras',
  destaque: destaqueInicial = null,
  interativo = false,
  caption,
  explorer = 'soma-dois-dados-setas',
}) {
  const [destaque, setDestaque] = useState(destaqueInicial);
  const dur = etapa === 'barras' ? 5.2 : etapa === 'setas' ? 3.4 : 0.01;
  const {ref, t, play} = useAnimation({duration: dur, autoplay: etapa !== 'resultados'});

  const temSetas = etapa === 'setas' || etapa === 'barras';
  const passoSeta = etapa === 'barras' ? 0.045 : 0.06;
  const durSeta = etapa === 'barras' ? 0.8 : 0.9;
  const inicioDescida = 2.5;
  const descida = (r) => (etapa === 'barras' ? stage(t, inicioDescida + 0.1 * (r.s - 2), inicioDescida + 1.0 + 0.1 * (r.s - 2)) : 0);
  const fimDescida = etapa === 'barras' ? stage(t, 3.7, 4.6) : 0;
  const fracoes = etapa === 'barras' ? stage(t, 4.5, 5.1) : 0;

  const ehDestaque = (s) => destaque !== null && s === destaque;
  const lista = resultados.filter((r) => ehDestaque(r.s));

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W + 40}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={
            etapa === 'resultados'
              ? 'Os 36 resultados do lançamento de dois dados, numa grade 6 por 6, com a soma escrita em cada casa; embaixo, os valores possíveis da soma, de 2 a 12.'
              : etapa === 'setas'
                ? 'De cada um dos 36 resultados sai uma seta até o valor da soma, de 2 a 12. Cada resultado tem exatamente uma seta; o valor 7 recebe seis setas.'
                : 'Cada um dos 36 resultados desce pela sua seta e se empilha em cima do valor da soma. As pilhas têm alturas 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1, em 36 avos.'
          }
        >
          {/* títulos da grade */}
          <SvgMath x={GX + 3 * C} y={14} math="\text{dado B}" fontSize={13} />
          {[1, 2, 3, 4, 5, 6].map((b) => (
            <SvgMath key={`b${b}`} x={GX + (b - 0.5) * C} y={GY - 10} math={`${b}`} fontSize={12} />
          ))}
          <SvgMath x={GX - 30} y={GY + 3 * C} anchor="end" math="\text{dado A}" fontSize={13} space={GX - 34} />
          {[1, 2, 3, 4, 5, 6].map((a) => (
            <SvgMath key={`a${a}`} x={GX - 12} y={GY + (a - 0.5) * C} math={`${a}`} fontSize={12} space={20} />
          ))}
          <SvgMath x={GX + 6 * C + 12} y={GY + 3 * C} anchor="start" math="\Omega" fontSize={16} space={60} />

          {/* setas (embaixo da grade: saem da casa e aparecem abaixo dela) */}
          {temSetas &&
            resultados.map((r, i) => {
              const c = cel(r);
              const alvo = etapa === 'setas' ? {x: bx(r.s), y: BASE - 5} : slot(r);
              const prog = stage(t, passoSeta * i, passoSeta * i + durSeta);
              const dest = ehDestaque(r.s);
              const apagada = destaque !== null && !dest;
              let op = dest ? 0.95 : apagada ? 0.16 : 0.32;
              if (etapa === 'barras') op *= 1 - 0.7 * fimDescida;
              return (
                <Seta
                  key={`s${i}`}
                  x1={c.x + C / 2}
                  y1={c.y + C / 2}
                  x2={alvo.x}
                  y2={alvo.y}
                  prog={prog}
                  cor={dest ? toneVar(2) : INK}
                  largura={dest ? 1.5 : 0.9}
                  opacidade={op}
                />
              );
            })}

          {/* a grade de resultados */}
          {resultados.map((r) => {
            const c = cel(r);
            const dest = ehDestaque(r.s);
            return (
              <g key={`c${r.a}${r.b}`}>
                <rect x={c.x} y={c.y} width={C} height={C} fill="var(--mv-paper)" stroke={GRID} strokeWidth={1} />
                {dest && <rect x={c.x} y={c.y} width={C} height={C} fill={toneVar(2)} fillOpacity={0.28} />}
                <SvgMath x={c.x + C / 2} y={c.y + C / 2} math={`${r.s}`} fontSize={13} tone={dest ? 2 : undefined} space={C} />
              </g>
            );
          })}
          <rect x={GX} y={GY} width={6 * C} height={6 * C} fill="none" stroke={INK} strokeWidth={1.4} />

          {/* casinhas descendo até as pilhas */}
          {etapa === 'barras' &&
            resultados.map((r) => {
              const d = descida(r);
              if (d <= 0) return null;
              const c = cel(r);
              const sl = slot(r);
              const w = C + (UW - C) * d;
              const h = C + (UH - C) * d;
              const cx = c.x + C / 2 + (sl.x - c.x - C / 2) * d;
              const cy = c.y + C / 2 + (sl.y - c.y - C / 2) * d;
              const dest = ehDestaque(r.s);
              return (
                <rect
                  key={`q${r.a}${r.b}`}
                  x={cx - w / 2}
                  y={cy - h / 2}
                  width={w}
                  height={h}
                  fill={toneVar(dest ? 2 : 1)}
                  fillOpacity={dest ? 0.6 : 0.38}
                  stroke={toneVar(dest ? 2 : 1)}
                  strokeWidth={1}
                />
              );
            })}

          {/* eixo dos valores */}
          <line x1={bx(2) - 22} x2={bx(12) + 22} y1={BASE} y2={BASE} stroke={INK} strokeWidth={1.2} />
          {Array.from({length: 11}, (_, j) => j + 2).map((s) => (
            <g key={`v${s}`}>
              {etapa === 'setas' && <circle cx={bx(s)} cy={BASE} r={3} fill={ehDestaque(s) ? toneVar(2) : INK} />}
              <SvgMath x={bx(s)} y={BASE + 15} math={`${s}`} fontSize={13} tone={ehDestaque(s) ? 2 : undefined} space={BDX} />
              {etapa === 'resultados' && <SvgMath x={bx(s)} y={BASE - 14} math="?" fontSize={14} tone={2} space={BDX} />}
              {etapa === 'barras' && fracoes > 0 && (
                <g opacity={fracoes}>
                  <SvgMath
                    x={bx(s)}
                    y={BASE - contagem[s] * UH - 14}
                    math={`\\tfrac{${contagem[s]}}{36}`}
                    fontSize={12}
                    tone={ehDestaque(s) ? 2 : undefined}
                    halo
                    space={BDX}
                  />
                </g>
              )}
            </g>
          ))}
          <SvgMath x={W / 2} y={BASE + 36} math="\text{valores da soma } S" fontSize={13} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      {interativo && destaque !== null && (
        <>
          <div className={shared.readout} aria-live="polite">
            {/* um pedaço por par, para a lista quebrar a linha no celular */}
            <p style={{color: toneVar(2), display: 'flex', flexWrap: 'wrap', columnGap: '0.3em', rowGap: '0.2em'}}>
              {lista.map((r, k) => (
                <span key={k}>
                  <Formula
                    math={`${k === 0 ? `\\{S = ${destaque}\\} = \\{` : ''}${ROTULO_PAR(r)}${k === lista.length - 1 ? '\\}' : ','}`}
                  />
                </span>
              ))}
            </p>
            <p className={shared.formula}>
              <Formula
                math={`P(S = ${destaque}) = \\tfrac{${lista.length}}{36}${lista.length > 1 ? `\\quad(${lista.length} \\text{ resultados de } \\tfrac{1}{36} \\text{ cada})` : '\\quad(\\text{um resultado só})'}`}
              />
            </p>
          </div>
          <div className={shared.controls}>
            <label className={shared.control}>
              <span>
                Valor destacado: <strong>{destaque}</strong>
              </span>
              <input
                type="range"
                min={2}
                max={12}
                step={1}
                value={destaque}
                onChange={(e) => setDestaque(Number(e.target.value))}
                aria-label="Valor da soma destacado"
              />
            </label>
          </div>
        </>
      )}
      {etapa !== 'resultados' && (
        <div className={shared.buttons}>
          <button type="button" onClick={() => play()}>
            Ver de novo
          </button>
        </div>
      )}
    </div>
  );
}
