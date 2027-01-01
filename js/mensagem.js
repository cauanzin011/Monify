let temporizadorMensagem

export function mostrarMensagem(texto, tipo = "info", duracao = 5000) {
    const area = document.getElementById("mensagensDashboard")
    if (!area) return

    window.clearTimeout(temporizadorMensagem)
    const mensagem = document.createElement("div")
    const classeTipo = tipo.charAt(0).toLocaleUpperCase("pt-BR") + tipo.slice(1)
    mensagem.className = `mensagemDashboard mensagemDashboard${classeTipo}`
    mensagem.setAttribute("role", tipo === "erro" ? "alert" : "status")
    mensagem.textContent = texto
    area.replaceChildren(mensagem)

    temporizadorMensagem = window.setTimeout(() => {
        if (mensagem.isConnected) mensagem.remove()
    }, duracao)
}
