import { supabase } from "./supabase.js"

const formulario = document.querySelector(".redefinir")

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
                window.alert(erro.message)
            }else{
                console.log(dados)
                window.alert("A senha foi alterada com sucesso!")
                window.location.href = "index.html"
            }
    }else {
        window.alert("As senhas nao estão iguais")
    }
})
