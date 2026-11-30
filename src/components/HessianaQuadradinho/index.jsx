import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import useAnimation, {stage} from '../mathviz/useAnimation';
import shared from '../mathviz/explorer.module.css';

// As duas ordens da derivada mista usam os mesmos quatro cantos (lição 9.39).
//
// f(x, y) = x²y no retângulo de cantos (1 ± 0,5; 2 ± 0,5). "Primeiro em x":
// as inclinações em x nos lados de cima e de baixo (azul), e depois quanto
// essa inclinação muda subindo (laranja). "Primeiro em y": as inclinações em
// y nos lados da direita e da esquerda (laranja), e depois quanto ela muda
// andando para a direita (azul). Nas duas ordens a conta junta os mesmos
// quatro valores, com os mesmos sinais, que aparecem no fim.

const W = 480;
const H = 345;
const L = 120;
const R = 320;
const T = 62;
const B = 262;
const tone = (k) => `var(--mv-tone-${k})`;

const f = (x, y) => x * x * y;
const a = 1;
const b = 2;
const h = 0.5;
const k = 0.5;
const v = {
  tr: f(a + h, b + k),
  tl: f(a - h, b + k),
  br: f(a + h, b - k),
  bl: f(a - h, b - k),
};
const tex = (n) => String(Number(n.toFixed(4))).replace('.', '{,}');

function Arrow({x1, y1, x2, y2, k: kk, width = 2.4}) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const s = 8;
  const head = (x, y, an) => `M ${x} ${y} L ${x - s * Math.cos(an - 0.45)} ${y - s * Math.sin(an - 0.45)} L ${x - s * Math.cos(an + 0.45)} ${y - s * Math.sin(an + 0.45)} Z`;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={tone(kk)} strokeWidth={width} />
      <path d={head(x2, y2, ang)} fill={tone(kk)} />
    </g>
  );
}

