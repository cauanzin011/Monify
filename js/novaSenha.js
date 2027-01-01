import { supabase } from "./supabase.js"

const formulario = document.querySelector(".cartaoAcesso")
const mensagem = document.getElementById("mensagem")

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault()

    const senha = document.querySelector("#senha").value
    const confirmarSenha = document.querySelector("#confirmarSenha").value

    if(senha === confirmarSenha){
        const resultado = await supabase.auth.updateUser({
            password: confirmarSenha
        })
        
        const erro = resultado.error
        const dados = resultado.data
    
        if(erro){
                console.log("Erro:", erro)
                mensagem.textContent = `Não foi possível alterar a senha: ${erro.message}`
                mensagem.className = "mensagemForm mensagemErro"
                mensagem.setAttribute("role", "alert")
            }else{
                console.log(dados)
                mensagem.textContent = "A senha foi alterada com sucesso. Você será levado para o login."
                mensagem.className = "mensagemForm mensagemSucesso"
                mensagem.setAttribute("role", "status")
                window.setTimeout(() => { window.location.href = "index.html" }, 1800)
            }
    }else {
        mensagem.textContent = "As senhas não estão iguais. Confira os dois campos."
        mensagem.className = "mensagemForm mensagemErro"
        mensagem.setAttribute("role", "alert")
    }
})
