import { supabase } from "./supabase.js"

const formulario = document.querySelector(".cartaoAcesso")
const mensagem = document.getElementById("mensagem")

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault()

    const email = document.querySelector("#email").value
    const senha = document.querySelector("#senha").value

    const resultado = await supabase.auth.signInWithPassword({
        email: email,
        password: senha
    })

    const dados = resultado.data
    const erro = resultado.error

    if(erro){
        console.log("Erro:", erro.message)
        mensagem.textContent = "O e-mail ou a senha estão incorretos. Confira os dados e tente novamente."
        mensagem.className = "mensagemForm mensagemErro"
        mensagem.setAttribute("role", "alert")
    }else{
        console.log(dados)
        window.location.href = "acessoConcluido.html"
    }
})
