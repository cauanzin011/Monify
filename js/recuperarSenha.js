import { supabase } from "./supabase.js"

const formulario = document.querySelector(".cartaoAcesso")
const campoEmail = document.querySelector("#email")
const mensagem = document.querySelector("#mensagem")
const botao = document.querySelector("#botao")

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault()

    mensagem.textContent = ""
    mensagem.className = "mensagemForm"
    botao.disabled = true
    botao.textContent = "Enviando..."

    try {
        const { error } = await supabase.auth.resetPasswordForEmail(campoEmail.value.trim(), {
            redirectTo: "https://cauanzin011.github.io/Monify/novaSenha.html"
        })

        if (error) throw error

        mensagem.textContent = "Se esse e-mail estiver cadastrado, enviaremos um link para você criar uma nova senha. Confira sua caixa de entrada e o spam."
        mensagem.className = "mensagemForm mensagemSucesso"
        mensagem.setAttribute("role", "status")
    } catch (erro) {
        console.error("Erro ao solicitar recuperação de senha:", erro)
        mensagem.textContent = "Não foi possível enviar o link agora. Confira o e-mail e tente novamente."
        mensagem.className = "mensagemForm mensagemErro"
        mensagem.setAttribute("role", "alert")
    } finally {
        botao.disabled = false
        botao.textContent = "Enviar link"
    }
})
