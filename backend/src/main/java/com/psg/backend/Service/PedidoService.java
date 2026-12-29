package com.psg.backend.service;

import com.psg.backend.model.*;
import com.psg.backend.repository.PedidoRepository;
import org.springframework.stereotype.Service;
import com.psg.backend.estrutura.HistoricoPilha;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class PedidoService {

    private final HistoricoPilha<Pedido> historicoPilha = new HistoricoPilha<>();
    private final PedidoRepository pedidoRepository;
    private final MesaService mesaService;
    private final ProdutoService produtoService;

    // Injetando as dependências
    public PedidoService(PedidoRepository pedidoRepository, MesaService mesaService, ProdutoService produtoService) {
        this.pedidoRepository = pedidoRepository;
        this.mesaService = mesaService;
        this.produtoService = produtoService;
    }

    public Pedido criarPedido(PedidoRequest request) {
        // 1. Busca a mesa
        Mesa mesa = mesaService.buscarPorNumero(request.getNumeroMesa()); // Precisamos criar esse método no MesaService!

        // 2. Valida se a mesa está ocupada
        if (mesa.getEstado() != EstadoMesa.OCUPADA) {
            throw new RuntimeException("Não é possível fazer pedido. A mesa " + mesa.getNumero() + " não está aberta/ocupada.");
        }

        Pedido pedido = new Pedido();
        pedido.setMesa(mesa);
        pedido.setDataHora(LocalDateTime.now());
        pedido.setEstado(EstadoPedido.ABERTO);
        pedido.setItens(new ArrayList<>());
        pedido.setTotal(BigDecimal.ZERO);

        BigDecimal totalPedido = BigDecimal.ZERO;

        // 3. Processa cada item enviado
        for (PedidoRequest.ItemRequest itemReq : request.getItens()) {
            // Busca o produto no banco
            Produto produto = produtoService.buscarPorId(itemReq.getProdutoId());

            // Cria o ItemPedido
            ItemPedido item = new ItemPedido();
            item.setPedido(pedido);
            item.setProduto(produto);
            item.setQuantidade(itemReq.getQuantidade());
            item.setPrecoUnitario(produto.getPreco());
            
            // Calcula o subtotal (preco * quantidade)
            BigDecimal subtotal = produto.getPreco().multiply(BigDecimal.valueOf(itemReq.getQuantidade()));
            item.setSubtotal(subtotal);

            // Soma no total do pedido
            totalPedido = totalPedido.add(subtotal);

            pedido.getItens().add(item);
        }

        pedido.setTotal(totalPedido);

        // 4. Salva o pedido
        return pedidoRepository.save(pedido);
    }

    public List<Pedido> listarTodos() {
        return pedidoRepository.findAll();
    }


    //Novo


    // Buscar por ID
    public Pedido buscarPorId(Long id) {
        return pedidoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pedido não encontrado com id: " + id));
    }

    // Atualizar estado (usado pelo PATCH/PUT)
    public Pedido atualizarEstado(Long id, EstadoPedido novoEstado) {
        Pedido pedido = buscarPorId(id);

        EstadoPedido anterior = pedido.getEstado();
        boolean jaFinalizado = anterior == EstadoPedido.ENTREGUE
                || anterior == EstadoPedido.CANCELADO;

        pedido.setEstado(novoEstado);
        Pedido salvo = pedidoRepository.save(pedido);

        boolean agoraFinalizado = novoEstado == EstadoPedido.ENTREGUE
                || novoEstado == EstadoPedido.CANCELADO;

        if (!jaFinalizado && agoraFinalizado) {
            historicoPilha.push(salvo);
        }

        return salvo;
    }

    // Histórico (topo → base)
    public List<Pedido> listarHistorico() {
        return historicoPilha.listarTopoParaBase();
    }
}