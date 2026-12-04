import { supabase } from "./supabase.js"

const formulario = document.querySelector(".recuperar")

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault()

    const email = document.querySelector("#email").value

    const resultado = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: "http://127.0.0.1:5500/redefinirSenha.html"
})

    const erro = resultado.error
    const dados = resultado.data
    

    if(erro){
        console.log("Erro:", erro)
        window.alert(erro.message)
    }else{
        console.log(dados)
        window.alert("Se o email estiver cadastrado, você receberá instruções para recuperar sua senha.")
    }
})

const botao = document.querySelector("#botao")

botao.addEventListener("keydown", (evento) => {
    if(evento.key === "Enter"){
        formulario()
    }
})
