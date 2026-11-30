#!/usr/bin/env python3
"""Confere o código das lições: roda os blocos Python e compara as saídas.

Uma lição com código é lida como um notebook. Os blocos ```python rodam em
ordem, de cima para baixo, todos no mesmo espaço de nomes: uma variável criada
num bloco continua valendo nos blocos seguintes.

Quando o bloco de código seguinte a um bloco Python é um bloco de saída,

    ```text title="Saída"
    ...
    ```

o que o bloco Python imprimiu tem que ser igual ao texto desse bloco. É a
conferência por cálculo do CLAUDE.md, aplicada ao código: a saída mostrada ao
aluno é a saída real, e não a que o autor imaginou.

Um bloco que não deve rodar (um esboço, ou um trecho que não faz sentido
rodar sozinho) leva `nao-rodar` na linha de abertura: ```python nao-rodar.
Um bloco que deve dar erro leva `erro-esperado`: ele roda, e a conferência
falha se ele NÃO der erro.

Exercícios de código usam um par de marcas com o número do exercício:

    ```python exercicio=4.2      no enunciado: o código, sem a saída
    ```python gabarito=4.2       no gabarito: o código (o mesmo, ou o
                                 corrigido) e, logo depois, o bloco Saída

O bloco do enunciado roda, para provar que o código mostrado ao aluno é
válido, mas não pode ser seguido de um bloco Saída: a saída entregaria a
resposta. O bloco do gabarito precisa ser seguido do bloco Saída, conferido
como qualquer outro. Todo exercício precisa do seu gabarito; um gabarito sem
exercício é aceito (o exercício de implementar do zero não tem código no
enunciado). Os dois rodam
numa cópia do espaço de nomes, para que um exercício não mude as variáveis
que o resto da lição usa. Um código com defeito que quebra leva também
`erro-esperado` (```python exercicio=4.3 erro-esperado).

Uso (com o Python do ambiente das lições, que tem NumPy e PyTorch):

    .venv/bin/python scripts/conferir-codigo.py docs/deep-learning/
    .venv/bin/python scripts/conferir-codigo.py docs/deep-learning/fundamentos/01-o-neuronio.mdx

Os blocos rodam numa pasta temporária, para que um arquivo gravado pelo código
da lição não caia dentro do repositório. Sai com código 1 se algum bloco falhar.
"""

import contextlib
import difflib
import io
import os
import re
import sys
import tempfile
import traceback
from pathlib import Path

ABERTURA = re.compile(r"^(?P<recuo>[ \t]*)(?P<cerca>`{3,}|~{3,})(?P<info>.*)$")


def ler_blocos(texto):
    """Devolve os blocos de código do arquivo: (linha, linguagem, meta, código)."""
    linhas = texto.split("\n")
    blocos = []
    i = 0
    while i < len(linhas):
        m = ABERTURA.match(linhas[i])
        if not m:
            i += 1
            continue
        recuo, cerca, info = m.group("recuo"), m.group("cerca"), m.group("info").strip()
        partes = info.split(None, 1)
        linguagem = partes[0] if partes else ""
        meta = partes[1] if len(partes) > 1 else ""
        inicio = i + 1
        j = inicio
        while j < len(linhas):
            fim = linhas[j].strip()
            if fim.startswith(cerca[0] * len(cerca)) and set(fim) == {cerca[0]}:
                break
            j += 1
        corpo = []
        for linha in linhas[inicio:j]:
            corpo.append(linha[len(recuo):] if linha.startswith(recuo) else linha.lstrip())
        blocos.append((inicio, linguagem, meta, "\n".join(corpo)))
        i = j + 1
    return blocos


def eh_saida(linguagem, meta):
    return linguagem == "text" and re.search(r'title=["\']Sa[ií]da["\']', meta) is not None


def marca(meta, nome):
    """O valor de `nome=valor` na linha de abertura, ou None."""
    for parte in meta.split():
        if parte.startswith(nome + "="):
            return parte.split("=", 1)[1]
    return None


