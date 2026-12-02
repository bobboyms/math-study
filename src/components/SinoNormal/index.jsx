import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import useAnimation, {stage} from '../mathviz/useAnimation';
import shared from '../mathviz/explorer.module.css';
import {numTex, phi, Phi, parametrosTex} from '../probabilidade/distribuicoes';

// 12.12 Distribuição normal: quatro figuras da curva do sino.
//
// modo="normalizar" (animado): a curva e^{-z²/2}, de altura 1 e área √(2π),
//   encolhe na vertical, dividida por √(2π), até virar φ(z), de área 1.
// modo="esticar" (animado): φ vira N(x; μ, σ²) em três etapas: (1) a largura
//   estica por σ (a área total passa a σ), (2) a altura se divide por σ (a área
//   volta a 1), (3) o centro anda até μ. Uma faixa z ∈ [0,5; 1,5] acompanha a
//   curva: a largura dela é multiplicada por σ, a altura dividida por σ, e a
//   área volta ao valor do começo. Botões com os casos (μ, σ).
// modo="momentos" (deslizante b): z φ(z) ou z² φ(z) de −b a b; a metade da
//   direita no tom 1, a da esquerda no tom 2 (em z φ(z), negativa). O painel
//   mostra as duas metades e a soma.
// modo="caudas" (deslizante z): as duas caudas de φ, z ≤ −z0 e z ≥ z0, no
//   tom 2 (mesma área); o painel mostra Φ(−z0) = 1 − Φ(z0).

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const TEXTO = 'var(--ifm-font-color-base)';
const W = 520;
const PL = 46;
const PR = 14;
const PT = 34;
const PB = 30;
const R2PI = Math.sqrt(2 * Math.PI);
const gauss = (z) => Math.exp((-z * z) / 2);

function eixos({x0, x1, y0, y1, H}) {
  const yBase = H - PB;
  const X = (x) => PL + ((x - x0) / (x1 - x0)) * (W - PL - PR);
  const Y = (y) => yBase - ((y - y0) / (y1 - y0)) * (yBase - PT);
  return {X, Y, yBase};
}

function caminho(g, a, b, X, Y, n = 300) {
  const pts = [];
  for (let k = 0; k <= n; k += 1) {
    const x = a + ((b - a) * k) / n;
    pts.push(`${k ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(g(x)).toFixed(1)}`);
  }
  return pts.join(' ');
}

function area(g, a, b, X, Y, n = 160) {
  if (!(b > a)) return '';
  return `${caminho(g, a, b, X, Y, n)} L ${X(b).toFixed(1)} ${Y(0).toFixed(1)} L ${X(a).toFixed(1)} ${Y(0).toFixed(1)} Z`;
}

function Grade({X, Y, yBase, ticksX, ticksY, y0 = 0}) {
  return (
    <>
      {ticksY.map((t) => (
        <g key={`y${t}`}>
          <line x1={PL} x2={W - PR} y1={Y(t)} y2={Y(t)} stroke={GRID} strokeWidth={0.8} />
          <SvgMath x={PL - 6} y={Y(t)} anchor="end" math={numTex(t, 3)} fontSize={11} space={40} />
        </g>
      ))}
      <line x1={PL} x2={PL} y1={PT - 6} y2={yBase} stroke={INK} />
      <line x1={PL} x2={W - PR} y1={Y(0)} y2={Y(0)} stroke={INK} />
      {ticksX.map((t) => (
        <g key={`x${t}`}>
          <line x1={X(t)} x2={X(t)} y1={Y(0)} y2={Y(0) + 3} stroke={INK} />
          <SvgMath x={X(t)} y={Math.max(Y(0), Y(y0)) + 13} math={numTex(t, 2)} fontSize={11} space={40} />
        </g>
      ))}
    </>
  );
}

