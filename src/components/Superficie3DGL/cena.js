// A cena em WebGL da Superficie3DGL. Este arquivo é o único que importa o
// three, e o componente o carrega com import() só quando a figura chega perto
// da tela: o three não entra no HTML do build nem no código das páginas que
// não usam o componente. Os imports são nomeados (e não `import * as THREE`)
// para o empacotador poder deixar de fora o que a cena não usa.

import {
  WebGLRenderer,
  Scene,
  OrthographicCamera,
  Mesh,
  BufferGeometry,
  Float32BufferAttribute,
  ShaderMaterial,
  DataTexture,
  RGBAFormat,
  LinearFilter,
  ClampToEdgeWrapping,
  DoubleSide,
  SphereGeometry,
  ConeGeometry,
  MeshBasicMaterial,
  Color,
  Vector3,
  SRGBColorSpace,
  Quaternion,
} from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {LineSegments2} from 'three/examples/jsm/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import {LineMaterial} from 'three/examples/jsm/lines/LineMaterial.js';
import {safe, sampleGrid, isoSegments} from '../MapaDeNivel/contorno';
import {cameraOf, DEG, clamp} from './geometria';

const RAMP = 64;
const DIST = 10;

// Mesmo sombreamento da Superficie3D: a cor da altura vem da rampa (tirada do
// CSS do site, em oklab), o lado de baixo sai misturado com cinza, e a face
// escurece para --sf-shadow conforme fica de lado para a luz (66% a 100%). A
// luz está presa à câmera, vinda de cima, da esquerda e da frente. A cor sai
// sem conversão de espaço de cor: os valores já são sRGB, como no CSS.
const vertexShader = /* glsl */ `
  attribute float h;
  varying float vH;
  varying vec3 vNormal;
  void main() {
    vH = h;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const fragmentShader = /* glsl */ `
  uniform sampler2D ramp;
  uniform vec3 under;
  uniform vec3 shadow;
  uniform vec3 light;
  uniform vec3 solid;
  uniform float useSolid;
  varying float vH;
  varying vec3 vNormal;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 base = mix(texture2D(ramp, vec2((vH * ${RAMP - 1}.0 + 0.5) / ${RAMP}.0, 0.5)).rgb, solid, useSolid);
    if (!gl_FrontFacing) {
      n = -n;
      base = mix(under, base, 0.45);
    }
    float lam = max(0.0, dot(n, light));
    gl_FragColor = vec4(mix(shadow, base, 0.66 + 0.34 * lam), 1.0);
  }
