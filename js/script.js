import "./transacao.js"
import "./calculadora.js"
import "./orcamento.js"
import "./meta.js"
import "./contas.js"
import "./dashboard.js"
import "./relatorios.js"
import { supabase } from "./supabase.js"
import { mostrarMensagem } from "./mensagem.js"

const paineis = document.querySelectorAll(".painel")

function mostrarPainel(nome){
    paineis.forEach((painel) =>{
        painel.style.display = "none"
    })
    document.getElementById("painel" + nome).style.display = "flex"
}

function selecionarPainel(){
    ["Inicio", "Transacoes", "Contas", "Orcamentos", "Metas", "Calculadora", "Relatorios", "Configuracoes"]
    .forEach((nome) => {
        document.getElementById("botao" + nome).addEventListener("click", (evento) => {
            evento.preventDefault()
            mostrarPainel(nome)
        })
 })
}
selecionarPainel()

const abrir = (id) => (document.getElementById(id).style.display = "flex")
const fechar = (id) => (document.getElementById(id).style.display = "none")

document.getElementById("botaoNovaTransacao").onclick = () => abrir("painelNovaTransacao")
document.getElementById("fecharTransacao").onclick = () => fechar("painelNovaTransacao")
document.getElementById("cancelarTransacao").onclick = () => fechar("painelNovaTransacao")
document.getElementById("botaoSair").onclick = (e) => { e.preventDefault(), abrir("painelSair")}
document.getElementById("cancelarSair").onclick = () => fechar("painelSair")

const icones = document.querySelectorAll(".linkNavegacao:not(.linkSair)")
   
icones.forEach((icone) => {
    icone.addEventListener("click", () => {
        icones.forEach((item) => {
            item.classList.remove("ativo")
        })
        icone.classList.add("ativo")
    })
})


document.getElementById("botaoNovaConta").onclick = () => abrir("painelNovaConta")
document.getElementById("fecharConta").onclick = () => fechar("painelNovaConta")
document.getElementById("cancelarConta").onclick = () => fechar("painelNovaConta")

document.getElementById("botaoNovoOrcamento").onclick = () => abrir("painelNovoOrcamento")
document.getElementById("fecharOrcamento").onclick = () => fechar("painelNovoOrcamento")
document.getElementById("cancelarOrcamento").onclick = () => fechar("painelNovoOrcamento")

document.getElementById("botaoNovaMeta").onclick = () => abrir("painelNovaMeta")
document.getElementById("fecharMeta").onclick = () => fechar("painelNovaMeta")
document.getElementById("cancelarMeta").onclick = () => fechar("painelNovaMeta")

document.getElementById("fecharRelatorio").onclick = () => fechar("painelExportarRelatorio")
document.getElementById("cancelarRelatorio").onclick = () => fechar("painelExportarRelatorio")

document.getElementById("botaoTema").onclick = () => {
    document.documentElement.classList.toggle("escuro")

    const tema = document.documentElement.classList.contains("escuro")

    localStorage.setItem("tema", tema)
}

const temaSalvo = localStorage.getItem("tema")

if (temaSalvo === "true") {
    document.documentElement.classList.add("escuro")
}

const datas = document.querySelectorAll(".topoData")

const atual = new Date()
const ano = atual.getFullYear()
const mes = atual.getMonth() + 1
const dia = atual.getDate()

datas.forEach((item) => {
    item.textContent = `${dia}/${mes}/${ano}`
})

document
  .querySelectorAll("#painelInicio .cartaoLink[data-painel]")
  .forEach((link) => {
    link.addEventListener("click", (evento) => {
      evento.preventDefault()

      const nomePainel = link.dataset.painel
      document.getElementById(`botao${nomePainel}`).click()
    })
  })

const formularioPerfil = document.getElementById("formularioPerfil")
const formularioPreferencias = document.getElementById("formularioPreferencias")
const campoNomePerfil = document.getElementById("confNome")
const campoEmailPerfil = document.getElementById("confEmail")
const campoMoeda = document.getElementById("confMoeda")

const { data: { user }, error: erroUsuario } = await supabase.auth.getUser()

