import { supabase } from "./supabase.js"

const formulario = document.querySelector(".cadastro")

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
        window.alert(erro.message)
    }else{
        console.log(dados)
        window.location.href = "principal.html"
    }

})

const botao = document.querySelector("#botaoCadastro")

botao.addEventListener("keydown", (event) => {
    if(event.key === "enter"){
        formulario()
    }
})