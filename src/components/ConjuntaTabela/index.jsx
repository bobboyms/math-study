import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {numTex} from '../probabilidade/distribuicoes';

// Tabela conjunta de duas variáveis discretas (lição 12.13).
//
// Linhas: os valores de X (de cima para baixo, na ordem de `xs`); colunas: os
// valores de Y. A célula (i, j) guarda p(x_i, y_j) = P(X = x_i, Y = y_j) e é
// pintada no tom 1, mais forte quanto maior a chance. Cinco modos:
//
// - 'tabela': só a tabela (estática);
// - 'margens': animação; cada valor desliza para a margem da direita e as
//   somas das linhas aparecem (p(x), tom 2); depois desliza para a margem de
//   baixo e aparecem as somas das colunas (p(y), tom 3);
// - 'condicional': botões escolhem uma coluna y; ela fica destacada, as
//   outras apagadas, e um gráfico de barras embaixo mostra a coluna (tom 1)
//   crescendo até a coluna dividida por p(y) (tom 2), que soma 1;
// - 'comparar': cada célula mostra p(x, y) e, embaixo, o produto das
//   marginais p(x) p(y); as células iguais ao produto ganham contorno no tom 2
//   e as diferentes no tom 3; botões trocam a tabela (`tabelas`);
// - 'soma': um deslizante escolhe s e pinta as células com x + y = s (uma
//   diagonal); o painel soma essas células, que é P(X + Y = s); botões trocam
//   a tabela (`tabelas`).
//
// Com `denominador`, os valores são escritos como frações k/denominador
// (dados: 36); sem ele, com `casas` casas decimais e vírgula.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-600)';
const MUTED = 'var(--ifm-color-emphasis-500)';
const mdc = (a, b) => (b ? mdc(b, a % b) : Math.abs(a));

