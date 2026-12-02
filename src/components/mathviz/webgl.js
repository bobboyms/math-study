import {useEffect, useRef, useState} from 'react';

// O que toda figura em WebGL (three.js) do curso precisa, e que não depende do
// desenho: ler as cores do site, saber se o navegador tem WebGL, dividir os
// contextos WebGL da página e criar a cena só quando a figura chega perto da
// tela. Usado pela Superficie3DGL.
//
// Uso:
//   const {estado, cenaRef, recarregar} = useCenaWebGL({
//     stageRef, probeRef,                      // o espaço da figura e o elemento de prova das cores
//     carregar: () => import('./cena'),        // o módulo que importa o three
//     montar: (mod, canvas, cores) => mod.criarCena({canvas, cores}),
//     lerCores: (probe) => ({...}),            // com resolverCor
//     deps: [dados],                           // quando mudam, a cena é refeita
//   });
// A cena devolvida por `montar` tem setSize(w, h), setColors(cores) e dispose().
// `estado`: 'espera' | 'pronto' | 'sem-webgl' | 'perdido'. Em 'sem-webgl', o
// componente desenha a versão em SVG.

const PERTO = '400px 0px';
const LONGE = '1500px 0px';

let canvas2d = null;
// Cor CSS (com var() e color-mix()) para [r, g, b, a] de 0 a 1, em sRGB: o
// navegador resolve a cor num elemento de prova, e um canvas 2D de 1 pixel a
// converte.
export function resolverCor(probe, css) {
  probe.style.color = css;
  const computed = getComputedStyle(probe).color;
  if (!canvas2d) {
    const c = document.createElement('canvas');
    c.width = 1;
    c.height = 1;
    canvas2d = c.getContext('2d', {willReadFrequently: true});
  }
  canvas2d.clearRect(0, 0, 1, 1);
  canvas2d.fillStyle = '#000';
  canvas2d.fillStyle = computed;
  canvas2d.fillRect(0, 0, 1, 1);
  const d = canvas2d.getImageData(0, 0, 1, 1).data;
  return [d[0] / 255, d[1] / 255, d[2] / 255, d[3] / 255];
}

// O teste abre um contexto WebGL, e um contexto aberto conta no limite da
// página até o coletor de lixo passar. Por isso o teste roda uma vez só e
// fecha o contexto na hora.
let webglOk = null;
export function temWebGL() {
  if (webglOk !== null) return webglOk;
  try {
    const gl = window.WebGL2RenderingContext && document.createElement('canvas').getContext('webgl2');
    webglOk = Boolean(gl);
    if (gl) gl.getExtension('WEBGL_lose_context')?.loseContext();
  } catch (e) {
    webglOk = false;
  }
  return webglOk;
}

// Orçamento de contextos da página inteira, dividido por todas as figuras
// WebGL dela (de qualquer componente). O Chrome derruba o contexto mais
// antigo quando passa de 16, e a figura que o perde fica em branco. Aqui
// nenhuma figura passa de LIMITE: para abrir uma vaga, a figura viva mais
// longe do meio da tela, e fora dela, é descartada. Se todas as vivas
// estiverem na tela, a figura nova sai em SVG.
export const LIMITE = 10;
const vivas = new Set();
export const naTela = (el) => {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < window.innerHeight;
};
function abrirVaga() {
  if (vivas.size < LIMITE) return true;
  const meio = window.innerHeight / 2;
  let pior = null;
  let dist = -1;
  vivas.forEach((v) => {
    if (naTela(v.stage)) return;
    const r = v.stage.getBoundingClientRect();
    const d = Math.abs((r.top + r.bottom) / 2 - meio);
    if (d > dist) {
      dist = d;
      pior = v;
    }
  });
  if (!pior) return false;
  pior.descartar();
  return true;
}

// A cena WebGL de uma figura: criada (com o three carregado por import())
// quando a figura chega a PERTO da tela, descartada quando passa de LONGE,
// refeita com as cores novas na troca de tema e com o tamanho novo quando o
// espaço muda. Um canvas novo a cada criação: depois de forceContextLoss, o
// canvas antigo não consegue outro contexto.
export function useCenaWebGL({stageRef, probeRef, carregar, montar, lerCores, aoPerder, classeCanvas, deps = []}) {
  const cenaRef = useRef(null);
  const [estado, setEstado] = useState('espera');
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    let cena = null;
    let canvas = null;
    let carregando = false;
    let perto = false;
    let fim = false;

    const perder = (e) => {
      e.preventDefault();
      aoPerder?.();
      descartar();
      setEstado('perdido');
    };
    const registro = {stage, descartar: () => descartar()};
    const descartar = () => {
      if (!cena) return;
      vivas.delete(registro);
      cenaRef.current = null;
      canvas.removeEventListener('webglcontextlost', perder);
      cena.dispose();
      canvas.remove();
      cena = null;
      canvas = null;
      if (!fim) setEstado((s) => (s === 'pronto' ? 'espera' : s));
    };
    // `visivel`: a figura está na tela (e não só perto dela). Uma figura que
    // só está perto não tira a vaga de ninguém; uma que está na tela tira a
    // de uma figura fora da tela e, se não houver, sai em SVG.
    const criar = async (visivel) => {
      if (cena || carregando || fim) return;
      if (!temWebGL()) {
        setEstado('sem-webgl');
        return;
      }
      carregando = true;
      const mod = await carregar();
      carregando = false;
      if (fim || !perto || cena) return;
      if (!abrirVaga()) {
        if (visivel || naTela(stage)) setEstado('sem-webgl');
        return;
      }
      canvas = document.createElement('canvas');
      if (classeCanvas) canvas.className = classeCanvas;
      canvas.setAttribute('aria-hidden', 'true');
      stage.prepend(canvas);
      try {
        cena = montar(mod, canvas, lerCores(probeRef.current));
      } catch (err) {
        canvas.remove();
        canvas = null;
        setEstado('sem-webgl');
        return;
      }
      canvas.addEventListener('webglcontextlost', perder);
      vivas.add(registro);
      cenaRef.current = cena;
      cena.setSize(stage.clientWidth, stage.clientHeight);
      setEstado('pronto');
    };

    const ioPerto = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          perto = true;
          criar(false);
        }
      },
      {rootMargin: PERTO},
    );
    // Na tela: cria de novo uma figura que perdeu a vaga enquanto estava perto.
    const ioTela = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        perto = true;
        criar(true);
      }
    });
    const ioLonge = new IntersectionObserver(
      (entries) => {
        if (entries.every((e) => !e.isIntersecting)) {
          perto = false;
          descartar();
        }
      },
      {rootMargin: LONGE},
    );
    ioPerto.observe(stage);
    ioTela.observe(stage);
    ioLonge.observe(stage);
    const ro = new ResizeObserver(() => {
      if (cena) cena.setSize(stage.clientWidth, stage.clientHeight);
    });
    ro.observe(stage);
    const mo = new MutationObserver(() => {
      if (cena) cena.setColors(lerCores(probeRef.current));
    });
    mo.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});

    return () => {
      fim = true;
      ioPerto.disconnect();
      ioTela.disconnect();
      ioLonge.disconnect();
      ro.disconnect();
      mo.disconnect();
      descartar();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, recarga]);

  const recarregar = () => {
    setEstado('espera');
    setRecarga((r) => r + 1);
  };
  return {estado, cenaRef, recarregar};
}
