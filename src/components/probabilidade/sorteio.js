// Sorteios com semente para as figuras da Probabilidade (capítulo 12).
//
// Toda figura com acaso usa este gerador, nunca Math.random: com a mesma
// semente, a sequência é a mesma no build (HTML estático), no navegador, na
// captura de tela e no celular. A figura que o aluno vê é a que o autor
// conferiu. Para “sortear de novo”, o componente troca a semente.
//
// Uso:
//   import {criarSorteio} from '@site/src/components/probabilidade/sorteio';
//   const s = criarSorteio(7);
//   s.uniforme();          // número em [0, 1)
//   s.uniforme(2, 5);      // número em [2, 5)
//   s.inteiro(1, 6);       // inteiro de 1 a 6, cada um com chance 1/6
//   s.discreto([1, 2, 7]); // índice 0, 1 ou 2, com chances 1/10, 2/10, 7/10
//   s.escolha(['a', 'b'], [0.9, 0.1]);
//   s.bernoulli(0.3);      // 1 com chance 0,3; 0 com chance 0,7
//   s.exponencial(2);      // Exp(λ = 2), pela TAXA (média 1/2)
//   s.normal(500, 4);      // normal de média 500 e DESVIO-PADRÃO 4

// Gerador mulberry32: 32 bits de estado, rápido, e bom o bastante para
// figuras (não para criptografia). Devolve números em [0, 1).
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function proximo() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Mistura a semente com um número (o índice da trajetória, por exemplo), para
// que sementes vizinhas (1, 2, 3) deem sequências sem parentesco visível.
export function misturarSemente(seed, k = 0) {
  let h = (Math.imul(seed >>> 0, 2654435761) ^ Math.imul(k + 1, 1597334677)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 2246822507) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

export function criarSorteio(seed = 1) {
  const u = mulberry32(seed);
  let guardado = null;
  const s = {
    proximo: u,
    uniforme: (a = 0, b = 1) => a + (b - a) * u(),
    inteiro: (a, b) => a + Math.floor(u() * (b - a + 1)),
    discreto(pesos) {
      let total = 0;
      for (const w of pesos) total += w;
      let r = u() * total;
      for (let i = 0; i < pesos.length; i += 1) {
        r -= pesos[i];
        if (r < 0) return i;
      }
      return pesos.length - 1;
    },
    escolha: (valores, pesos) => valores[s.discreto(pesos ?? valores.map(() => 1))],
    bernoulli: (p) => (u() < p ? 1 : 0),
    // Inversa da acumulada: se U é uniforme em [0, 1), -ln(1 - U)/λ é Exp(λ).
    exponencial: (taxa = 1) => -Math.log(1 - u()) / taxa,
    // Box-Muller: dois uniformes viram duas normais padrão independentes; a
    // segunda fica guardada para a chamada seguinte.
    normal(media = 0, desvio = 1) {
      if (guardado !== null) {
        const z = guardado;
        guardado = null;
        return media + desvio * z;
      }
      const u1 = 1 - u(); // em (0, 1]: o logaritmo nunca recebe 0
      const u2 = u();
      const r = Math.sqrt(-2 * Math.log(u1));
      guardado = r * Math.sin(2 * Math.PI * u2);
      return media + desvio * r * Math.cos(2 * Math.PI * u2);
    },
  };
  return s;
}
