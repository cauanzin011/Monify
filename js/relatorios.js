import { formatarMoeda as brl } from "./formatacao.js"
import { mostrarMensagem } from "./mensagem.js"

const campoPeriodo = document.getElementById("periodoRelatorio")
const textoPeriodo = document.getElementById("periodoRelatorioTexto")
const listaCategorias = document.getElementById("listaCategorias")
const listaTransacoesRelatorio = document.getElementById("listaTransacoesRelatorio")
const modalExportar = document.getElementById("painelExportarRelatorio")
const formularioExportar = document.getElementById("formularioRelatorio")
const formatoExportacao = document.getElementById("campoFormatoRelatorio")

const moedaCsv = (valor) => Number(valor || 0).toFixed(2).replace(".", ",")
const escaparHtml = (texto = "") => String(texto).replace(/[&<>"']/g, (caractere) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[caractere]))

function mesLocalAtual() {
  const agora = new Date()
  return `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}`
}

function obterTransacoesDoMes() {
  const mesSelecionado = campoPeriodo.value
  return [...document.querySelectorAll("#listaTodasTransacoes > .transacao")]
    .map((elemento) => ({
      data: elemento.dataset.data || "",
      tipo: elemento.dataset.tipo || "despesa",
      valor: Number(elemento.dataset.valor) || 0,
      categoria: elemento.dataset.categoria || "Sem categoria",
      descricao: elemento.querySelector(".transacaoNome")?.textContent.trim() || "Transação"
    }))
    .filter((transacao) => transacao.data.startsWith(mesSelecionado))
    .sort((a, b) => b.data.localeCompare(a.data) || a.descricao.localeCompare(b.descricao, "pt-BR"))
}

function formatarData(dataIso) {
  const [ano, mes, dia] = dataIso.split("-")
  return `${dia}/${mes}/${ano}`
}

function calcularRelatorio(transacoes) {
  const receitas = transacoes
    .filter((item) => item.tipo === "receita")
    .reduce((total, item) => total + item.valor, 0)
  const despesasLista = transacoes.filter((item) => item.tipo === "despesa")
  const despesas = despesasLista.reduce((total, item) => total + item.valor, 0)
  const porCategoria = new Map()

  despesasLista.forEach((item) => {
    porCategoria.set(item.categoria, (porCategoria.get(item.categoria) || 0) + item.valor)
  })

  return {
    receitas,
    despesas,
    resultado: receitas - despesas,
    despesasLista,
    maiorDespesa: despesasLista.reduce((maior, item) => !maior || item.valor > maior.valor ? item : maior, null),
    mediaDespesas: despesasLista.length ? despesas / despesasLista.length : 0,
    categorias: [...porCategoria.entries()]
      .map(([categoria, total]) => ({ categoria, total }))
      .sort((a, b) => b.total - a.total),
    transacoes
  }
}

function desenharRelatorio() {
  if (!campoPeriodo.value) campoPeriodo.value = mesLocalAtual()

  const [ano, mes] = campoPeriodo.value.split("-").map(Number)
  const rotuloMes = new Date(ano, mes - 1, 1).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric"
  })
  textoPeriodo.textContent = rotuloMes.charAt(0).toLocaleUpperCase("pt-BR") + rotuloMes.slice(1)

  const relatorio = calcularRelatorio(obterTransacoesDoMes())
  document.getElementById("relatorioReceitas").textContent = brl(relatorio.receitas)
  document.getElementById("relatorioDespesas").textContent = brl(relatorio.despesas)
  document.getElementById("relatorioResultado").textContent = brl(relatorio.resultado)
  document.getElementById("maiorDespesa").textContent = relatorio.maiorDespesa
    ? `${relatorio.maiorDespesa.descricao} · ${brl(relatorio.maiorDespesa.valor)}`
    : "—"
  document.getElementById("mediaGastos").textContent = brl(relatorio.mediaDespesas)
  document.getElementById("totalTransacoes").textContent = String(relatorio.transacoes.length)

  const totalDespesas = relatorio.despesas || 1
  listaCategorias.innerHTML = relatorio.categorias.map(({ categoria, total }) => {
    const porcentagem = relatorio.despesas ? Math.round(total / totalDespesas * 100) : 0
    return `
      <li class="medidor">
        <div class="medidorTopo">
          <span>${escaparHtml(categoria)}</span>
          <span class="medidorPorcentagem">${porcentagem}%</span>
        </div>
        <div class="medidorTrilho" role="progressbar" aria-label="${escaparHtml(categoria)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${porcentagem}">
          <span class="medidorPreenchimento" style="--valor:${Math.min(porcentagem, 100)}%"></span>
        </div>
        <p class="medidorNota">${brl(total)}</p>
      </li>
    `
  }).join("")

  listaTransacoesRelatorio.innerHTML = relatorio.transacoes.map((item) => {
    const receita = item.tipo === "receita"
    return `
      <li class="transacao">
        <span class="transacaoIcone ${receita ? "transacaoIconeReceita" : "transacaoIconeDespesa"}">
          <svg class="icone" aria-hidden="true"><use href="${receita ? "#iSobe" : "#iDesce"}"/></svg>
        </span>
        <div class="transacaoCorpo">
          <p class="transacaoNome">${escaparHtml(item.descricao)}</p>
          <p class="transacaoInfo">${escaparHtml(item.categoria)} · ${formatarData(item.data)}</p>
        </div>
        <p class="transacaoValor ${receita ? "transacaoValorReceita" : "transacaoValorDespesa"}">${receita ? "+" : "−"}${brl(item.valor)}</p>
      </li>
    `
  }).join("")
}

