import { formatarMoeda } from "./formatacao.js"
import { mostrarMensagem } from "./mensagem.js"

const formulario = document.getElementById("formularioCalculadora")
const campoValorInicial = document.getElementById("calcInicial").value
const campoAporte = document.getElementById("calcAporte").value
const campoTaxa = document.getElementById("calcTaxa").value
const campoMes = document.getElementById("calcMeses").value
const resultadoTotal = document.getElementById("resultadoTotal")

const atual = new Date()
const ano = atual.getFullYear()
const mes = atual.getMonth() + 1
const dia = atual.getDate()

const apiCDI = "https://api.bcb.gov.br/dados/serie/bcdata.sgs.12/dados/ultimos/1?formato=json"

async function buscarCDI(){
    const api = await fetch(apiCDI)

    if(!api.ok){
        throw new Error(`Erro na API: ${api.status}`)
    }

    const dados = await api.json()
    const ultimoRegistro = dados[0]

    return {
    data: ultimoRegistro.data,
    taxa: Number(ultimoRegistro.valor.replace(",", "."))
  }
}

const campoDica = document.getElementById("campoDica")
const campoCdi = document.getElementById("calcCdi")

async function mostrarCDI() {
  try {
    const { data, taxa } = await buscarCDI();
    const cdiAnual = ((1 + taxa / 100) ** 252 - 1) * 100;
    campoCdi.value = cdiAnual.toFixed(2);
    campoDica.textContent = `${data} — CDI diário: ${taxa}% (cerca de ${cdiAnual.toFixed(2)}% ao ano)`;
  } catch (erro) {
    campoDica.textContent = "Não foi possível carregar o CDI. Digite o valor no campo acima.";
    console.error(erro);
  }
}

mostrarCDI()


const resultadoInvestido = document.getElementById("resultadoInvestido")
const resultadoJuros = document.getElementById("resultadoJuros")
let ultimoResultado = null

function mostrarResultado({ saldo, totalInvestido, juros }) {
  resultadoTotal.textContent = formatarMoeda(saldo)
  resultadoInvestido.textContent = formatarMoeda(totalInvestido)
  resultadoJuros.textContent = formatarMoeda(juros)
}

window.addEventListener("preferencias:moeda-alterada", () => {
  if (ultimoResultado) mostrarResultado(ultimoResultado)
})

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault()

  const inicial = Number(document.getElementById("calcInicial").value) || 0
  const aporte = Number(document.getElementById("calcAporte").value) || 0
  const meses = Number(document.getElementById("calcMeses").value)

  if (meses < 1) {
    mostrarMensagem("Informe um prazo de pelo menos 1 mês.", "erro")
    return
  }

  const tipo = document.querySelector(
    'input[name="tipoRendimento"]:checked'
  ).value

  let taxaMensal

  if (tipo === "fixo") {
    const taxaPercentual = Number(
      document.getElementById("calcTaxa").value
    ) || 0

    taxaMensal = taxaPercentual / 100
  } else {
    const percentualCdi = Number(
      document.getElementById("calcPercentualCdi").value
    ) || 100

    const cdiAnual = Number(campoCdi.value)

    if (!(cdiAnual > 0)) {
      mostrarMensagem("Digite o CDI atual (% ao ano) para calcular.", "erro")
      return
    }

    const cdiMensal = (1 + cdiAnual / 100) ** (1 / 12) - 1
    taxaMensal = cdiMensal * (percentualCdi / 100)
  }

  let saldo = inicial

  for (let mes = 0; mes < meses; mes++) {
    saldo = saldo * (1 + taxaMensal) + aporte
  }

  const totalInvestido = inicial + aporte * meses
  const juros = saldo - totalInvestido

  ultimoResultado = { saldo, totalInvestido, juros }
  mostrarResultado(ultimoResultado)
})