def normalizar(texto):
    return "\n".join(linha.rstrip() for linha in texto.strip("\n").split("\n")).strip("\n")


def conferir_arquivo(caminho):
    blocos = ler_blocos(caminho.read_text(encoding="utf-8"))
    python = [b for b in blocos if b[1] in ("python", "py")]
    if not python:
        return 0, 0
    print(f"\n{caminho}")
    espaco = {"__name__": "__main__"}
    falhas = 0
    rodados = 0
    exercicios = {}   # número do exercício -> linha do enunciado
    gabaritos = set()
    pasta_original = os.getcwd()
    with tempfile.TemporaryDirectory() as pasta:
        os.chdir(pasta)
        try:
            for k, (linha, linguagem, meta, codigo) in enumerate(blocos):
                if linguagem not in ("python", "py") or "nao-rodar" in meta.split():
                    continue
                rodados += 1
                esperado_erro = "erro-esperado" in meta.split()
                exercicio = marca(meta, "exercicio")
                gabarito = marca(meta, "gabarito")
                seguinte = blocos[k + 1] if k + 1 < len(blocos) else None
                tem_saida = bool(seguinte and eh_saida(seguinte[1], seguinte[2]))
                if exercicio is not None:
                    exercicios.setdefault(exercicio, linha)
                    if tem_saida:
                        falhas += 1
                        print(f"  linha {linha}: o exercício {exercicio} mostra a saída no enunciado; ela vai só no gabarito")
                if gabarito is not None:
                    gabaritos.add(gabarito)
                    if not tem_saida and not esperado_erro:
                        falhas += 1
                        print(f"  linha {linha}: o gabarito {gabarito} não tem o bloco Saída logo depois")
                # Exercício e gabarito rodam numa cópia: não mudam a lição.
                onde = dict(espaco) if (exercicio or gabarito) else espaco
                saida = io.StringIO()
                erro = None
                try:
                    with contextlib.redirect_stdout(saida):
                        exec(compile(codigo, f"{caminho}:{linha}", "exec"), onde)
                except Exception as e:
                    # Sem o primeiro quadro, que é o exec deste script.
                    erro = "".join(traceback.format_exception(
                        type(e), e, e.__traceback__.tb_next))
                if esperado_erro:
                    if erro is None:
                        falhas += 1
                        print(f"  linha {linha}: o bloco marcado com erro-esperado rodou sem erro")
                    continue
                if erro is not None:
                    falhas += 1
                    print(f"  linha {linha}: o bloco deu erro\n{erro}")
                    continue
                if tem_saida:
                    obtido = normalizar(saida.getvalue())
                    mostrado = normalizar(seguinte[3])
                    if obtido != mostrado:
                        falhas += 1
                        print(f"  linha {linha}: a saída real não bate com o bloco Saída da linha {seguinte[0]}")
                        diff = difflib.unified_diff(
                            mostrado.split("\n"), obtido.split("\n"),
                            "na lição", "saída real", lineterm="")
                        print("\n".join("    " + d for d in diff))
        finally:
            os.chdir(pasta_original)
    for numero, linha in exercicios.items():
        if numero not in gabaritos:
            falhas += 1
            print(f"  linha {linha}: o exercício {numero} não tem bloco gabarito={numero}")
    situacao = "ok" if falhas == 0 else f"{falhas} falha(s)"
    print(f"  {rodados} bloco(s) Python rodado(s): {situacao}")
    return rodados, falhas


def arquivos(alvos):
    for alvo in alvos:
        p = Path(alvo)
        if p.is_dir():
            yield from sorted(q for q in p.rglob("*") if q.suffix in (".md", ".mdx"))
        else:
            yield p


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    total_rodados = total_falhas = 0
    for caminho in arquivos(sys.argv[1:]):
        rodados, falhas = conferir_arquivo(caminho)
        total_rodados += rodados
        total_falhas += falhas
    print(f"\nTotal: {total_rodados} bloco(s) rodado(s), {total_falhas} falha(s).")
    return 1 if total_falhas else 0


if __name__ == "__main__":
    sys.exit(main())
