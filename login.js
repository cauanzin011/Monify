import { supabase } from "./supabase.js"

const formulario = document.querySelector(".login")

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
        window.alert("O email ou a senha estão incorretos")
    }else{
        console.log(dados)
        window.location.href = "principal.html"
    }
    console.log(dados.user.email)

    
})

const botao = document.querySelector("#botaoLogin")

botao.addEventListener("keydown", (event) => {
    if(event.key === "enter"){
        formulario()
    }
})