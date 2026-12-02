import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {numTex, igualOuAprox} from '../probabilidade/distribuicoes';

// Árvore de probabilidades (componente-base da Probabilidade: 12.3, 12.5,
// 12.9). A raiz fica à esquerda; cada ramo leva a sua chance (decimal ou
// fração, em KaTeX), e cada folha mostra o produto das chances do caminho.
// Caminhos destacados saem no tom 2, e o painel pode somar as folhas deles.
// Depois do primeiro nível, as chances dos ramos são CONDICIONAIS: quem monta
// a árvore escreve, em cada ramo, a chance dado o caminho até ali.
//
// A árvore vem explícita (`arvore`) ou repetida (`ramos` e `niveis`), como nos
// ensaios independentes da binomial.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-600)';
const W = 460;

const mdc = (a, b) => (b ? mdc(b, a % b) : Math.abs(a));
const ehFracao = (p) => Array.isArray(p);
const valorDe = (p) => (ehFracao(p) ? p[0] / p[1] : p);
const fracTex = ([n, d]) => (d === 1 ? `${n}` : `\\frac{${n}}{${d}}`);

function repetir(ramos, niveis) {
  if (niveis === 0) return undefined;
  return ramos.map((r) => ({...r, filhos: repetir(ramos, niveis - 1)}));
}

export default function ArvoreProbabilidades({
  arvore,
  ramos,
  niveis = 2,
  juntar = ' \\cap ',
  nomes = true,
  produtos = 'valor',
  casas = 4,
  destaque,
  somaDestaque = false,
  somaTex,
  passo: passoProp,
  explorer = 'arvore-probabilidades',
  caption,
}) {
  const raiz = arvore ?? {filhos: repetir(ramos, niveis)};

  // folhas e profundidade
  const folhas = [];
  let prof = 0;
  const percorrer = (no, caminho, d) => {
    prof = Math.max(prof, d);
    if (!no.filhos || no.filhos.length === 0) {
      folhas.push({no, caminho});
      return;
    }
    no.filhos.forEach((f) => percorrer(f, [...caminho, f], d + 1));
  };
  percorrer(raiz, [], 0);

  const passo = passoProp ?? (folhas.length > 6 ? 34 : 38);
  const H = folhas.length * passo + 16;
  const larguraFolha = produtos === 'contas' ? 200 : nomes ? 170 : 90;
  const X0 = 16;
  const DX = Math.min(120, (W - X0 - larguraFolha - 10) / prof);

  const ehDestaque = (caminho) => {
    if (!destaque) return false;
    const rot = caminho.map((c) => c.rotulo);
    if (typeof destaque === 'function') return destaque(rot);
    return destaque.some((d) => d.length === rot.length && d.every((r, i) => r === rot[i]));
  };

  // posições: folhas em fila, cada nó no meio dos filhos
  let k = 0;
  const posicao = new Map();
  const destacados = new Set();
  const colocar = (no, d, caminho) => {
    let y;
    if (!no.filhos || no.filhos.length === 0) {
      y = 8 + passo / 2 + k * passo;
      k += 1;
      if (ehDestaque(caminho)) caminho.forEach((c) => destacados.add(c));
    } else {
      const ys = no.filhos.map((f) => colocar(f, d + 1, [...caminho, f]));
      y = (ys[0] + ys[ys.length - 1]) / 2;
    }
    posicao.set(no, {x: X0 + d * DX, y});
    return y;
  };
  colocar(raiz, 0, []);

  const linhas = [];
  const rotulos = [];
  const desenhar = (no) => {
    const a = posicao.get(no);
    (no.filhos ?? []).forEach((f, i) => {
      const b = posicao.get(f);
      const on = destacados.has(f);
      const apagado = destaque && !on;
      const xa = no === raiz ? a.x + 4 : a.x + 14;
      const xb = b.x - 14;
      linhas.push(
        <line key={`l${linhas.length}`} x1={xa} y1={a.y} x2={xb} y2={b.y} stroke={on ? tone(2) : INK} strokeWidth={on ? 2.6 : 1.5} opacity={apagado ? 0.5 : 1} />,
      );
      const mx = (xa + xb) / 2;
      const my = (a.y + b.y) / 2;
      const n = no.filhos.length;
      const acima = i < (n - 1) / 2 || (n % 2 === 1 && i === (n - 1) / 2);
      const pTex = f.pTex ?? (ehFracao(f.p) ? fracTex(f.p) : numTex(f.p, casas));
      rotulos.push(
        <SvgMath key={`p${rotulos.length}`} x={mx} y={my + (acima ? -11 : 11)} math={pTex} fontSize={ehFracao(f.p) ? 14 : 12.5} tone={on ? 2 : undefined} halo space={90} />,
      );
      rotulos.push(
        <SvgMath key={`n${rotulos.length}`} x={b.x} y={b.y} math={f.tex ?? f.rotulo} fontSize={15} tone={on ? 2 : undefined} halo space={40} />,
      );
      desenhar(f);
    });
  };
  desenhar(raiz);
  const r0 = posicao.get(raiz);

  // produtos das folhas
  const infos = folhas.map(({caminho}) => {
    const fr = caminho.every((c) => ehFracao(c.p));
    let valor = 1;
    caminho.forEach((c) => {
      valor *= valorDe(c.p);
    });
    let tex;
    if (fr) {
      let nn = 1;
      let dd = 1;
      caminho.forEach((c) => {
        nn *= c.p[0];
        dd *= c.p[1];
      });
      const g = mdc(nn, dd) || 1;
      tex = fracTex([nn / g, dd / g]);
    } else {
      tex = numTex(valor, casas);
    }
    const nome = caminho.map((c) => c.tex ?? c.rotulo).join(juntar);
    const contas = caminho.map((c) => c.pTex ?? (ehFracao(c.p) ? fracTex(c.p) : numTex(c.p, casas))).join(' \\times ');
    return {valor, tex, nome, contas, fr, on: ehDestaque(caminho), caminho};
  });

  const soma = infos.filter((f) => f.on).reduce((s, f) => s + f.valor, 0);

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}} role="img" aria-label="Árvore de probabilidades com as chances nos ramos e os produtos nas folhas.">
          {linhas}
          <circle cx={r0.x} cy={r0.y} r={4} fill="var(--ifm-font-color-base)" />
          {rotulos}
          {folhas.map(({no}, i) => {
            const pos = posicao.get(no);
            const f = infos[i];
            const igual = f.fr ? '=' : igualOuAprox(f.valor, casas);
            let m;
            if (produtos === 'contas') m = `${f.contas} ${igual} ${f.tex}`;
            else if (nomes) m = `P(${f.nome}) ${igual} ${f.tex}`;
            else m = f.tex;
            return (
              <SvgMath key={`f${i}`} x={pos.x + 18} y={pos.y} anchor="start" math={m} fontSize={13.5} tone={f.on ? 2 : undefined} space={W - pos.x - 20} />
            );
          })}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      {somaDestaque && destaque && (
        <div className={shared.readout} aria-live="polite">
          <p className={shared.formula} style={{color: tone(2)}}>
            <Formula
              math={`${somaTex ? `${somaTex} = ` : ''}${infos
                .filter((f) => f.on)
                .map((f) => f.tex)
                .join(' + ')} ${igualOuAprox(soma, casas)} ${numTex(soma, casas)}`}
            />
          </p>
        </div>
      )}
    </div>
  );
}
