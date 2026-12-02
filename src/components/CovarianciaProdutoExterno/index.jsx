import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {numTex, marcas} from '../probabilidade/distribuicoes';

// 12.15 Vetores aleatórios e normal multivariada: a matriz de covariância
// como média pesada de produtos externos.
//
// Um vetor aleatório de duas coordenadas com poucos valores possíveis
// (`pontos`, com chances `probs`; padrão: chances iguais). À esquerda, os
// valores no plano, o vetor das médias μ e, no cenário escolhido, a seta de μ
// até o valor: o desvio d = x - μ. À direita, a tabela 2 × 2 do produto
// externo d dᵀ, com cada entrada d_i d_j desenhada como um retângulo de lados
// |d_i| e |d_j| (tom 1 se o produto é positivo, tom 2 se é negativo): na
// diagonal, quadrados; fora dela, retângulos. No modo “Média”, cada casa mostra
// a média pesada dos produtos, a entrada de Σ, como um quadrado de área |Σ_ij|.
//
// Com `matriz` (A) e `deslocamento` (b), um botão leva cada valor a
// y = Ax + b (animado), e tudo é recalculado para y: média Aμ + b e
// covariância AΣAᵀ.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const TEXTO = 'var(--ifm-font-color-base)';
const L = 300;
const PAD = 30;
const CEL = 118;

const fracTex = (p) => {
  for (let q = 1; q <= 12; q += 1) {
    const r = Math.round(p * q);
    if (Math.abs(r / q - p) < 1e-9) return q === 1 ? `${r}` : `\\tfrac{${r}}{${q}}`;
  }
  return numTex(p, 3);
};
const matTex = (M, c = 3) => `\\begin{bmatrix} ${numTex(M[0][0], c)} & ${numTex(M[0][1], c)} \\\\ ${numTex(M[1][0], c)} & ${numTex(M[1][1], c)} \\end{bmatrix}`;
const vetTex = (v, c = 3) => `\\begin{bmatrix} ${numTex(v[0], c)} \\\\ ${numTex(v[1], c)} \\end{bmatrix}`;

function seta(x1, y1, x2, y2, cor, largura = 2.2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const n = Math.hypot(dx, dy);
  if (n < 1e-6) return null;
  const ux = dx / n;
  const uy = dy / n;
  const h = Math.min(10, n * 0.45);
  const bx = x2 - ux * h;
  const by = y2 - uy * h;
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={cor} strokeWidth={largura} />
      <polygon points={`${x2},${y2} ${bx - uy * h * 0.45},${by + ux * h * 0.45} ${bx + uy * h * 0.45},${by - ux * h * 0.45}`} fill={cor} />
    </g>
  );
}

function resumo(pts, probs) {
  const mu = [0, 1].map((i) => pts.reduce((a, p, k) => a + probs[k] * p[i], 0));
  const ds = pts.map((p) => [p[0] - mu[0], p[1] - mu[1]]);
  const S = [0, 1].map((i) => [0, 1].map((j) => ds.reduce((a, d, k) => a + probs[k] * d[i] * d[j], 0)));
  return {mu, ds, S};
}

