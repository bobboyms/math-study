import React from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import estilo from './styles.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import {perda, derivada, caminho, FUNDO, numTex, passoMalha, recortar} from '../DescidaDados';

// Lição 1.3: a regra w_{k+1} = w_k − η L'(w_k) acontecendo sobre a parábola
// da perda do aquecedor.
//
// Cada passo tem três tempos: (1) a tangente aparece no ponto atual (é a
// derivada sendo lida); (2) uma seta horizontal anda η × L'(w_k) com o sinal
// trocado, de w_k até w_{k+1}; (3) o ponto cai até a curva, em L(w_{k+1}). O
// quadro final é a escada inteira: os degraus encolhem perto do fundo porque
// a derivada encolhe ali. Os números vêm de `caminho` (DescidaDados); com
// η = 0,02 e w_0 = 0: 0,66; 1,0296; 1,2366; 1,3525; 1,4174; 1,4537.
//
// `sinal="mais"` mostra o erro de somar a derivada: a mesma conta com o sinal
// trocado, que sobe a parábola em vez de descer.

export default function DescidaPassoAnimado({eta = 0.02, w0 = 0, passos = 6, sinal = 'menos', casas = 4, caption}) {
  const s = sinal === 'mais' ? -1 : 1;
  const ws = caminho(eta, w0, passos, derivada, s);
  const Ls = ws.map(perda);

  // Janela: o caminho inteiro e o fundo, com folga.
  const xMin = Math.floor((Math.min(...ws, FUNDO) - 0.3) * 4) / 4;
  const xMax = Math.ceil((Math.max(...ws, FUNDO + 0.7) + 0.3) * 4) / 4;
  const yTopo = Math.max(perda(xMin), perda(xMax), ...Ls);
  const yStep = passoMalha(yTopo, 5);
  const yMax = Math.ceil((yTopo * 1.04) / yStep) * yStep;
  const xUnit = 430 / (xMax - xMin);
  const yUnit = 240 / yMax;
  const xStep = passoMalha(xMax - xMin, 8);
  const janela = [xMin, xMax, 0, yMax];

  const duracao = Math.min(5, 0.75 * passos);
  const {ref, t, play} = useAnimation({duration: duracao});
  const fatia = duracao / passos;
  const k = Math.min(passos, Math.floor(t / fatia + 1e-9));
  const fase = k >= passos ? 1 : (t - k * fatia) / fatia;
  const anda = k >= passos ? 1 : ease((fase - 0.3) / 0.45);
  const cai = k >= passos ? 1 : ease((fase - 0.75) / 0.25);

  const segmentos = [];
  const rotulos = [];
  const degraus = Math.min(k + 1, passos);
  for (let i = 0; i < degraus; i += 1) {
    const atual = i === k;
    const fimX = atual ? ws[i] + (ws[i + 1] - ws[i]) * anda : ws[i + 1];
    if (Math.abs(fimX - ws[i]) > 1e-6) {
      segmentos.push({from: [ws[i], Ls[i]], to: [fimX, Ls[i]], tone: 2, arrow: true});
    }
    const quedaY = atual ? Ls[i] + (Ls[i + 1] - Ls[i]) * cai : Ls[i + 1];
    if ((!atual || cai > 0) && Math.abs(quedaY - Ls[i]) > 1e-6) {
      segmentos.push({from: [ws[i + 1], Ls[i]], to: [ws[i + 1], quedaY], muted: true, dashed: true});
    }
    const largura = Math.abs(ws[i + 1] - ws[i]) * xUnit;
    if ((!atual || anda > 0.95) && largura > 46) {
      rotulos.push({
        at: [(ws[i] + ws[i + 1]) / 2, Ls[i]],
        math: numTex(Math.abs(ws[i + 1] - ws[i]), 4),
        tone: 2,
        fontSize: 12,
        dy: -13,
      });
    }
  }

  // O ponto atual e a tangente (só enquanto o passo está sendo "lido").
  const wAgora = k >= passos ? ws[passos] : ws[k];
  const yAgora = k >= passos ? Ls[passos] : Ls[k] + (Ls[k + 1] - Ls[k]) * cai;
  const xAgora = k >= passos ? ws[passos] : ws[k] + (ws[k + 1] - ws[k]) * anda;
  if (k < passos && fase < 0.75) {
    const d = derivada(wAgora);
    const dw = 0.3 * (xMax - xMin) / 2.5;
    const corte = recortar([wAgora - dw, Ls[k] - d * dw], [wAgora + dw, Ls[k] + d * dw], janela);
    if (corte) segmentos.unshift({from: corte[0], to: corte[1], tone: 3});
  }

  const linhas = [];
  const visiveis = k >= passos ? passos : k + (anda > 0.95 ? 1 : 0);
  for (let i = 0; i < visiveis; i += 1) {
    const d = derivada(ws[i]);
    linhas.push({k: i, w: ws[i], d, passo: eta * d, prox: ws[i + 1]});
  }

  const regra = s === 1
    ? `w_{k+1} = w_k - \\eta\\,L'(w_k), \\quad \\eta = ${numTex(eta, 3)}`
    : `w_{k+1} = w_k + \\eta\\,L'(w_k) \\quad (\\text{sinal errado}), \\quad \\eta = ${numTex(eta, 3)}`;

  return (
    <div className={shared.wrapper} data-explorer="descida-passo-animado">
      <div ref={ref}>
        <CartesianPlane
          xMin={xMin} xMax={xMax} yMin={0} yMax={yMax} xUnit={xUnit} yUnit={yUnit} xStep={xStep} yStep={yStep}
          axisLabels={['w', 'L(w)']}
          functions={[{f: perda, domain: [xMin, xMax], tone: 1}]}
          segments={segmentos}
          points={[
            ...ws.slice(0, Math.min(k + 1, passos + 1)).map((w, i) => ({at: [w, Ls[i]], tone: 2, r: 3.5})),
            {at: [xAgora, yAgora], tone: 2, r: 6},
          ]}
          labels={rotulos}
        />
      </div>

      <div className={shared.readout}>
        <div className={shared.formula}><Formula math={regra} /></div>
        <div className={shared.formula}>
          <table className={estilo.tabela}>
            <thead>
              <tr>
                <th><Formula math="k" /></th>
                <th><Formula math="w_k" /></th>
                <th><Formula math="L'(w_k)" /></th>
                <th><Formula math="\eta \times L'(w_k)" /></th>
                <th><Formula math="w_{k+1}" /></th>
              </tr>
            </thead>
            <tbody>
              {linhas.map((l) => (
                <tr key={l.k}>
                  <td><Formula math={String(l.k)} /></td>
                  <td><Formula math={numTex(l.w, casas)} /></td>
                  <td><Formula math={numTex(l.d, casas)} /></td>
                  <td><Formula math={numTex(l.passo, casas)} /></td>
                  <td><Formula math={numTex(l.prox, casas)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>Ver de novo</button>
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
