package com.psg.backend.model;

public enum EstadoPedido {
    ABERTO,       // O cliente acabou de fazer o pedido
    EM_PREPARO,   // A cozinha está fazendo
    PRONTO,       // Saiu da cozinha, indo para a mesa
    ENTREGUE,     // Chegou na mesa
    CANCELADO     // Deu ruim
}