export default function ConjuntaTabela({
  xs,
  ys,
  p: pPadrao,
  tabelas,
  modo = 'tabela',
  nomeX = 'X',
  nomeY = 'Y',
  tituloLinhas,
  tituloColunas,
  denominador,
  casas = 2,
  celula: CSprop,
  sInicial,
  colunaInicial = 0,
  explorer = 'conjunta-tabela',
  caption,
}) {
  const lista = tabelas ?? [{botao: null, p: pPadrao}];
  const [qual, setQual] = useState(0);
  const [col, setCol] = useState(colunaInicial);
  const somas = [];
  for (const x of xs) for (const y of ys) somas.push(x + y);
  const sMin = Math.min(...somas);
  const sMax = Math.max(...somas);
  const [s, setS] = useState(sInicial ?? Math.round((sMin + sMax) / 2));

  const durMargens = 4.6;
  const anim = useAnimation({duration: modo === 'margens' ? durMargens : 1.6, autoplay: modo === 'margens' || modo === 'condicional'});
  const {ref, t, play, playing} = anim;

  const P = lista[qual].p;
  const nl = xs.length;
  const nc = ys.length;
  const px = P.map((linha) => linha.reduce((a, b) => a + b, 0));
  const py = ys.map((_, j) => P.reduce((a, linha) => a + linha[j], 0));
  const pmax = Math.max(...P.flat());

  const fmt = (v) => {
    if (denominador) {
      const k = Math.round(v * denominador);
      if (k === 0) return '0';
      if (k === denominador) return '1';
      const g = mdc(k, denominador);
      return `\\tfrac{${k / g}}{${denominador / g}}`;
    }
    return numTex(v, casas, true);
  };
  const fmtLivre = (v) => (denominador ? fmt(v) : numTex(v, 4));

  const CS = CSprop ?? (nc > 4 ? 40 : 66);
  const fs = CS >= 60 ? 15 : 11.5;
  const X0 = 78;
  const Y0 = (tituloColunas ? 48 : 30);
  const GAP = 10;
  const temMargens = modo !== 'tabela';
  const gx = X0 + nc * CS;
  const gy = Y0 + nl * CS;
  const MW = CS; // largura da margem da direita
  // gráfico do modo condicional
  const BH = 120;
  const barTop = gy + (temMargens ? GAP + CS : 0) + 44;
  const W = gx + (temMargens ? GAP + MW : 0) + 12;
  const H = modo === 'condicional' ? barTop + BH + 34 : gy + (temMargens ? GAP + CS : 0) + 14;

  const cx = (j) => X0 + j * CS;
  const cy = (i) => Y0 + i * CS;
  const iguais = (i, j) => Math.abs(P[i][j] - px[i] * py[j]) < 1e-9;

  // animação das margens
  const fase1 = modo === 'margens' ? stage(t, 0.2, 1.8) : 1;
  const fase2 = modo === 'margens' ? stage(t, 2.4, 4.0) : 1;
  const mostraPx = modo === 'margens' ? stage(t, 1.5, 2.0) : 1;
  const mostraPy = modo === 'margens' ? stage(t, 3.7, 4.2) : 1;
  const mostraTotal = modo === 'margens' ? stage(t, 4.2, 4.6) : 1;

  const celulas = [];
  for (let i = 0; i < nl; i += 1) for (let j = 0; j < nc; j += 1) celulas.push([i, j]);

  const naDiagonal = (i, j) => Math.abs(xs[i] + ys[j] - s) < 1e-9;
  const diag = celulas.filter(([i, j]) => naDiagonal(i, j));
  const pS = diag.reduce((a, [i, j]) => a + P[i][j], 0);

  const preench = (i, j) => {
    let op = 0.08 + 0.42 * (P[i][j] / pmax);
    if (P[i][j] === 0) op = 0;
    if (modo === 'condicional' && j !== col) op *= 0.35;
    if (modo === 'soma' && naDiagonal(i, j)) return {fill: tone(2), opacity: P[i][j] === 0 ? 0.12 : 0.6};
    return {fill: tone(1), opacity: op};
  };

  // barras do modo condicional
  const prog = modo === 'condicional' ? stage(t, 0.3, 1.4) : 1;
  const bw = Math.min(46, (nc * CS) / nl - 14);
  const barX = (i) => X0 + ((i + 0.5) * nc * CS) / nl - bw / 2;
  const barY = (v) => barTop + BH - v * BH;

  return (
    <div className={shared.wrapper} data-explorer={explorer} ref={ref}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${Math.round(W * 1.2)}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="Tabela conjunta: as chances de cada par de valores, com as somas das linhas e das colunas nas margens."
        >
          {tituloColunas && <SvgMath x={X0 + (nc * CS) / 2} y={14} math={tituloColunas} fontSize={13} space={nc * CS + 40} />}
          {tituloLinhas && <SvgMath x={X0 - 8} y={Y0 - 14} anchor="end" math={tituloLinhas} fontSize={12.5} space={X0 - 6} />}
          {ys.map((y, j) => (
            <SvgMath key={`cy${j}`} x={cx(j) + CS / 2} y={Y0 - 14} math={`${y}`} fontSize={13} space={CS} />
          ))}
          {xs.map((x, i) => (
            <SvgMath key={`rx${i}`} x={X0 - 10} y={cy(i) + CS / 2} anchor="end" math={`${x}`} fontSize={13} space={40} />
          ))}
          {celulas.map(([i, j]) => {
            const st = preench(i, j);
            return <rect key={`f${i}-${j}`} x={cx(j)} y={cy(i)} width={CS} height={CS} fill={st.fill} opacity={st.opacity} />;
          })}
          {celulas.map(([i, j]) => (
            <rect key={`g${i}-${j}`} x={cx(j)} y={cy(i)} width={CS} height={CS} fill="none" stroke={INK} strokeWidth={0.8} />
          ))}
          {modo === 'condicional' && (
            <rect x={cx(col)} y={Y0} width={CS} height={nl * CS} fill="none" stroke={tone(2)} strokeWidth={3} />
          )}
          {modo === 'comparar' &&
            celulas.map(([i, j]) => (
              <rect
                key={`c${i}-${j}`}
                x={cx(j) + 3}
                y={cy(i) + 3}
                width={CS - 6}
                height={CS - 6}
                fill="none"
                stroke={iguais(i, j) ? tone(2) : tone(3)}
                strokeWidth={iguais(i, j) ? 2.6 : 2}
                strokeDasharray={iguais(i, j) ? undefined : '5 3'}
              />
            ))}
          {celulas.map(([i, j]) => {
            const apag = (modo === 'condicional' && j !== col) || (modo === 'soma' && !naDiagonal(i, j) && P[i][j] === 0);
            if (modo === 'comparar') {
              return (
                <g key={`t${i}-${j}`}>
                  <SvgMath x={cx(j) + CS / 2} y={cy(i) + CS / 2 - 10} math={fmt(P[i][j])} fontSize={fs} space={CS - 4} />
                  <SvgMath x={cx(j) + CS / 2} y={cy(i) + CS / 2 + 14} math={`{\\scriptstyle ${fmt(px[i] * py[j])}}`} fontSize={fs} space={CS - 4} tone={iguais(i, j) ? 2 : 3} />
                </g>
              );
            }
            return (
              <g key={`t${i}-${j}`} opacity={apag ? 0.45 : 1}>
                <SvgMath x={cx(j) + CS / 2} y={cy(i) + CS / 2} math={fmt(P[i][j])} fontSize={fs} space={CS - 2} />
              </g>
            );
          })}

          {temMargens && (
            <g>
              {/* margem da direita: p(x) */}
              <SvgMath x={gx + GAP + MW / 2} y={Y0 - 14} math={`p_{${nomeX}}(x)`} fontSize={12.5} space={MW + 20} tone={2} />
              {xs.map((x, i) => (
                <g key={`mx${i}`}>
                  <rect x={gx + GAP} y={cy(i)} width={MW} height={CS} fill={tone(2)} opacity={0.14 * mostraPx} stroke={tone(2)} strokeWidth={1.4} strokeOpacity={0.4 + 0.6 * mostraPx} />
                  <g opacity={mostraPx}>
                    <SvgMath x={gx + GAP + MW / 2} y={cy(i) + CS / 2} math={fmt(px[i])} fontSize={fs} space={MW - 2} />
                  </g>
                </g>
              ))}
              {/* margem de baixo: p(y) */}
              <SvgMath x={X0 - 10} y={gy + GAP + CS / 2} anchor="end" math={`p_{${nomeY}}(y)`} fontSize={12.5} space={X0 - 4} tone={3} />
              {ys.map((y, j) => (
                <g key={`my${j}`}>
                  <rect x={cx(j)} y={gy + GAP} width={CS} height={CS} fill={tone(3)} opacity={0.14 * mostraPy} stroke={tone(3)} strokeWidth={1.4} strokeOpacity={0.4 + 0.6 * mostraPy} />
                  <g opacity={mostraPy}>
                    <SvgMath x={cx(j) + CS / 2} y={gy + GAP + CS / 2} math={fmt(py[j])} fontSize={fs} space={CS - 2} />
                  </g>
                </g>
              ))}
              <g opacity={mostraTotal}>
                <SvgMath x={gx + GAP + MW / 2} y={gy + GAP + CS / 2} math="1" fontSize={fs} space={MW} />
              </g>
            </g>
          )}

          {/* fantasmas da animação das margens */}
          {modo === 'margens' &&
            fase1 > 0 &&
            fase1 < 1 &&
            celulas.map(([i, j]) => {
              const x0 = cx(j) + CS / 2;
              const x1 = gx + GAP + MW / 2;
              const op = fase1 < 0.75 ? 1 : 1 - (fase1 - 0.75) / 0.25;
              return (
                <g key={`h${i}-${j}`} opacity={op}>
                  <SvgMath x={x0 + (x1 - x0) * fase1} y={cy(i) + CS / 2} math={fmt(P[i][j])} fontSize={fs} space={CS} tone={2} halo />
                </g>
              );
            })}
          {modo === 'margens' &&
            fase2 > 0 &&
            fase2 < 1 &&
            celulas.map(([i, j]) => {
              const y0 = cy(i) + CS / 2;
              const y1 = gy + GAP + CS / 2;
              const op = fase2 < 0.75 ? 1 : 1 - (fase2 - 0.75) / 0.25;
              return (
                <g key={`v${i}-${j}`} opacity={op}>
                  <SvgMath x={cx(j) + CS / 2} y={y0 + (y1 - y0) * fase2} math={fmt(P[i][j])} fontSize={fs} space={CS} tone={3} halo />
                </g>
              );
            })}

          {modo === 'condicional' && (
            <g>
              <SvgMath
                x={X0 + (nc * CS) / 2}
                y={barTop - 24}
                math={`\\text{coluna } y = ${ys[col]} \\text{, dividida por } p_{${nomeY}}(${ys[col]}) = ${fmt(py[col])}`}
                fontSize={12.5}
                space={W - 10}
              />
              <line x1={X0 - 4} y1={barY(0)} x2={X0 + nc * CS + 4} y2={barY(0)} stroke={INK} strokeWidth={1} />
              <line x1={X0 - 4} y1={barY(1)} x2={X0 + nc * CS + 4} y2={barY(1)} stroke={MUTED} strokeWidth={0.8} strokeDasharray="3 3" />
              <SvgMath x={X0 - 8} y={barY(1)} anchor="end" math="1" fontSize={11} space={30} />
              <SvgMath x={X0 - 8} y={barY(0)} anchor="end" math="0" fontSize={11} space={30} />
              {xs.map((x, i) => {
                const v0 = P[i][col];
                const v1 = py[col] > 0 ? P[i][col] / py[col] : 0;
                const v = v0 + (v1 - v0) * prog;
                return (
                  <g key={`b${i}`}>
                    <rect x={barX(i)} y={barY(v0)} width={bw} height={barY(0) - barY(v0)} fill={tone(1)} opacity={0.55} />
                    <rect x={barX(i)} y={barY(v)} width={bw} height={barY(0) - barY(v)} fill="none" stroke={tone(2)} strokeWidth={2.4} />
                    <g opacity={prog}>
                      <SvgMath x={barX(i) + bw / 2} y={barY(v) - 11} math={fmtLivre(v1)} fontSize={11.5} space={bw + 24} tone={2} />
                    </g>
                    <SvgMath x={barX(i) + bw / 2} y={barY(0) + 13} math={`x = ${x}`} fontSize={11.5} space={bw + 24} />
                  </g>
                );
              })}
            </g>
          )}
        </svg>
        {modo === 'comparar' && (
          <ul className={shared.legend} style={{listStyle: 'none', padding: 0, margin: '0.6rem 0 0', display: 'grid', gap: '0.2rem'}}>
            <li>
              Em cada célula: em cima, <Formula math="p(x, y)" />; embaixo, menor, o produto <Formula math="p(x)\,p(y)" /> das margens.
            </li>
            <li>
              <span aria-hidden="true" style={{display: 'inline-block', width: '0.9em', height: '0.9em', verticalAlign: '-0.1em', marginRight: '0.35em', border: `2.6px solid ${tone(2)}`}} />
              contorno cheio: os dois números são iguais;{' '}
              <span aria-hidden="true" style={{display: 'inline-block', width: '0.9em', height: '0.9em', verticalAlign: '-0.1em', margin: '0 0.35em', border: `2px dashed ${tone(3)}`}} />
              tracejado: diferentes.
            </li>
          </ul>
        )}
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      {modo === 'comparar' && (
        <div className={shared.readout} aria-live="polite">
          <p>
            Células em que <Formula math="p(x, y) = p(x)\,p(y)" />: {celulas.filter(([i, j]) => iguais(i, j)).length} de {celulas.length}.{' '}
            {celulas.every(([i, j]) => iguais(i, j))
              ? 'Todas: X e Y são independentes.'
              : 'Uma célula diferente já impede a independência.'}
          </p>
        </div>
      )}
      {modo === 'condicional' && (
        <div className={shared.readout} aria-live="polite">
          {xs.map((x, i) => (
            <p key={`r${i}`} className={shared.formula}>
              <Formula
                math={`P(${nomeX} = ${x} \\mid ${nomeY} = ${ys[col]}) = \\frac{${fmt(P[i][col])}}{${fmt(py[col])}} = ${fmtLivre(py[col] > 0 ? P[i][col] / py[col] : 0)}`}
              />
            </p>
          ))}
        </div>
      )}
      {modo === 'soma' && (
        <div className={shared.readout} aria-live="polite">
          <label className={shared.control}>
            <span>
              Valor da soma: <Formula math={`s = ${s}`} />
            </span>
            <input type="range" min={sMin} max={sMax} step={1} value={s} onChange={(e) => setS(Number(e.target.value))} />
          </label>
          <p className={shared.formula} style={{color: tone(2)}}>
            <Formula
              math={`P(${nomeX} + ${nomeY} = ${s}) = ${
                diag.length <= 6 ? `${diag.map(([i, j]) => fmt(P[i][j])).join(' + ')} = ` : ''
              }${fmtLivre(pS)}`}
            />
          </p>
        </div>
      )}

      {modo === 'condicional' && (
        <div className={shared.buttons}>
          {ys.map((y, j) => (
            <button
              key={`bc${j}`}
              type="button"
              aria-pressed={col === j}
              onClick={() => {
                setCol(j);
                play();
              }}
              style={col === j ? {borderColor: tone(2), fontWeight: 700} : undefined}
            >
              {`${nomeY} = ${y}`}
            </button>
          ))}
        </div>
      )}
      {lista.length > 1 && (
        <div className={shared.buttons}>
          {lista.map((tb, k) => (
            <button
              key={tb.botao}
              type="button"
              aria-pressed={qual === k}
              onClick={() => setQual(k)}
              style={qual === k ? {borderColor: tone(1), fontWeight: 700} : undefined}
            >
              {tb.botao}
            </button>
          ))}
        </div>
      )}
      {modo === 'margens' && (
        <div className={shared.buttons}>
          <button type="button" onClick={() => play()} disabled={playing}>
            Ver de novo
          </button>
        </div>
      )}
    </div>
  );
}