`;

const srgb = (c) => new Color().setRGB(c[0], c[1], c[2], SRGBColorSpace);

// Contador global, para medir quantos contextos WebGL a página tem abertos.
function contador() {
  if (typeof window === 'undefined') return {vivos: 0};
  window.__superficieGL = window.__superficieGL || {vivos: 0, maximo: 0, criados: 0, descartados: 0, perdidos: 0};
  return window.__superficieGL;
}

export function criarCena({canvas, props, E, F, vista, cores, onFrame, onView}) {
  const {f, n, levels, floorLevels, points, axes, mesh, floorOutline} = props;
  const renderer = new WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const cont = contador();
  cont.vivos += 1;
  cont.criados += 1;
  cont.maximo = Math.max(cont.maximo, cont.vivos);

  const scene = new Scene();
  const camera = new OrthographicCamera(F.left, F.right, F.top, F.bottom, 0.01, 4 * DIST);
  camera.up.set(0, 0, 1);
  const colocar = (az, el) => {
    const t = cameraOf(az, el).toward;
    camera.position.set(t[0] * DIST, t[1] * DIST, t[2] * DIST);
    camera.lookAt(0, 0, 0);
  };
  colocar(vista[0], vista[1]);

  const {W, x0, x1, y0, y1, zLo, zHi, floorZ} = E;
  const inRange = (v) => Number.isFinite(v) && (!props.z || (v >= zLo - 1e-9 && v <= zHi + 1e-9));
  const descartaveis = [];
  const guardar = (obj) => {
    descartaveis.push(obj);
    return obj;
  };

  // --- superfície -------------------------------------------------------
  // Resolução: três triângulos por célula da malha em cada direção. A malha
  // de linhas (n × n) cai exatamente sobre arestas dos triângulos.
  const k = 3;
  const m = n * k;
  const pos = new Float32Array((m + 1) * (m + 1) * 3);
  const hs = new Float32Array((m + 1) * (m + 1));
  const ok = new Uint8Array((m + 1) * (m + 1));
  const idx = (i, j) => i * (m + 1) + j;
  for (let i = 0; i <= m; i += 1) {
    for (let j = 0; j <= m; j += 1) {
      const px = x0 + ((x1 - x0) * i) / m;
      const py = y0 + ((y1 - y0) * j) / m;
      const v = safe(f, px, py);
      const q = idx(i, j);
      if (!inRange(v)) continue;
      ok[q] = 1;
      const w = W([px, py, v]);
      pos.set(w, 3 * q);
      hs[q] = clamp((v - zLo) / (zHi - zLo), 0, 1);
    }
  }
  const tris = [];
  for (let i = 0; i < m; i += 1) {
    for (let j = 0; j < m; j += 1) {
      const a = idx(i, j);
      const b = idx(i + 1, j);
      const c = idx(i + 1, j + 1);
      const d = idx(i, j + 1);
      if (ok[a] && ok[b] && ok[c]) tris.push(a, b, c);
      if (ok[a] && ok[c] && ok[d]) tris.push(a, c, d);
    }
  }
  const geo = guardar(new BufferGeometry());
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geo.setAttribute('h', new Float32BufferAttribute(hs, 1));
  geo.setIndex(tris);
  geo.computeVertexNormals();

  const rampData = new Uint8Array(RAMP * 4);
  const ramp = guardar(new DataTexture(rampData, RAMP, 1, RGBAFormat));
  ramp.magFilter = LinearFilter;
  ramp.minFilter = LinearFilter;
  ramp.wrapS = ClampToEdgeWrapping;
  const lightDir = new Vector3(-0.3, 0.6, 0.8).normalize();
  const uniforms = () => ({
    ramp: {value: ramp},
    under: {value: new Vector3()},
    shadow: {value: new Vector3()},
    light: {value: lightDir},
    solid: {value: new Vector3()},
    useSolid: {value: 0},
  });
  const surfMat = guardar(
    new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: uniforms(),
      side: DoubleSide,
      // a superfície recua um pouco na profundidade: as linhas desenhadas
      // sobre ela (malha, curvas de nível) ganham o teste de profundidade
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
  );
  scene.add(new Mesh(geo, surfMat));

  // --- linhas -----------------------------------------------------------
  const linhas = [];
  const addLinhas = (segs, {cor, largura, opacidade = 1, ordem = 0}) => {
    if (!segs.length) return;
    const g = guardar(new LineSegmentsGeometry());
    g.setPositions(segs);
    const mat = guardar(new LineMaterial({linewidth: largura, transparent: opacidade < 1, opacity: opacidade, depthWrite: opacidade >= 1}));
    const obj = new LineSegments2(g, mat);
    obj.renderOrder = ordem;
    scene.add(obj);
    linhas.push({mat, cor});
  };
  // pontos (x, y, z) de uma polilinha, em pares de segmento, na caixa
  const segmentos = (lista, lift = 0) => {
    const out = [];
    for (let q = 1; q < lista.length; q += 1) {
      const a = lista[q - 1];
      const b = lista[q];
      if (!a || !b) continue;
      const wa = W(a);
      const wb = W(b);
      out.push(wa[0], wa[1], wa[2] + lift, wb[0], wb[1], wb[2] + lift);
    }
    return out;
  };
  const sobre = (px, py) => {
    const v = safe(f, px, py);
    return inRange(v) ? [px, py, v] : null;
  };

  if (mesh) {
    const segs = [];
    for (let i = 0; i <= n; i += 1) {
      const px = x0 + ((x1 - x0) * i) / n;
      const lista = [];
      for (let j = 0; j <= m; j += 1) lista.push(sobre(px, y0 + ((y1 - y0) * j) / m));
      segs.push(...segmentos(lista));
    }
    for (let j = 0; j <= n; j += 1) {
      const py = y0 + ((y1 - y0) * j) / n;
      const lista = [];
      for (let i = 0; i <= m; i += 1) lista.push(sobre(x0 + ((x1 - x0) * i) / m, py));
      segs.push(...segmentos(lista));
    }
    addLinhas(segs, {cor: 'mesh', largura: 0.8, opacidade: cores.mesh[3]});
  }

  if (floorOutline) {
    const F4 = [
      [x0, y0, floorZ],
      [x1, y0, floorZ],
      [x1, y1, floorZ],
      [x0, y1, floorZ],
      [x0, y0, floorZ],
    ];
    addLinhas(segmentos(F4), {cor: 'guide', largura: 1});
  }

  // curvas de nível: sobre a superfície (um fio acima dela) e no chão
  if (levels.length) {
    const fina = sampleGrid(f, [x0, x1], [y0, y1], m, m);
    const lift = 0.002;
    levels.forEach((lv) => {
      const c = typeof lv === 'number' ? lv : lv.c;
      const tone = typeof lv === 'number' ? 0 : lv.tone ?? 0;
      const segs = isoSegments(fina, c, f);
      const noAlto = [];
      const noChao = [];
      segs.forEach(([p, q]) => {
        noAlto.push(...segmentos([[p[0], p[1], c], [q[0], q[1], c]], lift));
        noChao.push(...segmentos([[p[0], p[1], floorZ], [q[0], q[1], floorZ]]));
      });
      addLinhas(noAlto, {cor: tone ? `tone${tone}` : 'level', largura: tone ? 2.4 : 1.3, opacidade: tone ? 1 : 0.7});
      if (floorLevels) addLinhas(noChao, {cor: tone ? `tone${tone}` : 'guide', largura: 1, opacidade: 0.8});
    });
  }

  // --- eixos ------------------------------------------------------------
  const cones = [];
  if (axes) {
    const segs = [];
    E.axisEnds.forEach(([a, b]) => {
      segs.push(...a, ...b);
      const dir = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      const alt = 10 / F.U;
      const cg = guardar(new ConeGeometry(3.6 / F.U, alt, 20));
      const cm = guardar(new MeshBasicMaterial());
      const cone = new Mesh(cg, cm);
      cone.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir));
      cone.position.set(b[0] - (dir.x * alt) / 2, b[1] - (dir.y * alt) / 2, b[2] - (dir.z * alt) / 2);
      scene.add(cone);
      cones.push(cm);
    });
    addLinhas(segs, {cor: 'axis', largura: 1.4});
  }

  // --- pontos -----------------------------------------------------------
  // Cada ponto é uma esfera e um “fantasma” translúcido que ignora a
  // profundidade: atrás de uma dobra da superfície, o aluno ainda vê onde o
  // ponto está, apagado, e o rótulo (em HTML, por cima) não some.
  const esferas = [];
  const raio = 5 / F.U;
  const sg = guardar(new SphereGeometry(raio, 24, 16));
  points.forEach((p) => {
    const q = E.at3(p.at);
    if (!q.every(Number.isFinite)) return;
    const w = W(q);
    const mat = guardar(new ShaderMaterial({vertexShader, fragmentShader, uniforms: uniforms()}));
    mat.uniforms.useSolid.value = 1;
    const sphere = new Mesh(sg, mat);
    sphere.position.set(...w);
    const ghostMat = guardar(new MeshBasicMaterial({transparent: true, opacity: 0.4, depthTest: false, depthWrite: false}));
    const ghost = new Mesh(sg, ghostMat);
    ghost.position.set(...w);
    ghost.renderOrder = 10;
    scene.add(sphere, ghost);
    esferas.push({mat, ghostMat, tone: p.tone ?? 2});
  });

  // --- cores (tema claro ou escuro) ---------------------------------------
  const pintar = (C) => {
    for (let q = 0; q < RAMP; q += 1) rampData.set(C.ramp[q].map((v) => Math.round(v * 255)), 4 * q);
    ramp.needsUpdate = true;
    surfMat.uniforms.under.value.set(...C.under);
    surfMat.uniforms.shadow.value.set(...C.shadow);
    linhas.forEach(({mat, cor}) => mat.color.copy(srgb(C[cor])));
    cones.forEach((cm) => cm.color.copy(srgb(C.axis)));
    esferas.forEach(({mat, ghostMat, tone}) => {
      mat.uniforms.solid.value.set(...C[`tone${tone}`]);
      mat.uniforms.shadow.value.set(...C.shadow);
      ghostMat.color.copy(srgb(C[`tone${tone}`]));
    });
  };
  pintar(cores);

  // --- girar ------------------------------------------------------------
  const controls = new OrbitControls(camera, canvas);
  controls.enableZoom = false; // a roda do mouse continua rolando a página
  controls.enablePan = false;
  controls.enableDamping = false; // sem inércia: não precisa de laço contínuo
  controls.minPolarAngle = (90 - F.elHi) * DEG;
  controls.maxPolarAngle = (90 - F.elLo) * DEG;
  // O OrbitControls põe touch-action: none no canvas, e aí o dedo em cima da
  // figura nunca mais rola a página. Com pan-y, o navegador fica com o gesto
  // vertical (rola) e entrega ao controle o horizontal (gira), como na
  // Superficie3D em SVG.
  canvas.style.touchAction = 'pan-y';

  let cssW = 1;
  let cssH = 1;
  const v3 = new Vector3();
  const project = (w) => {
    v3.set(w[0], w[1], w[2]).project(camera);
    return [((v3.x + 1) / 2) * cssW, ((1 - v3.y) / 2) * cssH];
  };
  const getView = () => {
    const p = camera.position.clone().normalize();
    return [Math.atan2(p.y, p.x) / DEG, Math.asin(clamp(p.z, -1, 1)) / DEG];
  };
  let vivo = true;
  const render = () => {
    if (!vivo) return;
    renderer.render(scene, camera);
    onFrame(project, cssW, cssH);
  };
  controls.addEventListener('change', () => {
    render();
    onView(getView());
  });

  return {
    render,
    getView,
    setView(az, el) {
      colocar(az, clamp(el, F.elLo, F.elHi));
      controls.update();
      render();
      onView(getView());
    },
    setSize(w, h) {
      cssW = Math.max(1, w);
      cssH = Math.max(1, h);
      renderer.setSize(cssW, cssH, false);
      linhas.forEach(({mat}) => mat.resolution.set(cssW, cssH));
      // mesma sensibilidade da Superficie3D: 0,6° por pixel arrastado
      controls.rotateSpeed = (0.6 / 360) * cssH;
      render();
    },
    setColors(C) {
      pintar(C);
      render();
    },
    dispose() {
      if (!vivo) return;
      vivo = false;
      controls.dispose();
      descartaveis.forEach((o) => o.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      cont.vivos -= 1;
      cont.descartados += 1;
    },
  };
}
