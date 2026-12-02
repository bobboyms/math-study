import React, {useEffect, useMemo, useRef, useState} from 'react';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {prefersReducedMotion} from '../mathviz/useAnimation';
import {resolverCor as resolver, useCenaWebGL} from '../mathviz/webgl';
import Superficie3D from '../Superficie3D';
// Os mesmos tokens de cor da Superficie3D (--sf-low, --sf-high, --sf-under,
// --sf-shadow, --sf-mesh, --sf-axis), nos dois temas.
import sf from '../Superficie3D/styles.module.css';
import {escala, moldura, projetar} from './geometria';
import styles from './styles.module.css';

// Gráfico z = f(x, y) em WebGL (piloto com three.js). Subconjunto da API da
// Superficie3D: f, x, y, z, floor, n, tone, aspect, equal, view, width,
// padding, axes, axisLabels, points (at, label, tone, dx, dy), caption,
// explorer, ariaLabel; e, só aqui, `levels` (curvas de nível sobre a
// superfície e no chão).
//
// O que sai no HTML do build: a moldura, a legenda, os rótulos já no lugar e
// um espaço do tamanho exato da figura. O three (cena.js) é carregado por
// import() quando a figura chega perto da tela, e o contexto WebGL é
// descartado quando ela se afasta: o navegador aceita poucos contextos por
// página (uns 16 no Chrome). Esse ciclo e o orçamento de contextos da página
// moram em mathviz/webgl.js. Sem WebGL, a figura sai na Superficie3D em SVG,
// com as mesmas props.

const MARGEM = 12;

function lerCores(probe) {
  const ramp = [];
  for (let q = 0; q < 64; q += 1) {
    const p = ((100 * q) / 63).toFixed(2);
    ramp.push(resolver(probe, `color-mix(in oklab, var(--sf-high) ${p}%, var(--sf-low))`));
  }
  return {
    ramp,
    under: resolver(probe, 'var(--sf-under)'),
    shadow: resolver(probe, 'var(--sf-shadow)'),
    mesh: resolver(probe, 'var(--sf-mesh)'),
    axis: resolver(probe, 'var(--sf-axis)'),
    level: resolver(probe, 'var(--sf-axis)'),
    guide: resolver(probe, 'var(--mv-guide)'),
    tone1: resolver(probe, 'var(--mv-tone-1)'),
    tone2: resolver(probe, 'var(--mv-tone-2)'),
    tone3: resolver(probe, 'var(--mv-tone-3)'),
  };
}

const wrapAz = (a) => {
  let v = a;
  while (v > 180) v -= 360;
  while (v <= -180) v += 360;
  return v;
};