export default function HessianaQuadradinho({caption}) {
  const [mode, setMode] = useState('x');
  const {ref, t, play, playing} = useAnimation({duration: 4.2});
  const s1 = stage(t, 0.2, 1.2);
  const s2 = stage(t, 1.6, 2.6);
  const s3 = stage(t, 3.0, 3.8);
  const first = mode === 'x' ? 1 : 2;
  const second = mode === 'x' ? 2 : 1;
  const cx = (L + R) / 2;
  const cy = (T + B) / 2;

  const corner = (x, y, val, anchor, dy) => (
    <g>
      <circle cx={x} cy={y} r={5} fill="var(--ifm-font-color-base)" />
      <SvgMath x={x + (anchor === 'end' ? -10 : 10)} y={y + dy} anchor={anchor} math={tex(val)} fontSize={14} space={70} />
    </g>
  );
  const sign = (x, y, plus) => (
    <g opacity={s3}>
      <circle cx={x} cy={y} r={10} fill="var(--mv-paper)" stroke={tone(3)} strokeWidth={1.8} />
      <SvgMath x={x} y={y} math={plus ? '+' : '-'} fontSize={15} tone={3} space={20} />
    </g>
  );

  const topSlope = (v.tr - v.tl) / (2 * h);
  const botSlope = (v.br - v.bl) / (2 * h);
  const rightSlope = (v.tr - v.br) / (2 * k);
  const leftSlope = (v.tl - v.bl) / (2 * k);

  const linhas =
    mode === 'x'
      ? [
          `\\text{em cima: } \\frac{${tex(v.tr)} - ${tex(v.tl)}}{1} = ${tex(topSlope)}`,
          `\\text{embaixo: } \\frac{${tex(v.br)} - ${tex(v.bl)}}{1} = ${tex(botSlope)}`,
          `\\text{subindo: } \\frac{${tex(topSlope)} - ${tex(botSlope)}}{1} = ${tex(topSlope - botSlope)}`,
        ]
      : [
          `\\text{à direita: } \\frac{${tex(v.tr)} - ${tex(v.br)}}{1} = ${tex(rightSlope)}`,
          `\\text{à esquerda: } \\frac{${tex(v.tl)} - ${tex(v.bl)}}{1} = ${tex(leftSlope)}`,
          `\\text{indo à direita: } \\frac{${tex(rightSlope)} - ${tex(leftSlope)}}{1} = ${tex(rightSlope - leftSlope)}`,
        ];

  return (
    <div className={shared.wrapper} data-explorer="hessiana-quadradinho">
      <div className={shared.buttons} role="group" aria-label="Escolha a ordem" style={{marginTop: 0, marginBottom: '0.5rem'}}>
        {[
          ['x', 'Primeiro em x, depois em y'],
          ['y', 'Primeiro em y, depois em x'],
        ].map(([m, label]) => (
          <button
            key={m}
            type="button"
            aria-pressed={m === mode}
            style={m === mode ? {fontWeight: 700, borderColor: 'var(--mv-tone-1)'} : undefined}
            onClick={() => {
              setMode(m);
              play();
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="Retângulo com cantos em (0,5; 1,5), (1,5; 1,5), (0,5; 2,5) e (1,5; 2,5), com o valor de x²y em cada canto."
        >
          <rect x={L} y={T} width={R - L} height={B - T} fill="none" stroke="var(--ifm-color-emphasis-500)" strokeWidth={1.4} />
          {/* etapa 1: os dois lados da primeira derivada */}
          {mode === 'x' ? (
            <g opacity={s1}>
              <line x1={L} y1={T} x2={R} y2={T} stroke={tone(1)} strokeWidth={4.5} />
              <line x1={L} y1={B} x2={R} y2={B} stroke={tone(1)} strokeWidth={4.5} />
              <SvgMath x={cx} y={T + 22} math={`\\text{inclinação em } x = ${tex(topSlope)}`} fontSize={13} tone={1} space={200} />
              <SvgMath x={cx} y={B - 22} math={`\\text{inclinação em } x = ${tex(botSlope)}`} fontSize={13} tone={1} space={200} />
            </g>
          ) : (
            <g opacity={s1}>
              <line x1={L} y1={T} x2={L} y2={B} stroke={tone(2)} strokeWidth={4.5} />
              <line x1={R} y1={T} x2={R} y2={B} stroke={tone(2)} strokeWidth={4.5} />
              <SvgMath x={L + 12} y={cy + 34} anchor="start" math={`\\text{em } y\\text{: } ${tex(leftSlope)}`} fontSize={13} tone={2} space={90} />
              <SvgMath x={R - 12} y={cy + 34} anchor="end" math={`\\text{em } y\\text{: } ${tex(rightSlope)}`} fontSize={13} tone={2} space={90} />
            </g>
          )}
          {/* etapa 2: a variação da inclinação, na outra direção */}
          {mode === 'x' ? (
            <g opacity={s2}>
              <Arrow x1={R + 44} y1={B - 6} x2={R + 44} y2={T + 6} k={second} />
              <SvgMath x={R + 54} y={cy} anchor="start" math={`\\frac{${tex(topSlope)} - ${tex(botSlope)}}{1} = ${tex(topSlope - botSlope)}`} fontSize={14} tone={second} space={W - R - 56} />
            </g>
          ) : (
            <g opacity={s2}>
              <Arrow x1={L + 6} y1={B + 46} x2={R - 6} y2={B + 46} k={second} />
              <SvgMath x={cx} y={B + 70} math={`\\frac{${tex(rightSlope)} - ${tex(leftSlope)}}{1} = ${tex(rightSlope - leftSlope)}`} fontSize={14} tone={second} space={260} />
            </g>
          )}
          {/* centro */}
          <circle cx={cx} cy={cy} r={4} fill="var(--ifm-color-emphasis-600)" />
          <SvgMath x={cx} y={cy - 16} math={'(1,\\ 2)'} fontSize={13} space={80} />
          {/* cantos com os valores de f */}
          {corner(R, T, v.tr, 'start', -14)}
          {corner(L, T, v.tl, 'end', -14)}
          {corner(R, B, v.br, 'start', 14)}
          {corner(L, B, v.bl, 'end', 14)}
          {/* etapa 3: os sinais, iguais nas duas ordens */}
          {sign(R - 18, T + 46, true)}
          {sign(L + 18, T + 46, false)}
          {sign(R - 18, B - 46, false)}
          {sign(L + 18, B - 46, true)}
          <SvgMath x={L - 10} y={T - 32} anchor="end" math={'(0{,}5;\\ 2{,}5)'} fontSize={11} space={100} />
          <SvgMath x={R + 10} y={T - 32} anchor="start" math={'(1{,}5;\\ 2{,}5)'} fontSize={11} space={100} />
          <SvgMath x={L - 10} y={B + 30} anchor="end" math={'(0{,}5;\\ 1{,}5)'} fontSize={11} space={100} />
          <SvgMath x={R + 10} y={B + 30} anchor="start" math={'(1{,}5;\\ 1{,}5)'} fontSize={11} space={100} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        {linhas.map((s, i) => (
          <p key={`${mode}${i}`} className={shared.formula} style={{color: tone(i < 2 ? first : second)}}>
            <Formula math={s} />
          </p>
        ))}
        <p className={shared.formula} style={{color: tone(3)}}>
          <Formula math={`\\text{nas duas ordens: } \\frac{${tex(v.tr)} - ${tex(v.br)} - ${tex(v.tl)} + ${tex(v.bl)}}{1} = ${tex(v.tr - v.br - v.tl + v.bl)}`} />
        </p>
      </div>
      <div className={shared.buttons}>
        <button type="button" disabled={playing} onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
