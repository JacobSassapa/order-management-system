
// 1. IDENTIFICAR OS ELEMENTOS DO HTML

const progressBar = document.querySelector(".progress-bar");

const etapas = document.querySelectorAll(".timeline li");

const titulo = document.getElementById("status-title");

const descricao = document.getElementById("status-description");


// 2. DEFINIR OS ESTADOS DO PEDIDO

const estados = [
    {
        titulo: "Pedido Recebido",
        descricao: "Recebemos o seu pedido com sucesso!"
    },

    {
        titulo: "Pedido em Preparação",
        descricao: "Estamos preparando o seu pedido com todo o cuidado!"
    },

    {
        titulo: "Pedido em Entrega",
        descricao: "O seu pedido está a caminho!"
    },

    {
        titulo: "Pedido Entregue",
        descricao: "O seu pedido foi entregue. Bom apetite!"
    }
];


// 3. CONTROLAR O ESTADO ATUAL

function atualizarPedido(estadoAtual) {

    // Verificar se o estado é válido
    if (estadoAtual < 0 || estadoAtual > 3) {
        return;
    }

    // Calcular o progresso
    const progresso = (estadoAtual + 1) / 4;

    // Calcular o preenchimento do círculo
    const circunferencia = 2 * Math.PI * 95;

    const deslocamento =
        circunferencia * (1 - progresso);

    // Atualizar o círculo
    progressBar.style.strokeDashoffset = deslocamento;

    // Atualizar o título
    titulo.textContent = estados[estadoAtual].titulo;

    // Atualizar a descrição
    descricao.textContent = estados[estadoAtual].descricao;


    // 4. ATUALIZAR AS ETAPAS

    etapas.forEach((etapa, indice) => {

        etapa.classList.remove(
            "active",
            "completed",
            "pending"
        );

        if (indice < estadoAtual) {

            etapa.classList.add("completed");

        } else if (indice === estadoAtual) {

            etapa.classList.add("active");

        } else {

            etapa.classList.add("pending");

        }

    });
}

// 5. INICIAR O PEDIDO
atualizarPedido(3); // Estado inicial: Pedido em Entrega
