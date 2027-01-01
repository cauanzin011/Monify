import { supabase, usuarioAtual } from "./supabase.js"
import { formatarMoeda as brl } from "./formatacao.js"
import { mostrarMensagem } from "./mensagem.js"

const formulario = document.getElementById("formularioTransacao")
const lista = document.getElementById("listaTodasTransacoes")
const painelTransacao = document.getElementById("painelNovaTransacao")
const escapar = (texto = "") => String(texto).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]))

function renderizarTransacao(registro) {
    const receita = registro.tipo === "receita"
    const dataIso = registro.data
    const dataBr = dataIso.split("-").reverse().join("/")
    const icone = receita ? "#iSobe" : "#iDesce"
    const classeIcone = receita ? "transacaoIconeReceita" : "transacaoIconeDespesa"
    const classeValor = receita ? "transacaoValorReceita" : "transacaoValorDespesa"

    lista.insertAdjacentHTML("beforeend", `
        <li class="transacao transacaoComBotao"
            data-id="${escapar(registro.id)}"
            data-tipo="${escapar(registro.tipo)}"
            data-valor="${Number(registro.valor)}"
            data-data="${escapar(dataIso)}"
            data-categoria="${escapar(registro.categoria)}">
            <span class="transacaoIcone ${classeIcone}">
                <svg class="icone" aria-hidden="true"><use href="${icone}"/></svg>
            </span>
            <div class="transacaoCorpo">
                <p class="transacaoNome">${escapar(registro.descricao)}</p>
                <p class="transacaoInfo">${escapar(registro.categoria)} - ${dataBr}</p>
            </div>
            <p class="transacaoValor ${classeValor}">${receita ? "+" : "−"}${brl(Number(registro.valor))}</p>
            <button class="botaoRemover" type="button" aria-label="Remover transação" title="Remover">
                <svg class="icone" aria-hidden="true"><use href="#iLixeira"/></svg>
            </button>
        </li>
    `)
}

async function carregarTransacoes() {
    if (!await usuarioAtual()) return

    const { data, error } = await supabase
        .from("transacoes")
        .select("id, tipo, descricao, valor, data, categoria")
        .order("data", { ascending: false })

    if (error) {
        console.error("Erro ao carregar transações:", error)
        return
    }

    lista.replaceChildren()
    data.forEach(renderizarTransacao)
    window.dispatchEvent(new Event("dashboard:atualizar"))
}

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault()
    if (!await usuarioAtual()) return

    const dados = new FormData(formulario)
    const registro = {
        tipo: dados.get("inputTransacao"),
        descricao: dados.get("inputDescricao").trim(),
        valor: Number(dados.get("inputValor")),
        data: dados.get("inputData"),
        categoria: dados.get("inputCategoria")
    }

    const { data, error } = await supabase
        .from("transacoes")
        .insert(registro)
        .select("id, tipo, descricao, valor, data, categoria")
        .single()

    if (error) {
        console.error("Erro ao salvar transação:", error)
        mostrarMensagem("Não foi possível salvar a transação. Confira sua conexão e tente novamente.", "erro")
        return
    }

    renderizarTransacao(data)
    formulario.reset()
    painelTransacao.style.display = "none"
    window.dispatchEvent(new Event("dashboard:atualizar"))
})

lista.addEventListener("click", async (evento) => {
    const botao = evento.target.closest(".botaoRemover")
    if (!botao) return

    const item = botao.closest("li[data-id]")
    const { error } = await supabase.from("transacoes").delete().eq("id", item.dataset.id)

    if (error) {
        console.error("Erro ao remover transação:", error)
        mostrarMensagem("Não foi possível remover a transação.", "erro")
        return
    }

    item.remove()
    window.dispatchEvent(new Event("dashboard:atualizar"))
})

carregarTransacoes()
window.addEventListener("preferencias:moeda-alterada", carregarTransacoes)