export default function CovarianciaProdutoExterno({
  pontos,
  probs: probsDadas,
  nomes = ['x_1', 'x_2'],
  nomesY = ['y_1', 'y_2'],
  matriz,
  deslocamento = [0, 0],
  inicial = 0,
  transformado: transfInicial = false,
  explorer = 'covariancia-produto-externo',
  caption,
}) {
  const n = pontos.length;
  const probs = probsDadas ?? pontos.map(() => 1 / n);
  const [sel, setSel] = useState(inicial);
  const [transf, setTransf] = useState(Boolean(matriz) && transfInicial);
  const anim = useAnimation({duration: 1.8, autoplay: false});
  const s = matriz ? (transf ? stage(anim.t, 0, 1.6) : 1 - stage(anim.t, 0, 1.6)) : 0;

  const leva = (p) => (matriz ? [matriz[0][0] * p[0] + matriz[0][1] * p[1] + deslocamento[0], matriz[1][0] * p[0] + matriz[1][1] * p[1] + deslocamento[1]] : p);
  const ys = pontos.map(leva);
  const pts = pontos.map((p, k) => [(1 - s) * p[0] + s * ys[k][0], (1 - s) * p[1] + s * ys[k][1]]);
  const {mu, ds, S} = resumo(pts, probs);
  const base = resumo(pontos, probs);
  const fim = resumo(ys, probs);
  const ativo = s > 0.999;
  const nm = ativo ? nomesY : nomes;
  const vet = ativo ? '\\mathbf{y}' : '\\mathbf{x}';
  const media = ativo ? '\\boldsymbol{\\mu}_{\\mathbf{y}}' : '\\boldsymbol{\\mu}';

  // janela do plano: todos os valores (antes e depois), quadrada
  const todos = matriz ? [...pontos, ...ys] : pontos;
  let x0 = Math.min(...todos.map((p) => p[0]));
  let x1 = Math.max(...todos.map((p) => p[0]));
  let y0 = Math.min(...todos.map((p) => p[1]));
  let y1 = Math.max(...todos.map((p) => p[1]));
  const span = Math.max(x1 - x0, y1 - y0) + 2.4;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  [x0, x1, y0, y1] = [cx - span / 2, cx + span / 2, cy - span / 2, cy + span / 2];
  const inner = L - 2 * PAD;
  const X = (x) => PAD + ((x - x0) / span) * inner;
  const Y = (y) => PAD + ((y1 - y) / span) * inner;
  const tx = marcas(x0, x1, 5);
  const ty = marcas(y0, y1, 5);

  // escala dos retângulos: o maior |d| (antes e depois) e a maior raiz de |Σ_ij|
  const maxD = Math.max(
    ...[base, fim].flatMap((r) => r.ds.flatMap((d) => d.map(Math.abs))),
    ...[base, fim].flatMap((r) => r.S.flat().map((v) => Math.sqrt(Math.abs(v)))),
    1e-9,
  );
  const esc = (CEL - 26) / maxD;

  const modoMedia = sel === 'media';
  const d = modoMedia ? null : ds[sel];
  const valorCel = (i, j) => (modoMedia ? S[i][j] : d[i] * d[j]);

  const celulas = [];
  for (let i = 0; i < 2; i += 1) {
    for (let j = 0; j < 2; j += 1) {
      const gx = 40 + j * (CEL + 8);
      const gy = 40 + i * (CEL + 8);
      const v = valorCel(i, j);
      let w;
      let h;
      if (modoMedia) {
        w = Math.sqrt(Math.abs(v)) * esc;
        h = w;
      } else {
        w = Math.abs(d[j]) * esc;
        h = Math.abs(d[i]) * esc;
      }
      const cor = v > 1e-12 ? tone(1) : v < -1e-12 ? tone(2) : INK;
      celulas.push(
        <g key={`c${i}${j}`}>
          <rect x={gx} y={gy} width={CEL} height={CEL} fill="none" stroke={GRID} strokeWidth={1} />
          {w > 0.5 && h > 0.5 && (
            <rect x={gx + (CEL - w) / 2} y={gy + (CEL - 18 - h) / 2 + 2} width={w} height={h} fill={cor} fillOpacity={0.28} stroke={cor} strokeWidth={1.8} />
          )}
          <SvgMath x={gx + CEL / 2} y={gy + CEL - 9} math={numTex(v, 3)} fontSize={13} tone={v > 1e-12 ? 1 : v < -1e-12 ? 2 : undefined} halo space={CEL - 4} />
        </g>,
      );
    }
  }
  const cab = (k) => (modoMedia ? nm[k] : `${numTex(d[k], 3)}`);

  const alternar = () => {
    setTransf((v) => !v);
    anim.play();
  };

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={anim.ref} style={{margin: 0}}>
        <div style={{display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center'}}>
          <svg viewBox={`0 0 ${L} ${L}`} style={{display: 'block', width: '100%', maxWidth: `${L}px`, height: 'auto'}} role="img" aria-label="Os valores do vetor aleatório no plano, o vetor das médias e o desvio do cenário escolhido.">
            {tx.map((v) => (
              <g key={`x${v}`}>
                <line x1={X(v)} x2={X(v)} y1={PAD} y2={L - PAD} stroke={GRID} strokeWidth={0.7} />
                <SvgMath x={X(v)} y={L - PAD + 12} math={numTex(v, 2)} fontSize={11} space={34} />
              </g>
            ))}
            {ty.map((v) => (
              <g key={`y${v}`}>
                <line x1={PAD} x2={L - PAD} y1={Y(v)} y2={Y(v)} stroke={GRID} strokeWidth={0.7} />
                <SvgMath x={PAD - 4} y={Y(v)} anchor="end" math={numTex(v, 2)} fontSize={11} space={28} />
              </g>
            ))}
            <rect x={PAD} y={PAD} width={inner} height={inner} fill="none" stroke={INK} strokeWidth={1} />
            <SvgMath x={L - PAD} y={PAD - 12} anchor="end" math={`\\text{horizontal: } ${nm[0]},\\ \\text{vertical: } ${nm[1]}`} fontSize={11} space={L - PAD} />
            {/* cruz do vetor das médias */}
            <g stroke={TEXTO} strokeWidth={2}>
              <line x1={X(mu[0]) - 7} x2={X(mu[0]) + 7} y1={Y(mu[1])} y2={Y(mu[1])} />
              <line x1={X(mu[0])} x2={X(mu[0])} y1={Y(mu[1]) - 7} y2={Y(mu[1]) + 7} />
            </g>
            {!modoMedia && seta(X(mu[0]), Y(mu[1]), X(pts[sel][0]), Y(pts[sel][1]), d[0] * d[1] >= 0 ? tone(1) : tone(2))}
            {pts.map((p, k) => (
              <g key={`p${k}`}>
                <circle cx={X(p[0])} cy={Y(p[1])} r={k === sel ? 6.5 : 5} fill={k === sel ? (ds[k][0] * ds[k][1] >= 0 ? tone(1) : tone(2)) : INK} stroke="var(--mv-paper)" strokeWidth={1.2} />
                <SvgMath x={X(p[0]) + (p[0] >= mu[0] ? 13 : -13)} y={Y(p[1]) - 11} math={`${k + 1}`} fontSize={12} halo space={20} />
              </g>
            ))}
            {(() => {
              let lx = X(mu[0]) + (mu[0] > (x0 + x1) / 2 ? -16 : 16);
              let ly = Y(mu[1]) + 14;
              if (!modoMedia) {
                const vx = X(pts[sel][0]) - X(mu[0]);
                const vy = Y(pts[sel][1]) - Y(mu[1]);
                const nv = Math.hypot(vx, vy) || 1;
                lx = X(mu[0]) - (20 * vx) / nv;
                ly = Y(mu[1]) - (16 * vy) / nv;
              }
              return <SvgMath x={lx} y={ly} math={media} fontSize={13} halo space={40} />;
            })()}
          </svg>
          <svg viewBox={`0 0 ${L} ${L}`} style={{display: 'block', width: '100%', maxWidth: `${L}px`, height: 'auto'}} role="img" aria-label="A tabela do produto externo do desvio, com cada entrada desenhada como um retângulo.">
            <SvgMath x={40 + CEL / 2} y={24} math={cab(0)} fontSize={13} space={CEL} />
            <SvgMath x={40 + CEL + 8 + CEL / 2} y={24} math={cab(1)} fontSize={13} space={CEL} />
            <SvgMath x={34} y={40 + CEL / 2} anchor="end" math={cab(0)} fontSize={13} space={34} />
            <SvgMath x={34} y={40 + CEL + 8 + CEL / 2} anchor="end" math={cab(1)} fontSize={13} space={34} />
            {celulas}
          </svg>
        </div>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        {modoMedia ? (
          <p className={shared.formula}>
            <Formula math={`${media} = ${vetTex(mu)},\\qquad \\Sigma${ativo ? '_{\\mathbf{y}}' : ''} = \\text{média pesada dos produtos} = ${matTex(S)}`} />
          </p>
        ) : (
          <p className={shared.formula}>
            <Formula math={`\\text{Cenário } ${sel + 1}\\ (\\text{chance } ${fracTex(probs[sel])}):\\quad (${vet} - ${media})(${vet} - ${media})^{\\mathsf{T}} = ${vetTex(d)}\\begin{bmatrix} ${numTex(d[0], 3)} & ${numTex(d[1], 3)} \\end{bmatrix} = ${matTex([[d[0] * d[0], d[0] * d[1]], [d[1] * d[0], d[1] * d[1]]])}`} />
          </p>
        )}
        {matriz && ativo && (
          <p className={shared.formula}>
            <Formula math={`A\\boldsymbol{\\mu} + \\mathbf{b} = ${vetTex(fim.mu)},\\qquad A\\Sigma A^{\\mathsf{T}} = ${matTex(matriz)}${matTex(base.S)}${matTex([[matriz[0][0], matriz[1][0]], [matriz[0][1], matriz[1][1]]])} = ${matTex(fim.S)}`} />
          </p>
        )}
      </div>

      <div className={shared.buttons}>
        {pontos.map((_, k) => (
          <button key={`b${k}`} type="button" onClick={() => setSel(k)} aria-pressed={sel === k}>
            Cenário {k + 1}
          </button>
        ))}
        <button type="button" onClick={() => setSel('media')} aria-pressed={modoMedia}>
          Média (Σ)
        </button>
        {matriz && (
          <button type="button" onClick={alternar}>
            {transf ? 'Voltar para x' : 'Levar para y = Ax + b'}
          </button>
        )}
      </div>
    </div>
  );
}
