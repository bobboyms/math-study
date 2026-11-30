import React, {useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {numText, numTex, eqTex} from '../MapaDeNivel/contorno';

// Chegar à origem por um caminho e ler o perfil (lição 9.32).
//
// À esquerda, a vista de cima: o quadrado −1 ≤ x, y ≤ 1 e o caminho
// escolhido, uma reta y = mx ou uma parábola y = kx², passando pela origem.
// À direita, o perfil: a altura f(x, y) nos pontos do caminho, desenhada
// contra o x do ponto. Na origem, o perfil tem uma bolinha vazada na altura
// para onde ele vai (o limite por esse caminho) e um ponto cheio no valor
// f(0, 0). O deslizante troca a inclinação m (ou a abertura k); com mais de
// uma família, botões trocam retas por parábolas.
//
// O limite por cada caminho vem da lição (`limite`, função do parâmetro, e
// `limiteTex`, a fórmula), e não de uma conta numérica, para o painel
// escrever o valor exato.

const toneVar = (t) => (t ? `var(--mv-tone-${t})` : 'var(--mv-guide)');
const INK = 'var(--ifm-color-emphasis-700)';

const S = 200; // lado de cada painel (viewBox)
const PAD = 26;

function caminho(tipo, p) {
  return tipo === 'parabola' ? (x) => p * x * x : (x) => p * x;
}

function equacao(tipo, p) {
  const c = numTex(p, 2);
  if (tipo === 'parabola') {
    if (Math.abs(p) < 1e-9) return 'y = 0';
    if (Math.abs(p - 1) < 1e-9) return 'y = x^2';
    if (Math.abs(p + 1) < 1e-9) return 'y = -x^2';
    return `y = ${c}x^2`;
  }
  if (Math.abs(p) < 1e-9) return 'y = 0';
  if (Math.abs(p - 1) < 1e-9) return 'y = x';
  if (Math.abs(p + 1) < 1e-9) return 'y = -x';
  return `y = ${c}x`;
}

export default function LimContPerfil({
  f,
  familias,
  valorOrigem = 0,
  fname = 'f',
  zRange = [-0.6, 0.6],
  zTicks = [-0.5, 0.5],
  zTickTex = ['-\\tfrac{1}{2}', '\\tfrac{1}{2}'],
  caption,
  explorer = 'lim-cont-perfil',
}) {
  const [ifam, setIfam] = useState(0);
  const fam = familias[ifam];
  const [params, setParams] = useState(() => familias.map((g) => g.inicial));
  const p = params[ifam];
  const yOf = caminho(fam.tipo, p);
  const lim = fam.limite(p);

  // painel do mapa: x, y em [−1, 1]
  const MX = (x) => PAD + ((x + 1) / 2) * (S - 2 * PAD);
  const MY = (y) => S - PAD - ((y + 1) / 2) * (S - 2 * PAD);
  // painel do perfil: x em [−1, 1], z em zRange
  const OX = S + 30;
  const PXf = (x) => OX + PAD + ((x + 1) / 2) * (S - 2 * PAD);
  const PZ = (z) => S - PAD - ((z - zRange[0]) / (zRange[1] - zRange[0])) * (S - 2 * PAD);

  const trilhaMapa = useMemo(() => {
    const pts = [];
    const n = 200;
    let d = '';
    let pen = false;
    for (let k = 0; k <= n; k += 1) {
      const x = -1 + (2 * k) / n;
      const y = yOf(x);
      if (y < -1.0001 || y > 1.0001) {
        pen = false;
        continue;
      }
      d += `${pen ? 'L' : 'M'} ${MX(x).toFixed(1)} ${MY(y).toFixed(1)} `;
      pen = true;
      pts.push([x, y]);
    }
    return d;
  }, [fam.tipo, p]);

  const perfil = useMemo(() => {
    // amostras mais densas perto da origem, onde o perfil pode ter um pico estreito
    const xs = [];
    const n = 900;
    for (let k = 1; k <= n; k += 1) {
      const u = k / n; // 0 a 1
      const x = u * u * 0.35 + u * 0.65; // densidade maior perto de 0
      xs.push(x);
    }
    const lado = (sgn) => {
      let d = '';
      let pen = false;
      xs.forEach((ax) => {
        const x = sgn * ax;
        const z = f(x, yOf(x));
        if (!Number.isFinite(z) || z < zRange[0] - 1e-9 || z > zRange[1] + 1e-9) {
          pen = false;
          return;
        }
        d += `${pen ? 'L' : 'M'} ${PXf(x).toFixed(2)} ${PZ(z).toFixed(2)} `;
        pen = true;
      });
      return d;
    };
    return [lado(-1), lado(1)];
  }, [fam.tipo, p, f]);

  const svg = (
    <svg
      viewBox={`0 0 ${2 * S + 30} ${S + 28}`}
      style={{display: 'block', width: '100%', maxWidth: 560, height: 'auto', margin: '0 auto'}}
      role="img"
      aria-label={`À esquerda, o caminho ${equacao(fam.tipo, p)} chegando à origem, visto de cima. À direita, o valor de ${fname} ao longo desse caminho.`}
    >
      {/* mapa */}
      <rect x={MX(-1)} y={MY(1)} width={MX(1) - MX(-1)} height={MY(-1) - MY(1)} fill="none" stroke="var(--mv-guide)" />
      <line x1={MX(-1)} y1={MY(0)} x2={MX(1)} y2={MY(0)} stroke={INK} strokeWidth={1} />
      <line x1={MX(0)} y1={MY(-1)} x2={MX(0)} y2={MY(1)} stroke={INK} strokeWidth={1} />
      <SvgMath x={MX(1) + 9} y={MY(0)} math="x" fontSize={14} />
      <SvgMath x={MX(0) + 7} y={MY(1) + 9} math="y" fontSize={14} anchor="start" />
      <SvgMath x={MX(1)} y={MY(-1) + 13} math="1" fontSize={12} />
      <SvgMath x={MX(-1)} y={MY(-1) + 13} math="-1" fontSize={12} />
      <path d={trilhaMapa} fill="none" stroke={toneVar(2)} strokeWidth={2.6} />
      <circle cx={MX(0)} cy={MY(0)} r={4} fill={toneVar(3)} stroke="var(--mv-paper)" strokeWidth={1.5} />
      <SvgMath x={(MX(-1) + MX(1)) / 2} y={9} math="\text{o caminho, visto de cima}" fontSize={13} />

      {/* perfil */}
      <rect x={PXf(-1)} y={PZ(zRange[1])} width={PXf(1) - PXf(-1)} height={PZ(zRange[0]) - PZ(zRange[1])} fill="none" stroke="var(--mv-guide)" />
      <line x1={PXf(-1)} y1={PZ(0)} x2={PXf(1)} y2={PZ(0)} stroke={INK} strokeWidth={1} />
      <line x1={PXf(0)} y1={PZ(zRange[0])} x2={PXf(0)} y2={PZ(zRange[1])} stroke={INK} strokeWidth={1} />
      {zTicks.map((z, k) => (
        <g key={`zt${k}`}>
          <line x1={PXf(-1)} y1={PZ(z)} x2={PXf(1)} y2={PZ(z)} stroke="var(--mv-guide)" strokeDasharray="3 4" />
          <SvgMath x={PXf(-1) - 4} y={PZ(z)} math={zTickTex[k]} anchor="end" fontSize={12} />
        </g>
      ))}
      <SvgMath x={PXf(1) + 9} y={PZ(0)} math="x" fontSize={14} />
      <SvgMath x={(PXf(-1) + PXf(1)) / 2} y={9} math={`\\text{a altura } ${fname} \\text{ no caminho}`} fontSize={13} />
      {perfil.map((d, k) => (
        <path key={`pf${k}`} d={d} fill="none" stroke={toneVar(2)} strokeWidth={2.4} strokeLinejoin="round" />
      ))}
      {/* limite pelo caminho (vazado) e valor na origem (cheio) */}
      <circle cx={PXf(0)} cy={PZ(lim)} r={4.6} fill="var(--mv-paper)" stroke={toneVar(2)} strokeWidth={2} />
      <circle cx={PXf(0)} cy={PZ(valorOrigem)} r={4.2} fill={toneVar(3)} stroke="var(--mv-paper)" strokeWidth={1.5} />
    </svg>
  );

  const titulo = fam.tipo === 'parabola' ? 'Abertura da parábola' : 'Inclinação da reta';
  const forma = fam.tipo === 'parabola' ? `${fam.param}x^2` : `${fam.param}x`;

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: '0 0 0.75rem'}}>
        {svg}
        {caption && (
          <figcaption className={shared.caption} style={{textAlign: 'center'}}>
            {caption}
          </figcaption>
        )}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          Caminho: <Formula math={equacao(fam.tipo, p)} />, chegando à origem.
        </p>
        <p className={shared.formula}>
          Limite por esse caminho:{' '}
          <Formula math={fam.limiteTex === numTex(lim, 3) ? fam.limiteTex : `${fam.limiteTex} ${eqTex(lim, 3)} ${numTex(lim, 3)}`} />{' '}
          (bolinha vazada). Valor na origem: <Formula math={`${fname}(0, 0) = ${numTex(valorOrigem, 3)}`} /> (ponto
          cheio).
        </p>
      </div>
      {familias.length > 1 && (
        <div className={shared.buttons} role="group" aria-label="Escolher a família de caminhos">
          {familias.map((g, k) => (
            <button
              key={`fam${k}`}
              type="button"
              onClick={() => setIfam(k)}
              aria-pressed={k === ifam}
              style={k === ifam ? {borderColor: toneVar(1), fontWeight: 700} : undefined}
            >
              {g.botao}
            </button>
          ))}
        </div>
      )}
      <div className={shared.controls} style={{marginTop: '0.6rem'}}>
        <label className={shared.control}>
          <span>
            {titulo}: <strong>{fam.param} = {numText(p, 2)}</strong> (caminho <Formula math={`y = ${forma}`} />)
          </span>
          <input
            type="range"
            min={fam.range[0]}
            max={fam.range[1]}
            step={fam.step ?? 0.05}
            value={p}
            onChange={(e) => {
              const v = Number(e.target.value);
              setParams((old) => old.map((q, k) => (k === ifam ? v : q)));
            }}
            aria-label={titulo}
          />
        </label>
      </div>
    </div>
  );
}
