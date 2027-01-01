import { supabase, usuarioAtual } from "./supabase.js"
import { formatarMoeda as brl } from "./formatacao.js"
import { mostrarMensagem } from "./mensagem.js"

const escapar = (texto = "") => String(texto).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]))
const formulario = document.getElementById("formularioMeta")
const lista = document.getElementById("listaTodasMetas")
const painel = document.getElementById("painelNovaMeta")

function renderizarMeta(registro) {
    const alvo = Number(registro.alvo)
    const guardado = Number(registro.guardado)
    const porcentagem = alvo > 0 ? Math.round((guardado / alvo) * 100) : 0
    const prazoBr = registro.prazo ? registro.prazo.split("-").reverse().join("/") : ""
    const nota = `${brl(guardado)} de ${brl(alvo)}`
        + (prazoBr ? ` · até ${prazoBr}` : "")
        + (porcentagem >= 100 ? " · meta atingida" : "")

    lista.insertAdjacentHTML("beforeend", `
        <li class="medidor" data-id="${escapar(registro.id)}">
            <div class="medidorTopo">
                <span>${escapar(registro.nome)}</span>
                <span class="medidorAcoes">
                    <span class="medidorPorcentagem">${porcentagem}%</span>
                    <button class="botaoRemover" type="button" aria-label="Remover meta" title="Remover">
                        <svg class="icone" aria-hidden="true"><use href="#iLixeira"/></svg>
                    </button>
                </span>
            </div>
            <div class="medidorTrilho" role="progressbar" aria-label="${escapar(registro.nome)}"
                aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(porcentagem, 100)}">
                <span class="medidorPreenchimento" style="--valor:${Math.min(porcentagem, 100)}%"></span>
            </div>
            <p class="medidorNota">${nota}</p>
        </li>
    `)
}

async function carregarMetas() {
    if (!await usuarioAtual()) return

    const { data, error } = await supabase
        .from("metas")
        .select("id, nome, alvo, guardado, prazo")
        .order("criado_em", { ascending: false })

    if (error) {
        console.error("Erro ao carregar metas:", error)
        return
    }

    lista.replaceChildren()
    data.forEach(renderizarMeta)
    window.dispatchEvent(new Event("dashboard:atualizar"))
}

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault()
    if (!await usuarioAtual()) return

    const registro = {
        nome: document.getElementById("campoNomeMeta").value.trim(),
        alvo: Number(document.getElementById("campoAlvoMeta").value),
        guardado: Number(document.getElementById("campoGuardadoMeta").value) || 0,
        prazo: document.getElementById("campoPrazoMeta").value || null
    }

    if (registro.alvo <= 0) {
        mostrarMensagem("Informe um valor alvo maior que zero.", "erro")
        return
    }

    const { data, error } = await supabase
        .from("metas")
        .insert(registro)
        .select("id, nome, alvo, guardado, prazo")
        .single()

    if (error) {
        console.error("Erro ao salvar meta:", error)
        mostrarMensagem("Não foi possível salvar a meta. Confira sua conexão e tente novamente.", "erro")
        return
    }

    renderizarMeta(data)
    formulario.reset()
    painel.style.display = "none"
    window.dispatchEvent(new Event("dashboard:atualizar"))
})

lista.addEventListener("click", async (evento) => {
    const botao = evento.target.closest(".botaoRemover")
    if (!botao) return

    const item = botao.closest("li[data-id]")
    const { error } = await supabase.from("metas").delete().eq("id", item.dataset.id)

    if (error) {
        console.error("Erro ao remover meta:", error)
        mostrarMensagem("Não foi possível remover a meta.", "erro")
        return
    }

    item.remove()
    window.dispatchEvent(new Event("dashboard:atualizar"))
})

carregarMetas()
window.addEventListener("preferencias:moeda-alterada", carregarMetas)