const svgStyle = {display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'};

// ------------------------------------------------------------- normalizar
function Normalizar({explorer, caption}) {
  const DUR = 3.4;
  const anim = useAnimation({duration: DUR});
  const s = stage(anim.t, 0.6, 2.8);
  const h = 1 - s * (1 - 1 / R2PI);
  const H = 270;
  const x0 = -4;
  const x1 = 4;
  const {X, Y, yBase} = eixos({x0, x1, y0: 0, y1: 1.12, H});
  const g = (z) => h * gauss(z);
  const fim = s > 0.98;
  const comeco = s < 0.02;
  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}} ref={anim.ref}>
        <svg viewBox={`0 0 ${W} ${H}`} style={svgStyle} role="img" aria-label="A curva e elevado a menos z ao quadrado sobre 2 encolhe na vertical até a curva normal padrão, de área 1.">
          <Grade X={X} Y={Y} yBase={yBase} x0={x0} x1={x1} ticksX={[-4, -3, -2, -1, 0, 1, 2, 3, 4]} ticksY={[0.25, 0.5, 0.75, 1]} />
          <path d={area(g, x0, x1, X, Y)} fill={tone(1)} opacity={0.3} />
          {!comeco && <path d={caminho(gauss, x0, x1, X, Y)} fill="none" stroke={INK} strokeWidth={1.4} strokeDasharray="5 4" />}
          <path d={caminho(g, x0, x1, X, Y)} fill="none" stroke={TEXTO} strokeWidth={2.2} />
          {/* altura no centro */}
          <line x1={X(0)} x2={X(0) + 30} y1={Y(h)} y2={Y(h)} stroke={tone(1)} strokeWidth={1.4} />
          <SvgMath x={X(0) + 34} y={Y(h)} anchor="start" math={`${numTex(h, 4)}`} fontSize={12} tone={1} halo space={70} />
          {!comeco && (
            <SvgMath x={X(-1.15)} y={Y(gauss(1.15)) - 4} anchor="end" math={'e^{-z^2/2}'} fontSize={13} halo space={90} />
          )}
          {comeco && (
            <SvgMath x={X(1.15) + 6} y={Y(gauss(1.15)) - 4} anchor="start" math={'e^{-z^2/2}'} fontSize={13} halo space={120} />
          )}
          {fim && (
            <SvgMath
              x={X(1.75)}
              y={Y(0.42)}
              anchor="start"
              math={'\\varphi(z) = \\frac{1}{\\sqrt{2\\pi}}\\,e^{-z^2/2}'}
              fontSize={13}
              halo
              space={200}
            />
          )}
          <SvgMath x={X(0)} y={Y(h * 0.35)} math={`\\text{área} ${fim ? '=' : '\\approx'} ${numTex(h * R2PI, 4)}`} fontSize={12} tone={1} halo space={130} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula
            math={
              fim
                ? '\\text{altura no centro} = \\frac{1}{\\sqrt{2\\pi}} \\approx 0{,}3989 \\qquad \\text{área} = \\frac{1}{\\sqrt{2\\pi}} \\times \\sqrt{2\\pi} = 1'
                : `\\text{altura no centro} ${h === 1 ? '=' : '\\approx'} ${numTex(h, 4)} \\qquad \\text{área} \\approx ${numTex(h, 4)} \\times \\sqrt{2\\pi} \\approx ${numTex(h * R2PI, 4)}`
            }
          />
        </p>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => anim.play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------- esticar