export default function Superficie3DGL(props) {
  const {
    f,
    x = [-2, 2],
    y = [-2, 2],
    z,
    floor,
    n = 24,
    tone = 1,
    aspect = [1, 1, 0.75],
    equal = false,
    view = [30, 25],
    width = 460,
    padding = 30,
    axes = true,
    axisLabels = ['x', 'y', 'z'],
    points = [],
    levels = [],
    floorLevels = true,
    mesh = true,
    floorOutline = true,
    caption,
    explorer = 'superficie-3d-gl',
    ariaLabel,
    fname = 'f',
  } = props;

  const E = useMemo(
    () => escala({f, x, y, z, floor, n, aspect, equal}),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [f, x[0], x[1], y[0], y[1], z?.[0], z?.[1], floor, n, aspect[0], aspect[1], aspect[2], equal],
  );
  const F = useMemo(
    () => moldura(E, {points, view, width, padding, axes}),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [E, view[0], view[1], width, padding, axes],
  );

  // Rótulos: nomes dos eixos (na ponta, para fora) e nomes dos pontos.
  const rotulos = useMemo(() => {
    const out = [];
    if (axes) {
      E.axisEnds.forEach(([a, b], q) => out.push({key: `ax${q}`, eixo: [a, b], math: axisLabels[q], size: 15}));
    }
    points.forEach((p, q) => {
      const at = E.at3(p.at);
      if (!p.label || !at.every(Number.isFinite)) return;
      out.push({key: `pt${q}`, w: E.W(at), math: p.label, tone: p.tone ?? 2, dx: p.dx ?? 0, dy: p.dy ?? -17, size: 14});
    });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [E, axes, axisLabels.join('|'), points]);

  // Posição de cada rótulo em pixels, dada a função que projeta um ponto da
  // caixa na tela. O rótulo de eixo fica 13 px além da ponta, na direção do
  // eixo na tela. Todos ficam a MARGEM px da borda, no mínimo: nunca saem
  // cortados.
  const posicoes = (proj, w, h) =>
    rotulos.map((r) => {
      let px;
      let py;
      if (r.eixo) {
        const [ax, ay] = proj(r.eixo[0]);
        const [bx, by] = proj(r.eixo[1]);
        const len = Math.hypot(bx - ax, by - ay) || 1;
        px = bx + ((bx - ax) / len) * 13;
        py = by + ((by - ay) / len) * 13;
      } else {
        [px, py] = proj(r.w);
        px += r.dx;
        py += r.dy;
      }
      return [Math.min(w - MARGEM, Math.max(MARGEM, px)), Math.min(h - MARGEM, Math.max(MARGEM, py))];
    });

  // Posições iniciais, calculadas sem o three: o HTML do build já sai com os
  // rótulos no lugar.
  const iniciais = useMemo(
    () => posicoes((w) => projetar(w, view[0], view[1], F).map((v, q) => v * (q ? F.H : F.W)), F.W, F.H),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rotulos, F],
  );

  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const probeRef = useRef(null);
  const labelRefs = useRef([]);
  const vista = useRef([view[0], view[1]]);
  const [az, setAz] = useState(Math.round(wrapAz(view[0])));
  const [girando, setGirando] = useState(false);

  const aoQuadro = (proj, w, h) => {
    const ps = posicoes(proj, w, h);
    ps.forEach(([px, py], q) => {
      const el = labelRefs.current[q];
      if (el) {
        el.style.left = `${px.toFixed(1)}px`;
        el.style.top = `${py.toFixed(1)}px`;
      }
    });
  };
  const aoGirar = (v) => {
    vista.current = v;
    setAz(Math.round(wrapAz(v[0])));
  };
  const {estado, cenaRef, recarregar} = useCenaWebGL({
    stageRef,
    probeRef,
    carregar: () => import(/* webpackChunkName: "superficie-gl" */ './cena'),
    montar: (mod, canvas, cores) =>
      mod.criarCena({
        canvas,
        props: {f, n, levels, floorLevels, points, axes, mesh, floorOutline, z},
        E,
        F,
        vista: vista.current,
        cores,
        onFrame: aoQuadro,
        onView: aoGirar,
      }),
    lerCores,
    aoPerder: () => {
      const c = window.__superficieGL;
      if (c) c.perdidos += 1;
    },
    classeCanvas: styles.canvas,
    deps: [E, F],
  });

  const [reduzido, setReduzido] = useState(false);
  useEffect(() => setReduzido(prefersReducedMotion()), []);

  const spans = useMemo(
    () =>
      rotulos.map((r, q) => (
        <span
          key={r.key}
          ref={(el) => {
            labelRefs.current[q] = el;
          }}
          className={styles.label}
          style={{
            left: `${((100 * iniciais[q][0]) / F.W).toFixed(2)}%`,
            top: `${((100 * iniciais[q][1]) / F.H).toFixed(2)}%`,
            fontSize: `${r.size}px`,
            color: r.tone ? `var(--mv-tone-${r.tone})` : 'var(--ifm-font-color-base)',
          }}
        >
          <Formula math={r.math} />
        </span>
      )),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rotulos, iniciais],
  );

  if (estado === 'sem-webgl') return <Superficie3D {...props} />;

  const girarPara = (a) => {
    const c = cenaRef.current;
    if (c) c.setView(a, vista.current[1]);
  };
  // Uma volta inteira em 6 s; para quem pediu menos movimento, o botão pula
  // 90° de cada vez (quatro toques dão a volta), sem animação.
  const darVolta = () => {
    if (reduzido) {
      girarPara(wrapAz(vista.current[0] - 90));
      return;
    }
    const a0 = vista.current[0];
    const t0 = performance.now();
    setGirando(true);
    const passo = (t) => {
      const k = Math.min(1, (t - t0) / 6000);
      const e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
      girarPara(wrapAz(a0 - 360 * e));
      if (k < 1 && cenaRef.current) requestAnimationFrame(passo);
      else setGirando(false);
    };
    requestAnimationFrame(passo);
  };

  return (
    <div className={shared.wrapper} data-explorer={explorer} ref={wrapRef}>
      <figure className={styles.figure}>
        <div
          ref={stageRef}
          className={`${sf.scene} ${styles.stage}`}
          style={{'--sf-tone': `var(--mv-tone-${tone || 1})`, maxWidth: `${F.W}px`, aspectRatio: `${F.W} / ${F.H.toFixed(1)}`}}
          role="img"
          aria-label={ariaLabel ?? caption ?? `Gráfico de ${axisLabels[2]} = ${fname}(x, y) em três dimensões`}
        >
          <span ref={probeRef} className={styles.probe} aria-hidden="true" />
          {estado === 'espera' && (
            <span className={styles.aviso} aria-hidden="true">
              Carregando a figura 3D…
            </span>
          )}
          {estado === 'perdido' && (
            <span className={styles.aviso}>
              <button
                type="button"
                onClick={recarregar}
              >
                Recarregar a figura 3D
              </button>
            </span>
          )}
          {spans}
        </div>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Girar a superfície (ou arraste o desenho; no celular, na horizontal): <strong>{az}°</strong>
          </span>
          <input
            type="range"
            min={-180}
            max={180}
            step={1}
            value={az}
            disabled={estado !== 'pronto' || girando}
            onChange={(e) => girarPara(Number(e.target.value))}
            aria-label="Giro da superfície em torno do eixo vertical"
          />
        </label>
      </div>
      <div className={shared.buttons}>
        <button type="button" disabled={estado !== 'pronto' || girando} onClick={darVolta}>
          {reduzido ? 'Girar 90°' : 'Dar uma volta'}
        </button>
      </div>
    </div>
  );
}