if (erroUsuario || !user) {
    console.error("Não há usuário conectado", erroUsuario)
    window.location.href = "index.html"
} else {
    campoNomePerfil.value = user.user_metadata?.nome || ""
    campoEmailPerfil.value = user.email || ""

    const moedaSalva = user.user_metadata?.moeda || localStorage.getItem("moeda") || "BRL"
    campoMoeda.value = ["BRL", "USD", "EUR"].includes(moedaSalva) ? moedaSalva : "BRL"
    localStorage.setItem("moeda", campoMoeda.value)
    window.dispatchEvent(new Event("preferencias:moeda-alterada"))
}

formularioPerfil.addEventListener("submit", async (evento) => {
    evento.preventDefault()

    const nome = campoNomePerfil.value.trim()
    const email = campoEmailPerfil.value.trim()
    if (!nome || !email) {
        mostrarMensagem("Preencha o nome e o e-mail.", "erro")
        return
    }

    const { data: sessaoAtual, error: erroSessao } = await supabase.auth.getUser()
    if (erroSessao || !sessaoAtual.user) {
        mostrarMensagem("Sua sessão expirou. Entre novamente.", "erro")
        window.setTimeout(() => { window.location.href = "index.html" }, 1600)
        return
    }

    const atualizacao = {
        data: { ...sessaoAtual.user.user_metadata, nome }
    }
    const emailMudou = email !== sessaoAtual.user.email
    if (emailMudou) atualizacao.email = email

    const { error } = await supabase.auth.updateUser(atualizacao)
    if (error) {
        console.error("Erro ao atualizar perfil:", error)
        mostrarMensagem(`Não foi possível salvar o perfil: ${error.message}`, "erro")
        return
    }

    mostrarMensagem(emailMudou
        ? "Nome salvo. O Supabase pode pedir confirmação no novo e-mail antes de alterá-lo."
        : "Perfil salvo.", "sucesso")
})

formularioPreferencias.addEventListener("submit", async (evento) => {
    evento.preventDefault()

    const moeda = campoMoeda.value
    const { data: sessaoAtual, error: erroSessao } = await supabase.auth.getUser()
    if (erroSessao || !sessaoAtual.user) {
        mostrarMensagem("Sua sessão expirou. Entre novamente.", "erro")
        window.setTimeout(() => { window.location.href = "index.html" }, 1600)
        return
    }

    const { error } = await supabase.auth.updateUser({
        data: { ...sessaoAtual.user.user_metadata, moeda }
    })
    if (error) {
        console.error("Erro ao salvar preferência:", error)
        mostrarMensagem(`Não foi possível salvar a moeda: ${error.message}`, "erro")
        return
    }

    localStorage.setItem("moeda", moeda)
    window.dispatchEvent(new Event("preferencias:moeda-alterada"))
    mostrarMensagem("Moeda salva e valores atualizados.", "sucesso")
})

document.getElementById("botaoLimparDados").addEventListener("click", async () => {
    const confirmou = window.confirm(
        "Apagar permanentemente todas as suas transações, contas, orçamentos e metas do Supabase?"
    )
    if (!confirmou) return

    const { data: sessaoAtual, error: erroSessao } = await supabase.auth.getUser()
    if (erroSessao || !sessaoAtual.user) {
        mostrarMensagem("Sua sessão expirou. Entre novamente.", "erro")
        window.setTimeout(() => { window.location.href = "index.html" }, 1600)
        return
    }

    const tabelas = ["transacoes", "contas", "orcamentos", "metas"]
    const resultados = await Promise.all(
        tabelas.map((tabela) =>
            supabase.from(tabela).delete().eq("user_id", sessaoAtual.user.id)
        )
    )
    const erros = resultados.filter((resultado) => resultado.error)

    if (erros.length) {
        erros.forEach(({ error }) => console.error("Erro ao limpar dados:", error))
        mostrarMensagem("Alguns dados não puderam ser apagados. Atualizando a tela.", "erro", 1800)
        window.setTimeout(() => window.location.reload(), 1800)
        return
    }

    mostrarMensagem("Seus dados foram apagados. Atualizando a tela.", "sucesso", 1800)
    window.setTimeout(() => window.location.reload(), 1800)
})

document.getElementById("confirmarSair").addEventListener("click", async () => {
    const { error } = await supabase.auth.signOut()
    if (error) {
        console.error("Erro ao sair:", error)
        mostrarMensagem("Não foi possível sair. Tente novamente.", "erro")
        return
    }

    window.location.href = "index.html"
})
