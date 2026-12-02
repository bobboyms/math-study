import React, {useId, useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {criarSorteio} from '../probabilidade/sorteio';
import {numTex, igualOuAprox, marcas, passoRedondo, phi, Phi} from '../probabilidade/distribuicoes';

// 12.17 Teorema central do limite: histograma de somas sorteadas.
//
// Sorteia `amostras` vezes a soma S_n = X_1 + ... + X_n de n parcelas
// independentes da mesma `fonte`, com semente fixa, e desenha o histograma
// como densidade (área total 1), num de três eixos:
//   'soma'        o valor de S_n;
//   'media'       a média S_n / n;
//   'padronizada' (S_n − E[S_n]) / desvio(S_n).
// Por cima, a curva normal com a mesma esperança e a mesma variância (no eixo
// padronizado, φ). Fontes: 'dado'; 'uniforme' em [0, 1]; 'exponencial' de taxa
// 1; 'tempo' (20 ms mais uma exponencial de média 30 ms: média 50, desvio 30);
// 'copias' (n cópias do MESMO dado, S_n = n X_1: as parcelas não são
// independentes, e o histograma nunca vira sino). Opcionais: a parcela num
// gráfico pequeno em cima, deslizante em n, botões de fonte e de eixo, um
// `limite` (no eixo da soma) com as barras acima dele no tom 2 e, no painel, a
// fração da amostra acima dele e a da normal.
//
// Números de simulação só aparecem no painel; os teóricos (μ, σ, a normal)
// saem de fórmula.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const TEXTO = 'var(--ifm-font-color-base)';
const W = 460;
const H = 230;
const PL = 18;
const PR = 18;
const PT = 18;
const PB = 40;
const HP = 92; // altura do gráfico da parcela

const FONTES = {
  dado: {
    nome: 'um dado',
    botao: 'dado',
    mu: 3.5,
    var: 35 / 12,
    min: 1,
    max: 6,
    discreta: true,
    sorteia: (s) => s.inteiro(1, 6),
  },
  copias: {
    nome: 'o mesmo dado, repetido',
    botao: 'o mesmo dado n vezes',
    mu: 3.5,
    var: 35 / 12,
    min: 1,
    max: 6,
    discreta: true,
    copias: true,
    sorteia: (s) => s.inteiro(1, 6),
  },
  uniforme: {
    nome: '\\mathcal{U}(0, 1)',
    botao: 'uniforme em [0, 1]',
    mu: 0.5,
    var: 1 / 12,
    min: 0,
    max: 1,
    densidade: (x) => (x >= 0 && x <= 1 ? 1 : 0),
    janelaParcela: [-0.25, 1.25],
    sorteia: (s) => s.uniforme(),
  },
  exponencial: {
    nome: '\\operatorname{Exp}(1)',
    botao: 'exponencial',
    mu: 1,
    var: 1,
    min: 0,
    max: Infinity,
    densidade: (x) => (x >= 0 ? Math.exp(-x) : 0),
    janelaParcela: [-0.5, 5],
    sorteia: (s) => s.exponencial(1),
  },
  tempo: {
    nome: '20 + \\operatorname{Exp}\\left(\\tfrac{1}{30}\\right)',
    botao: 'tempo de uma requisição',
    mu: 50,
    var: 900,
    min: 20,
    max: Infinity,
    densidade: (x) => (x >= 20 ? Math.exp(-(x - 20) / 30) / 30 : 0),
    janelaParcela: [0, 200],
    unidade: '\\text{ ms}',
    unidadeEixo: '\\text{ms}',
    sorteia: (s) => 20 + s.exponencial(1 / 30),
  },
};

const milharTexto = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const milharTex = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');

const ROTULO_EIXO ={soma: 'S_n', media: '\\overline{X}_n', padronizada: 'Z_n'};
const BOTAO_EIXO = {soma: 'eixo da soma', media: 'eixo da média', padronizada: 'eixo padronizado'};

export default function HistogramaDeSomas({
  fonte: fonteInicial = 'dado',
  fontes,
  n: nInicial = 1,
  deslizante = false,
  nMin = 1,
  nMax = 30,
  escala: escalaInicial = 'padronizada',
  escalas,
  amostras = 5000,
  semente = 1,
  curva = true,
  parcela = false,
  limite,
  rotuloX,
  explorer = 'histograma-somas',
  caption,
}) {
  const uid = useId().replace(/:/g, '');
  const [nomeFonte, setFonte] = useState(fonteInicial);
  const [n, setN] = useState(nInicial);
  const [escala, setEscala] = useState(escalaInicial);
  const [seed, setSeed] = useState(semente);
  const F = FONTES[nomeFonte];
  const sigma = Math.sqrt(F.var);

  // esperança e variância de S_n (nas cópias, Var = n² σ²)
  const muS = n * F.mu;
  const varS = F.copias ? n * n * F.var : n * F.var;
  const sdS = Math.sqrt(varS);

  // ---- sorteios
  const somas = useMemo(() => {
    const s = criarSorteio(seed * 7919 + 13);
    const lista = new Float64Array(amostras);
    for (let i = 0; i < amostras; i += 1) {
      let soma = 0;
      if (F.copias) soma = n * F.sorteia(s);
      else for (let k = 0; k < n; k += 1) soma += F.sorteia(s);
      lista[i] = soma;
    }
    return lista;
  }, [seed, n, nomeFonte, amostras]);

  // ---- eixo: transforma o valor da soma no valor mostrado
  const transf = (v) => (escala === 'soma' ? v : escala === 'media' ? v / n : (v - muS) / sdS);
  const muEixo = escala === 'soma' ? muS : escala === 'media' ? F.mu : 0;
  const sdEixo = escala === 'soma' ? sdS : escala === 'media' ? sdS / n : 1;

  // janela horizontal
  let x0;
  let x1;
  if (escala === 'padronizada') {
    x0 = -4;
    x1 = 4;
  } else if (escala === 'media') {
    x0 = Math.max(F.min, F.mu - 4.5 * sigma);
    x1 = Math.min(F.max, F.mu + 4.5 * sigma);
    if (F.discreta) {
      x0 -= 0.5;
      x1 += 0.5;
    }
  } else if (deslizante) {
    const sdMax = F.copias ? nMax * sigma : Math.sqrt(nMax) * sigma;
    x0 = 0;
    x1 = Math.min(nMax * F.max + 0.5, nMax * F.mu + 4.5 * sdMax);
  } else {
    x0 = Math.max(n * F.min - (F.discreta ? 0.5 : 0), muS - 4.5 * sdS);
    x1 = Math.min(n * F.max + (F.discreta ? 0.5 : 0), muS + 4.5 * sdS);
  }

  // ---- caixas do histograma
  // discreta: uma caixa por valor possível da soma (passo 1, ou n nas cópias);
  // contínua: caixas de largura redonda, alinhadas aos múltiplos da largura.
  const caixas = useMemo(() => {
    const lista = [];
    if (F.discreta) {
      const passoSoma = F.copias ? n : 1;
      const cont = new Map();
      for (let i = 0; i < somas.length; i += 1) cont.set(somas[i], (cont.get(somas[i]) ?? 0) + 1);
      const larg = Math.abs(transf(passoSoma) - transf(0));
      cont.forEach((c, v) => {
        const centro = transf(v);
        lista.push({a: centro - larg / 2, b: centro + larg / 2, dens: c / (amostras * larg), valor: v});
      });
    } else {
      const larg = passoRedondo(x1 - x0, 60);
      const cont = new Map();
      for (let i = 0; i < somas.length; i += 1) {
        const k = Math.floor(transf(somas[i]) / larg + 1e-9);
        cont.set(k, (cont.get(k) ?? 0) + 1);
      }
      cont.forEach((c, k) => {
        lista.push({a: k * larg, b: (k + 1) * larg, dens: c / (amostras * larg)});
      });
    }
    return lista;
  }, [somas, escala, nomeFonte, n, x0, x1]);

  const densNormal = (x) => phi((x - muEixo) / sdEixo) / sdEixo;

  // escala vertical: no eixo da soma com deslizante, fixa no n mínimo (a
  // soma se espalha e abaixa); no da média, fixa no n máximo (a média se
  // concentra e sobe); no padronizado, pelo que estiver na tela.
  let yMax;
  const picoNormal = densNormal(muEixo);
  if (deslizante && escala === 'soma') {
    // pico da soma no menor n: o da própria parcela quando nMin = 1
    let picoParcela = 1 / 6;
    if (!F.discreta) {
      const [a, b] = F.janelaParcela;
      picoParcela = 0;
      for (let k = 0; k <= 400; k += 1) picoParcela = Math.max(picoParcela, F.densidade(a + ((b - a) * k) / 400));
    }
    yMax = picoParcela * 1.15;
  } else if (deslizante && escala === 'media') {
    const sdMin = F.copias ? sigma : sigma / Math.sqrt(nMax);
    yMax = Math.max((phi(0) / sdMin) * 1.12, F.discreta ? 0.2 : 1.15);
  } else {
    let topo = curva ? picoNormal : 0;
    caixas.forEach((c) => {
      if (c.b > x0 && c.a < x1) topo = Math.max(topo, c.dens);
    });
    yMax = Math.max(escala === 'padronizada' ? 0.45 : 0, topo * 1.12);
  }

  const yBase = H - PB;
  const X = (x) => PL + ((x - x0) / (x1 - x0)) * (W - PL - PR);
  const Y = (d) => yBase - (Math.min(d, yMax) / yMax) * (yBase - PT);

  // limite (dado no eixo da soma)
  const limEixo = limite !== undefined ? transf(limite) : null;
  let acima = 0;
  if (limite !== undefined) {
    for (let i = 0; i < somas.length; i += 1) if (somas[i] > limite) acima += 1;
  }
  const zLim = limite !== undefined ? (limite - muS) / sdS : null;
  const normalAcima = zLim !== null ? 1 - Phi(zLim) : null;

  // marcas do eixo horizontal
  let marcasX;
  if (escala === 'padronizada') marcasX = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
  else marcasX = marcas(x0, x1, 7).filter((m) => m >= x0 - 1e-9 && m <= x1 + 1e-9);
  if (limEixo !== null) marcasX = marcasX.filter((m) => Math.abs(X(m) - X(limEixo)) > 30);

  // curva normal
  let caminho = '';
  if (curva) {
    const pts = [];
    for (let k = 0; k <= 320; k += 1) {
      const x = x0 + ((x1 - x0) * k) / 320;
      pts.push(`${k ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(densNormal(x)).toFixed(1)}`);
    }
    caminho = pts.join(' ');
  }

  // ---- gráfico da parcela
  const topP = H + 8;
  const baseP = H + HP - 24;
  let parcelaSvg = null;
  if (parcela) {
    if (F.discreta) {
      const px0 = 0.3;
      const px1 = 6.7;
      const PX = (x) => PL + 40 + ((x - px0) / (px1 - px0)) * (W - PL - PR - 80);
      const PY = (d) => baseP - (d / 0.2) * (baseP - topP - 8);
      parcelaSvg = (
        <g>
          {[1, 2, 3, 4, 5, 6].map((v) => (
            <g key={`p${v}`}>
              <rect x={PX(v) - 9} y={PY(1 / 6)} width={18} height={baseP - PY(1 / 6)} fill={tone(1)} opacity={0.75} />
              <SvgMath x={PX(v)} y={baseP + 11} math={String(v)} fontSize={11} space={30} />
            </g>
          ))}
          <line x1={PX(px0)} x2={PX(px1)} y1={baseP} y2={baseP} stroke={INK} />
          <SvgMath x={PX(6.6)} y={PY(1 / 6) - 2} anchor="end" math={'\\tfrac{1}{6}\\ \\text{cada}'} fontSize={11} halo space={70} />
        </g>
      );
    } else {
      const [px0, px1] = F.janelaParcela;
      const PX = (x) => PL + 40 + ((x - px0) / (px1 - px0)) * (W - PL - PR - 80);
      let pico = 0;
      for (let k = 0; k <= 200; k += 1) pico = Math.max(pico, F.densidade(px0 + ((px1 - px0) * k) / 200));
      const PY = (d) => baseP - (d / (pico * 1.15)) * (baseP - topP - 8);
      const pts = [`M ${PX(px0).toFixed(1)} ${baseP}`];
      for (let k = 0; k <= 400; k += 1) {
        const x = px0 + ((px1 - px0) * k) / 400;
        pts.push(`L ${PX(x).toFixed(1)} ${PY(F.densidade(x)).toFixed(1)}`);
      }
      pts.push(`L ${PX(px1).toFixed(1)} ${baseP} Z`);
      const mp = marcas(px0, px1, 5).filter((m) => m >= px0 && m <= px1);
      parcelaSvg = (
        <g>
          <path d={pts.join(' ')} fill={tone(1)} fillOpacity={0.35} stroke={tone(1)} strokeWidth={1.6} />
          <line x1={PX(px0)} x2={PX(px1)} y1={baseP} y2={baseP} stroke={INK} />
          {mp.map((m) => (
            <SvgMath key={`pm${m}`} x={PX(m)} y={baseP + 11} math={numTex(m, 2)} fontSize={11} space={40} />
          ))}
        </g>
      );
    }
  }
  const altura = parcela ? H + HP : H;

  const eixoTex = rotuloX ?? ROTULO_EIXO[escala];
  const un = F.unidade ?? '';
  const fmt = (v) => (Number.isInteger(v) && Math.abs(v) >= 1000 ? milharTex(v) : numTex(v, 3));
  const linhaEixo = (() => {
    if (escala === 'soma') {
      return `\\mathbb{E}[S_n] = n\\mu = ${fmt(muS)}${un},\\quad \\sigma_{S_n} = ${F.copias ? 'n\\sigma' : '\\sigma\\sqrt{n}'} ${igualOuAprox(sdS, 3)} ${fmt(sdS)}${un}`;
    }
    if (escala === 'media') {
      return `\\mathbb{E}[\\overline{X}_n] = \\mu = ${fmt(F.mu)}${un},\\quad \\sigma_{\\overline{X}_n} = ${F.copias ? '\\sigma' : '\\tfrac{\\sigma}{\\sqrt{n}}'} ${igualOuAprox(sdS / n, 3)} ${fmt(sdS / n)}${un}`;
    }
    return F.copias
      ? `Z_n = \\frac{S_n - n\\mu}{n\\sigma} = \\frac{X_1 - \\mu}{\\sigma}`
      : `Z_n = \\frac{S_n - n\\mu}{\\sigma\\sqrt{n}}:\\ \\text{média } 0,\\ \\text{variância } 1`;
  })();

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${altura}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Histograma de ${amostras} somas sorteadas de ${n} parcelas (${F.botao}), no ${BOTAO_EIXO[escala]}, com a curva normal por cima.`}
        >
          <defs>
            <clipPath id={`hs${uid}`}>
              <rect x={PL} y={PT - 4} width={W - PL - PR} height={yBase - PT + 4} />
            </clipPath>
          </defs>
          <SvgMath
            x={PL}
            y={PT - 6}
            anchor="start"
            math={`${milharTex(amostras)}\\text{ somas de } n = ${n} \\text{ ${n === 1 ? 'parcela' : 'parcelas'}}`}
            fontSize={12}
            space={300}
          />
          <g clipPath={`url(#hs${uid})`}>
            {caixas.map((c, i) => {
              if (c.b < x0 || c.a > x1) return null;
              const acimaLim = limite !== undefined && (F.discreta ? c.valor > limite : c.a >= limEixo - 1e-9);
              const xa = X(c.a);
              const xb = X(c.b);
              const gapPx = xb - xa > 4 ? 0.6 : 0;
              return (
                <rect
                  key={`c${i}`}
                  x={xa + gapPx}
                  y={Y(c.dens)}
                  width={Math.max(0.8, xb - xa - 2 * gapPx)}
                  height={yBase - Y(c.dens)}
                  fill={acimaLim ? tone(2) : tone(1)}
                  fillOpacity={acimaLim ? 0.9 : 0.55}
                />
              );
            })}
            {curva && <path d={caminho} fill="none" stroke={TEXTO} strokeWidth={2} />}
          </g>
          {limEixo !== null && limEixo >= x0 && limEixo <= x1 && (
            <g>
              <line x1={X(limEixo)} x2={X(limEixo)} y1={PT + 8} y2={yBase} stroke={tone(2)} strokeWidth={1.5} strokeDasharray="5 4" />
              <SvgMath x={X(limEixo)} y={yBase + 13} math={milharTex(limite)} fontSize={11} tone={2} halo space={50} />
            </g>
          )}
          <line x1={PL} x2={W - PR} y1={yBase} y2={yBase} stroke={INK} />
          {marcasX.map((m) => (
            <g key={`x${m}`}>
              <line x1={X(m)} x2={X(m)} y1={yBase} y2={yBase + 3} stroke={INK} />
              <SvgMath x={X(m)} y={yBase + 13} math={Number.isInteger(m) && Math.abs(m) >= 1000 ? milharTex(m) : numTex(m, 2)} fontSize={11} space={46} />
            </g>
          ))}
          <SvgMath x={(PL + W - PR) / 2} y={yBase + 31} math={`${eixoTex}${escala !== 'padronizada' && F.unidadeEixo ? `\\ (${F.unidadeEixo})` : ''}`} fontSize={12} space={200} />
          {parcela && (
            <g>
              <line x1={PL} x2={W - PR} y1={H - 2} y2={H - 2} stroke={GRID} />
              <SvgMath x={PL} y={topP + 4} anchor="start" math={`\\text{uma parcela: } ${F.discreta ? '\\text{um dado}' : F.nome}`} fontSize={12} space={260} />
              {parcelaSvg}
            </g>
          )}
        </svg>
        <p className={shared.legend} style={{textAlign: 'center', margin: '0.4rem 0 0'}}>
          <span style={{color: tone(1)}}>▮</span> somas sorteadas
          {curva && (
            <>
              {' '}&nbsp; <span style={{color: TEXTO}}>━</span> normal com a mesma média e a mesma variância
            </>
          )}
          {limite !== undefined && (
            <>
              {' '}&nbsp; <span style={{color: tone(2)}}>▮</span> acima de {milharTexto(limite)}{F.unidadeEixo ? ' ms' : ''}
            </>
          )}
        </p>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula
            math={`\\text{parcela: } ${F.discreta ? '\\text{um dado}' : F.nome},\\quad \\mu = ${fmt(F.mu)}${un},\\quad \\sigma ${igualOuAprox(sigma, 3)} ${fmt(sigma)}${un}`}
          />
        </p>
        <p className={shared.formula}>
          <Formula math={linhaEixo} />
        </p>
        {limite !== undefined && (
          <>
            <p className={shared.formula} style={{color: tone(2)}}>
              <Formula
                math={`\\text{nesta amostra, } S_n > ${milharTex(limite)}${un}:\\ ${milharTex(acima)} \\text{ de } ${milharTex(amostras)}\\ (${numTex((100 * acima) / amostras, 2, true)}\\%)`}
              />
            </p>
            <p className={shared.formula}>
              <Formula
                math={`\\text{pela normal: } 1 - \\Phi\\left(${numTex(zLim, 3)}\\right) \\approx ${numTex(100 * normalAcima, 2, true)}\\%`}
              />
            </p>
          </>
        )}
      </div>

      {deslizante && (
        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              <Formula math={`n = ${n}`} /> {n === 1 ? 'parcela' : 'parcelas'}
            </span>
            <input
              type="range"
              min={nMin}
              max={nMax}
              step={1}
              value={n}
              onChange={(e) => setN(Number(e.target.value))}
              aria-label="número de parcelas n"
            />
          </label>
        </div>
      )}
      <div className={shared.buttons}>
        {fontes &&
          fontes.map((f) => (
            <button key={f} type="button" aria-pressed={f === nomeFonte} onClick={() => setFonte(f)}
              style={f === nomeFonte ? {borderColor: 'var(--mv-tone-1)', fontWeight: 600} : undefined}>
              {FONTES[f].botao}
            </button>
          ))}
        {escalas &&
          escalas.map((e) => (
            <button key={e} type="button" aria-pressed={e === escala} onClick={() => setEscala(e)}
              style={e === escala ? {borderColor: 'var(--mv-tone-1)', fontWeight: 600} : undefined}>
              {BOTAO_EIXO[e]}
            </button>
          ))}
        <button type="button" onClick={() => setSeed((v) => v + 1)}>
          Sortear de novo
        </button>
      </div>
    </div>
  );
}
