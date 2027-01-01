import { supabase, usuarioAtual } from "./supabase.js"
import { formatarMoeda as brl } from "./formatacao.js"
import { mostrarMensagem } from "./mensagem.js"

const escapar = (texto = "") => String(texto).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]))
const formulario = document.getElementById("formularioOrcamento")
const lista = document.getElementById("listaTodosOrcamentos")
const painel = document.getElementById("painelNovoOrcamento")

function renderizarOrcamento(registro) {
    lista.insertAdjacentHTML("beforeend", `
        <li class="medidor" data-id="${escapar(registro.id)}"
            data-categoria="${escapar(registro.categoria)}"
            data-limite="${Number(registro.limite)}"
            data-alerta="${Number(registro.alerta)}">
            <div class="medidorTopo">
                <span>${escapar(registro.categoria)}</span>
                <span class="medidorAcoes">
                    <span class="medidorPorcentagem">0%</span>
                    <button class="botaoRemover" type="button"
                        aria-label="Remover orçamento ${escapar(registro.categoria)}" title="Remover">
                        <svg class="icone" aria-hidden="true"><use href="#iLixeira"/></svg>
                    </button>
                </span>
            </div>
            <div class="medidorTrilho" role="progressbar"
                aria-label="${escapar(registro.categoria)}" aria-valuemin="0" aria-valuemax="100"
                aria-valuenow="0">
                <span class="medidorPreenchimento" style="--valor:0%"></span>
            </div>
            <p class="medidorNota"></p>
        </li>
    `)
}

function atualizarGastosOrcamentos() {
    const agora = new Date()
    const mesAtual = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}`
    const transacoes = [...document.querySelectorAll("#listaTodasTransacoes .transacao")]

    lista.querySelectorAll(".medidor").forEach((orcamento) => {
        const categoria = orcamento.dataset.categoria
        const limite = Number(orcamento.dataset.limite)
        const alerta = Number(orcamento.dataset.alerta)
        const gasto = transacoes
            .filter((item) =>
                item.dataset.tipo === "despesa" &&
                item.dataset.categoria === categoria &&
                item.dataset.data?.startsWith(mesAtual)
            )
            .reduce((total, item) => total + Number(item.dataset.valor), 0)

        const porcentagem = limite > 0 ? Math.round((gasto / limite) * 100) : 0
        const restante = limite - gasto
        const textoRestante = restante >= 0
            ? `restam ${brl(restante)}`
            : `excedeu em ${brl(Math.abs(restante))}`

        orcamento.classList.toggle("medidorAlerta", porcentagem >= alerta)
        orcamento.querySelector(".medidorPorcentagem").textContent = `${porcentagem}%`
        orcamento.querySelector(".medidorTrilho").setAttribute("aria-valuenow", Math.min(porcentagem, 100))
        orcamento.querySelector(".medidorPreenchimento").style.setProperty("--valor", `${Math.min(porcentagem, 100)}%`)
        orcamento.querySelector(".medidorNota").textContent =
            `${brl(gasto)} de ${brl(limite)} · ${textoRestante}`
    })
}

async function carregarOrcamentos() {
    if (!await usuarioAtual()) return

    const { data, error } = await supabase
        .from("orcamentos")
        .select("id, categoria, limite, alerta")
        .order("criado_em", { ascending: false })

    if (error) {
        console.error("Erro ao carregar orçamentos:", error)
        return
    }

    lista.replaceChildren()
    data.forEach(renderizarOrcamento)
    atualizarGastosOrcamentos()
    window.dispatchEvent(new Event("dashboard:atualizar"))
}

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault()
    if (!await usuarioAtual()) return

    const registro = {
        categoria: document.getElementById("campoCategoriaOrcamento").value,
        limite: Number(document.getElementById("campoLimiteOrcamento").value),
        alerta: Number(document.getElementById("campoAlertaOrcamento").value) || 90
    }

    if (registro.limite <= 0) {
        mostrarMensagem("Informe um limite maior que zero.", "erro")
        return
    }

    const { data, error } = await supabase
        .from("orcamentos")
        .insert(registro)
        .select("id, categoria, limite, alerta")
        .single()

    if (error) {
        console.error("Erro ao salvar orçamento:", error)
        mostrarMensagem("Não foi possível salvar o orçamento. Confira sua conexão e tente novamente.", "erro")
        return
    }

    renderizarOrcamento(data)
    atualizarGastosOrcamentos()
    formulario.reset()
    painel.style.display = "none"
    window.dispatchEvent(new Event("dashboard:atualizar"))
})

lista.addEventListener("click", async (evento) => {
    const botao = evento.target.closest(".botaoRemover")
    if (!botao) return

    const item = botao.closest("li[data-id]")
    const { error } = await supabase.from("orcamentos").delete().eq("id", item.dataset.id)

    if (error) {
        console.error("Erro ao remover orçamento:", error)
        mostrarMensagem("Não foi possível remover o orçamento.", "erro")
        return
    }

    item.remove()
    window.dispatchEvent(new Event("dashboard:atualizar"))
})

window.addEventListener("dashboard:atualizar", atualizarGastosOrcamentos)
carregarOrcamentos()
window.addEventListener("preferencias:moeda-alterada", () => {
    atualizarGastosOrcamentos()
    window.dispatchEvent(new Event("dashboard:atualizar"))
})