function valorCsv(texto) {
  let valor = String(texto ?? "")
  const numeroNegativo = /^\s*-?\d+(,\d+)?$/.test(valor)
  if (!numeroNegativo && /^[\s]*[=+@-]/.test(valor)) valor = `'${valor}`
  return `"${valor.replaceAll('"', '""')}"`
}

function baixarCsv() {
  const relatorio = calcularRelatorio(obterTransacoesDoMes())
  const [ano, mes] = campoPeriodo.value.split("-")
  const linhas = [
    ["RELATÓRIO FINANCEIRO", textoPeriodo.textContent],
    [],
    ["RESUMO", "VALOR (" + (localStorage.getItem("moeda") || "BRL") + ")"],
    ["Receitas", moedaCsv(relatorio.receitas)],
    ["Despesas", moedaCsv(relatorio.despesas)],
    ["Resultado", moedaCsv(relatorio.resultado)],
    ["Quantidade de transações", relatorio.transacoes.length],
    [],
    ["DESPESAS POR CATEGORIA", "VALOR"],
    ...relatorio.categorias.map((item) => [item.categoria, moedaCsv(item.total)]),
    [],
    ["TRANSAÇÕES", "DATA", "TIPO", "DESCRIÇÃO", "CATEGORIA", "VALOR"]
  ]

  relatorio.transacoes.forEach((item) => {
    linhas.push([
      "",
      formatarData(item.data),
      item.tipo === "receita" ? "Receita" : "Despesa",
      item.descricao,
      item.categoria,
      moedaCsv(item.valor)
    ])
  })

  const csv = "\uFEFF" + linhas.map((linha) => linha.map(valorCsv).join(";")).join("\r\n")
  const arquivo = new Blob([csv], { type: "text/csv;charset=utf-8" })
  const endereco = URL.createObjectURL(arquivo)
  const link = document.createElement("a")
  link.href = endereco
  link.download = `relatorio-financeiro-${ano}-${mes}.csv`
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(endereco), 1000)
}

function baixarPdf() {
  const relatorio = calcularRelatorio(obterTransacoesDoMes())
  const janela = window.open("", "_blank")
  if (!janela) {
    mostrarMensagem("O navegador bloqueou a janela de impressão. Permita pop-ups para baixar o PDF.", "erro")
    return
  }

  const categorias = relatorio.categorias.map((item) => `
    <tr><td>${escaparHtml(item.categoria)}</td><td>${escaparHtml(brl(item.total))}</td></tr>
  `).join("")
  const transacoes = relatorio.transacoes.map((item) => `
    <tr>
      <td>${formatarData(item.data)}</td>
      <td>${item.tipo === "receita" ? "Receita" : "Despesa"}</td>
      <td>${escaparHtml(item.descricao)}</td>
      <td>${escaparHtml(item.categoria)}</td>
      <td>${escaparHtml(brl(item.valor))}</td>
    </tr>
  `).join("")

  janela.addEventListener("load", () => {
    janela.focus()
    janela.print()
  }, { once: true })
  janela.document.write(`<!doctype html>
    <html lang="pt-BR"><head><meta charset="utf-8"><title>Relatório financeiro — ${escaparHtml(textoPeriodo.textContent)}</title>
    <style>
      body{font:14px Arial,sans-serif;color:#17221d;margin:32px}h1,h2{margin:0 0 12px}h2{margin-top:24px;font-size:17px}
      .resumo{display:flex;gap:28px;flex-wrap:wrap;margin:20px 0}.resumo p{margin:0}.muted{color:#64736b}
      table{width:100%;border-collapse:collapse;margin-top:8px}th,td{text-align:left;padding:8px;border-bottom:1px solid #dce3df}th{background:#f1f5f2}
      @media print{body{margin:16mm}tr{break-inside:avoid}}
    </style></head><body>
      <h1>Relatório financeiro</h1><p class="muted">${escaparHtml(textoPeriodo.textContent)}</p>
      <div class="resumo"><p>Receitas: <strong>${escaparHtml(brl(relatorio.receitas))}</strong></p>
      <p>Despesas: <strong>${escaparHtml(brl(relatorio.despesas))}</strong></p>
      <p>Resultado: <strong>${escaparHtml(brl(relatorio.resultado))}</strong></p>
      <p>Transações: <strong>${relatorio.transacoes.length}</strong></p></div>
      <h2>Despesas por categoria</h2><table><thead><tr><th>Categoria</th><th>Total</th></tr></thead><tbody>${categorias || "<tr><td colspan='2'>Sem despesas neste mês.</td></tr>"}</tbody></table>
      <h2>Transações do mês</h2><table><thead><tr><th>Data</th><th>Tipo</th><th>Descrição</th><th>Categoria</th><th>Valor</th></tr></thead><tbody>${transacoes || "<tr><td colspan='5'>Nenhuma transação neste mês.</td></tr>"}</tbody></table>
    </body></html>`)
  janela.document.close()
}

campoPeriodo.value = mesLocalAtual()
campoPeriodo.addEventListener("change", desenharRelatorio)
window.addEventListener("dashboard:atualizar", desenharRelatorio)
window.addEventListener("preferencias:moeda-alterada", desenharRelatorio)

document.getElementById("botaoExportarRelatorio").addEventListener("click", () => {
  modalExportar.style.display = "flex"
})

formularioExportar.addEventListener("submit", (evento) => {
  evento.preventDefault()
  modalExportar.style.display = "none"
  if (formatoExportacao.value === "pdf") baixarPdf()
  else baixarCsv()
})

desenharRelatorio()
