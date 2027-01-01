import { supabase, usuarioAtual } from "./supabase.js"
import { formatarMoeda as brl } from "./formatacao.js"
import { mostrarMensagem } from "./mensagem.js"

const escapar = (texto = "") => String(texto).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]))
const formulario = document.getElementById("formularioConta")
const lista = document.getElementById("listaTodasContas")
const painel = document.getElementById("painelNovaConta")

function renderizarConta(registro) {
    const cartao = registro.tipo === "Cartão de crédito"
    const valorExibido = cartao ? -Math.abs(Number(registro.saldo)) : Number(registro.saldo)
    const info = cartao ? "Fatura aberta" : registro.tipo
    const classeValor = valorExibido < 0 ? "contaValorNegativo" : ""

    lista.insertAdjacentHTML("beforeend", `
        <li class="conta" data-id="${escapar(registro.id)}" data-valor="${valorExibido}">
            <div>
                <p class="contaNome">${escapar(registro.nome)}</p>
                <p class="contaInfo">${escapar(info)}</p>
            </div>
            <div class="contaAcoes">
                <p class="contaValor ${classeValor}">${brl(valorExibido)}</p>
                <button class="botaoRemover" type="button" aria-label="Remover conta" title="Remover">
                    <svg class="icone" aria-hidden="true"><use href="#iLixeira"/></svg>
                </button>
            </div>
        </li>
    `)
}

async function carregarContas() {
    if (!await usuarioAtual()) return

    const { data, error } = await supabase
        .from("contas")
        .select("id, nome, tipo, saldo")
        .order("criado_em", { ascending: false })

    if (error) {
        console.error("Erro ao carregar contas:", error)
        return
    }

    lista.replaceChildren()
    data.forEach(renderizarConta)
    window.dispatchEvent(new Event("dashboard:atualizar"))
}

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault()
    if (!await usuarioAtual()) return

    const registro = {
        nome: document.getElementById("campoNomeConta").value.trim(),
        tipo: document.getElementById("campoTipoConta").value,
        saldo: Number(document.getElementById("campoSaldoConta").value)
    }

    const { data, error } = await supabase
        .from("contas")
        .insert(registro)
        .select("id, nome, tipo, saldo")
        .single()

    if (error) {
        console.error("Erro ao salvar conta:", error)
        mostrarMensagem("Não foi possível salvar a conta. Confira sua conexão e tente novamente.", "erro")
        return
    }

    renderizarConta(data)
    formulario.reset()
    painel.style.display = "none"
    window.dispatchEvent(new Event("dashboard:atualizar"))
})

lista.addEventListener("click", async (evento) => {
    const botao = evento.target.closest(".botaoRemover")
    if (!botao) return

    const item = botao.closest("li[data-id]")
    const { error } = await supabase.from("contas").delete().eq("id", item.dataset.id)

    if (error) {
        console.error("Erro ao remover conta:", error)
        mostrarMensagem("Não foi possível remover a conta.", "erro")
        return
    }

    item.remove()
    window.dispatchEvent(new Event("dashboard:atualizar"))
})

carregarContas()
window.addEventListener("preferencias:moeda-alterada", carregarContas)
