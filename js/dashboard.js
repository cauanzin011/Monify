import { formatarMoeda as dinheiro } from "./formatacao.js"

function copiarItens(origemId, destinoId, limite = Infinity) {
  const origem = document.getElementById(origemId);
  const destino = document.getElementById(destinoId);
  destino.replaceChildren();

  [...origem.children].slice(0, limite).forEach((item) => {
    const copia = item.cloneNode(true);
    copia.querySelectorAll(".botaoRemover").forEach((botao) => botao.remove());
    destino.append(copia);
  });
}

function desenharGrafico(transacoes, agora) {
  const grafico = document.getElementById("graficoMensal");
  const meses = [];

  for (let deslocamento = 5; deslocamento >= 0; deslocamento--) {
    const data = new Date(agora.getFullYear(), agora.getMonth() - deslocamento, 1);
    const chave = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}`;
    meses.push({
      chave,
      rotulo: data.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""),
      receitas: 0,
      despesas: 0
    });
  }

  transacoes.forEach((item) => {
    const mes = meses.find((mesItem) => mesItem.chave === item.dataset.data?.slice(0, 7));
    if (!mes) return;
    const valor = Number(item.dataset.valor) || 0;
    if (item.dataset.tipo === "receita") mes.receitas += valor;
    else mes.despesas += valor;
  });

  const maior = Math.max(1, ...meses.flatMap((mes) => [mes.receitas, mes.despesas]));
  grafico.innerHTML = meses.map((mes) => `
    <div class="graficoGrupo" aria-label="${mes.rotulo}: receitas ${dinheiro(mes.receitas)}, despesas ${dinheiro(mes.despesas)}">
      <div class="graficoBarras">
        <span class="barra barraReceita" style="--altura:${mes.receitas ? Math.max(2, mes.receitas / maior * 100) : 0}%"></span>
        <span class="barra barraDespesa" style="--altura:${mes.despesas ? Math.max(2, mes.despesas / maior * 100) : 0}%"></span>
      </div>
      <span class="graficoRotulo">${mes.rotulo}</span>
    </div>
  `).join("");
}

function atualizarDashboard() {
  const agora = new Date();
  const mesAtual = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}`;
  const transacoes = [...document.querySelectorAll("#listaTodasTransacoes > .transacao")];
  const transacoesDoMes = transacoes.filter((item) => item.dataset.data?.startsWith(mesAtual));

  const receitas = transacoesDoMes
    .filter((item) => item.dataset.tipo === "receita")
    .reduce((total, item) => total + (Number(item.dataset.valor) || 0), 0);
  const despesas = transacoesDoMes
    .filter((item) => item.dataset.tipo === "despesa")
    .reduce((total, item) => total + (Number(item.dataset.valor) || 0), 0);
  const saldo = [...document.querySelectorAll("#listaTodasContas > .conta")]
    .reduce((total, item) => total + (Number(item.dataset.valor) || 0), 0);

  document.getElementById("saldoTotal").textContent = dinheiro(saldo);
  document.getElementById("receitas").textContent = dinheiro(receitas);
  document.getElementById("despesas").textContent = dinheiro(despesas);
  document.getElementById("economia").textContent = dinheiro(receitas - despesas);

  const recentes = transacoes
    .slice()
    .sort((a, b) => (b.dataset.data || "").localeCompare(a.dataset.data || ""));
  const listaRecentes = document.getElementById("listaTransacoes");
  listaRecentes.replaceChildren();
  recentes.slice(0, 5).forEach((item) => {
    const copia = item.cloneNode(true);
    copia.querySelectorAll(".botaoRemover").forEach((botao) => botao.remove());
    listaRecentes.append(copia);
  });

  copiarItens("listaTodasContas", "listaContas", 4);
  copiarItens("listaTodosOrcamentos", "listaOrcamentos", 4);
  copiarItens("listaTodasMetas", "listaMetas", 4);
  desenharGrafico(transacoes, agora);
}

window.addEventListener("dashboard:atualizar", atualizarDashboard);
atualizarDashboard();
