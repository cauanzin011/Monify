import { supabase } from "./supabase.js"

const formulario = document.querySelector(".cartaoAcesso")
const mensagem = document.getElementById("mensagem")

formulario.addEventListener("submit", async (evento) =>{
    evento.preventDefault()

    const nome = document.querySelector("#nome").value
    const email = document.querySelector("#email").value
    const senha = document.querySelector("#senha").value

    const resultado = await supabase.auth.signUp({
        email: email,
        password: senha,
        options: {
            data: {
                nome: nome
            }
        }
    })

    const dados = resultado.data
    const erro = resultado.error

    if(erro){
        console.log("Erro:", erro)
        mensagem.textContent = `Não foi possível criar sua conta: ${erro.message}`
        mensagem.className = "mensagemForm mensagemErro"
        mensagem.setAttribute("role", "alert")
    }else{
        console.log(dados)
        mensagem.textContent = "Conta criada! Confira seu e-mail: pode ser que você precise confirmar antes de entrar."
        mensagem.className = "mensagemForm mensagemSucesso"
        mensagem.setAttribute("role", "status")
        formulario.reset()
    }

})
