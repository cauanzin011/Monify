const moedasPermitidas = ["BRL", "USD", "EUR"]

export function codigoMoedaAtual() {
    const codigo = localStorage.getItem("moeda") || "BRL"
    return moedasPermitidas.includes(codigo) ? codigo : "BRL"
}

export function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: codigoMoedaAtual()
    })
}