function Esticar({casos, explorer, caption}) {
  const DUR = 5.4;
  const anim = useAnimation({duration: DUR});
  const [caso, setCaso] = useState(0);
  const {mu, sigma} = casos[caso];
  const t = anim.t;
  const s1 = stage(t, 0.5, 1.7);
  const s2 = stage(t, 2.1, 3.3);
  const s3 = stage(t, 3.7, 4.9);
  const larg = 1 + (sigma - 1) * s1;
  const alt = 1 + (sigma - 1) * s2;
  const m = mu * s3;
  const g = (x) => phi((x - m) / larg) / alt;
  const H = 280;
  const x0 = -7;
  const x1 = 11;
  const yTop = 0.9;
  const {X, Y, yBase} = eixos({x0, x1, y0: 0, y1: yTop, H});
  const z1 = 0.5;
  const z2 = 1.5;
  const fa = m + larg * z1;
  const fb = m + larg * z2;
  const areaFaixa = ((Phi(z2) - Phi(z1)) * larg) / alt;
  const etapa = t < 0.5 ? 0 : t < 2.0 ? 1 : t < 3.6 ? 2 : 3;
  const textos = [
    '\\text{começo: } \\varphi(x)',
    `\\text{1. largura} \\times ${numTex(sigma, 2)}`,
    `\\text{2. altura} \\div ${numTex(sigma, 2)}`,
    `\\text{3. centro em } ${numTex(mu, 2)}`,
  ];
  const fim = t >= DUR - 1e-6;
  const ticks = [];
  for (let k = -6; k <= 10; k += 2) ticks.push(k);
  const rotFinal = `\\mathcal{N}(x;\\ ${parametrosTex([mu, Number((sigma * sigma).toFixed(4))])})`;
  const xPico = m;
  const hPico = g(xPico);
  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}} ref={anim.ref}>
        <svg viewBox={`0 0 ${W} ${H}`} style={svgStyle} role="img" aria-label="A curva normal padrão estica na largura, encolhe na altura pelo mesmo fator e anda até a média; a faixa destacada muda de forma e mantém a área.">
          <Grade X={X} Y={Y} yBase={yBase} x0={x0} x1={x1} ticksX={ticks} ticksY={[0.2, 0.4, 0.6, 0.8]} />
          {t > 0.5 && <path d={caminho(phi, x0, x1, X, Y)} fill="none" stroke={INK} strokeWidth={1.3} strokeDasharray="5 4" />}
          <path d={area(g, fa, fb, X, Y)} fill={tone(1)} opacity={0.4} />
          <path d={caminho(g, x0, x1, X, Y, 500)} fill="none" stroke={TEXTO} strokeWidth={2.2} />
          {/* largura da faixa, embaixo do eixo */}
          <line x1={X(fa)} x2={X(fb)} y1={yBase + 4} y2={yBase + 4} stroke={tone(1)} strokeWidth={3} />
          <SvgMath x={W - PR} y={PT - 18} anchor="end" math={textos[etapa]} fontSize={13} tone={etapa === 0 ? undefined : 2} halo space={260} />
          {t > 0.5 && (
            <SvgMath
              x={mu < 0 ? X(1.4) : X(-1.6)}
              y={Y(phi(1.5)) - 4}
              anchor={mu < 0 ? 'start' : 'end'}
              math={'\\varphi(x)'}
              fontSize={12}
              halo
              space={80}
            />
          )}
          {fim && (
            <SvgMath
              x={X(xPico + Math.max(1.2 * sigma, 1.2))}
              y={Math.max(Y(hPico * 0.8), PT + 8)}
              anchor="start"
              math={rotFinal}
              fontSize={13}
              halo
              space={220}
            />
          )}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula} style={{color: tone(1)}}>
          <Formula
            math={`\\text{faixa: largura } ${numTex(larg, 2)}\\ (\\text{era } 1), \\quad \\text{área} ${igual(areaFaixa)} ${numTex(areaFaixa, 4)}\\ (\\text{era } ${numTex(Phi(z2) - Phi(z1), 4)})`}
          />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\text{altura no centro} \\approx ${numTex(hPico, 4)}, \\quad \\text{área total} = \\frac{${numTex(larg, 2)}}{${numTex(alt, 2)}} ${igual(larg / alt)} ${numTex(larg / alt, 3)}`} />
        </p>
      </div>
      <div className={shared.buttons}>
        {casos.map((c, i) => (
          <button
            key={`c${i}`}
            type="button"
            aria-pressed={caso === i}
            style={caso === i ? {borderColor: tone(1), borderWidth: 2} : undefined}
            onClick={() => {
              setCaso(i);
              anim.play();
            }}
          >
            <Formula math={`\\mu = ${numTex(c.mu, 2)},\\ \\sigma = ${numTex(c.sigma, 2)}`} />
          </button>
        ))}
        <button type="button" onClick={() => anim.play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}

const igual = (v) => (Math.abs(v - Number(v.toFixed(4))) < 1e-9 ? '=' : '\\approx');

// ------------------------------------------------------------- momentos
function Momentos({explorer, caption, b: bInicial = 4}) {
  const [qual, setQual] = useState(1);
  const [b, setB] = useState(bInicial);
  const g = qual === 1 ? (z) => z * phi(z) : (z) => z * z * phi(z);
  // metades exatas: ∫_0^b z φ = (1 − e^{−b²/2})/√(2π);
  // ∫_0^b z² φ = Φ(b) − 1/2 − b φ(b) (partes)
  const direita = qual === 1 ? (1 - gauss(b)) / R2PI : Phi(b) - 0.5 - b * phi(b);
  const esquerda = qual === 1 ? -direita : direita;
  const H = 290;
  const x0 = -4.2;
  const x1 = 4.2;
  const y0 = -0.32;
  const y1 = 0.36;
  const {X, Y, yBase} = eixos({x0, x1, y0, y1, H});
  const nome = qual === 1 ? 'z\\,\\varphi(z)' : 'z^2\\varphi(z)';
  const yRot = qual === 1 ? 0.12 : 0.1;
  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg viewBox={`0 0 ${W} ${H}`} style={svgStyle} role="img" aria-label="Gráfico de z vezes phi de z, ou de z ao quadrado vezes phi de z, com as áreas das duas metades pintadas.">
          {[-0.2, -0.1, 0.1, 0.2, 0.3].map((tt) => (
            <g key={`y${tt}`}>
              <line x1={PL} x2={W - PR} y1={Y(tt)} y2={Y(tt)} stroke={GRID} strokeWidth={0.8} />
              <SvgMath x={PL - 6} y={Y(tt)} anchor="end" math={numTex(tt, 2)} fontSize={11} space={40} />
            </g>
          ))}
          <line x1={PL} x2={PL} y1={PT - 6} y2={yBase} stroke={INK} />
          <line x1={PL} x2={W - PR} y1={Y(0)} y2={Y(0)} stroke={INK} />
          {[-4, -3, -2, -1, 1, 2, 3, 4].map((tt) => (
            <g key={`x${tt}`}>
              <line x1={X(tt)} x2={X(tt)} y1={Y(0) - 3} y2={Y(0) + 3} stroke={INK} />
              <SvgMath x={X(tt)} y={yBase + 13} math={numTex(tt)} fontSize={11} space={40} />
            </g>
          ))}
          <path d={area(g, 0, b, X, Y)} fill={tone(1)} opacity={0.4} />
          <path d={area(g, -b, 0, X, Y)} fill={qual === 1 ? tone(2) : tone(1)} opacity={0.4} />
          <path d={caminho(phi, x0, x1, X, Y)} fill="none" stroke={INK} strokeWidth={1.2} strokeDasharray="5 4" />
          <path d={caminho(g, x0, x1, X, Y)} fill="none" stroke={TEXTO} strokeWidth={2.2} />
          {[-b, b].map((e) => (
            <line key={`e${e}`} x1={X(e)} x2={X(e)} y1={Y(0) - 6} y2={Y(0) + 6} stroke={tone(1)} strokeWidth={2} />
          ))}
          <SvgMath x={X(1.5)} y={Y(yRot)} math={numTex(direita, 4)} fontSize={12} tone={1} halo space={80} />
          <SvgMath x={X(-1.5)} y={Y(qual === 1 ? -yRot : yRot)} math={numTex(esquerda, 4)} fontSize={12} tone={qual === 1 ? 2 : 1} halo space={80} />
          <SvgMath x={X(2.6)} y={Y(qual === 1 ? 0.24 : 0.27)} anchor="start" math={nome} fontSize={13} halo space={110} />
          <SvgMath x={X(0.25)} y={Y(0.33)} anchor="start" math={'\\varphi(z)'} fontSize={12} halo space={70} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula
            math={`\\int_{-${numTex(b, 2)}}^{0} ${nome}\\,dz + \\int_{0}^{${numTex(b, 2)}} ${nome}\\,dz \\approx ${numTex(esquerda, 4)} + ${numTex(direita, 4)} = ${numTex(esquerda + direita, 4)}`}
          />
        </p>
        <p className={shared.formula}>
          <Formula math={qual === 1 ? `\\text{cada metade} \\to \\pm\\frac{1}{\\sqrt{2\\pi}} \\approx \\pm 0{,}3989` : `\\text{cada metade} \\to \\frac{1}{2}, \\quad \\text{total} \\to 1`} />
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            <Formula math={`b = ${numTex(b, 2)}`} />
          </span>
          <input type="range" min={0} max={4} step={0.05} value={b} onChange={(e) => setB(Number(e.target.value))} aria-label="valor de b" />
        </label>
      </div>
      <div className={shared.buttons}>
        {[1, 2].map((q) => (
          <button
            key={`q${q}`}
            type="button"
            aria-pressed={qual === q}
            style={qual === q ? {borderColor: tone(1), borderWidth: 2} : undefined}
            onClick={() => setQual(q)}
          >
            <Formula math={q === 1 ? 'z\\,\\varphi(z)' : 'z^2\\varphi(z)'} />
          </button>
        ))}
      </div>
    </div>
  );
}

// ------------------------------------------------------------- caudas
function Caudas({explorer, caption, z: zInicial = 1}) {
  const [z, setZ] = useState(zInicial);
  const H = 270;
  const x0 = -4;
  const x1 = 4;
  const {X, Y, yBase} = eixos({x0, x1, y0: 0, y1: 0.45, H});
  const cauda = Phi(-z);
  const yLab = Math.max(phi(z) + 0.05, 0.07);
  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg viewBox={`0 0 ${W} ${H}`} style={svgStyle} role="img" aria-label="Curva normal padrão com as duas caudas pintadas da mesma cor: à esquerda de menos z e à direita de z.">
          <Grade X={X} Y={Y} yBase={yBase} x0={x0} x1={x1} ticksX={[-4, -3, -2, -1, 0, 1, 2, 3, 4].filter((t) => Math.abs(Math.abs(t) - z) > 0.3)} ticksY={[0.1, 0.2, 0.3, 0.4]} />
          <path d={area(phi, -z, z, X, Y)} fill={tone(1)} opacity={0.18} />
          <path d={area(phi, x0, -z, X, Y)} fill={tone(2)} opacity={0.55} />
          <path d={area(phi, z, x1, X, Y)} fill={tone(2)} opacity={0.55} />
          <path d={caminho(phi, x0, x1, X, Y)} fill="none" stroke={TEXTO} strokeWidth={2.2} />
          {[-z, z].map((e) => (
            <line key={`e${e}`} x1={X(e)} x2={X(e)} y1={Y(0)} y2={Y(phi(e))} stroke={tone(2)} strokeWidth={1.6} />
          ))}
          <SvgMath x={X(-z)} y={yBase + 13} math={`-${numTex(z, 2)}`} fontSize={11} tone={2} halo space={50} />
          <SvgMath x={X(z)} y={yBase + 13} math={numTex(z, 2)} fontSize={11} tone={2} halo space={50} />
          <SvgMath x={X(-z) - 6} y={Y(yLab)} anchor="end" math={`\\Phi(-${numTex(z, 2)})`} fontSize={12} tone={2} halo space={110} />
          <SvgMath x={X(z) + 6} y={Y(yLab)} anchor="start" math={`1 - \\Phi(${numTex(z, 2)})`} fontSize={12} tone={2} halo space={120} />
          <SvgMath x={X(0)} y={Y(0.43)} math={'\\varphi(z)'} fontSize={12} halo space={60} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula} style={{color: tone(2)}}>
          <Formula
            math={`\\Phi(-${numTex(z, 2)}) \\approx ${numTex(cauda, 4, true)} \\qquad 1 - \\Phi(${numTex(z, 2)}) \\approx 1 - ${numTex(Phi(z), 4, true)} = ${numTex(1 - Number(Phi(z).toFixed(4)), 4, true)}`}
          />
        </p>
        <p className={shared.formula}>
          <Formula math={`P(-${numTex(z, 2)} \\le Z \\le ${numTex(z, 2)}) = 2\\Phi(${numTex(z, 2)}) - 1 \\approx ${numTex(2 * Phi(z) - 1, 4, true)}`} />
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            <Formula math={`z = ${numTex(z, 2)}`} />
          </span>
          <input type="range" min={0} max={3} step={0.05} value={z} onChange={(e) => setZ(Number(e.target.value))} aria-label="valor de z" />
        </label>
      </div>
    </div>
  );
}

export default function SinoNormal({modo = 'normalizar', casos = [{mu: 3, sigma: 2}, {mu: -2, sigma: 0.5}], explorer, caption, ...resto}) {
  if (modo === 'esticar') return <Esticar casos={casos} explorer={explorer ?? 'sino-esticar'} caption={caption} />;
  if (modo === 'momentos') return <Momentos explorer={explorer ?? 'sino-momentos'} caption={caption} {...resto} />;
  if (modo === 'caudas') return <Caudas explorer={explorer ?? 'sino-caudas'} caption={caption} {...resto} />;
  return <Normalizar explorer={explorer ?? 'sino-normalizar'} caption={caption} />;
}
