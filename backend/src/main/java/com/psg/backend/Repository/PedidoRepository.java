package com.psg.backend.repository;

import com.psg.backend.model.Pedido;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class PedidoRepository {
    private final List<Pedido> pedidos = new ArrayList<>();
    private Long proximoId = 1L;

    public List<Pedido> findAll() {
        return new ArrayList<>(pedidos);
    }

    public Optional<Pedido> findById(Long id) {
        return pedidos.stream().filter(p -> p.getId().equals(id)).findFirst();
    }

    public Pedido save(Pedido pedido) {
        if (pedido.getId() == null) {
            pedido.setId(proximoId++);
            pedidos.add(pedido);
            return pedido;
        }
        for (int i = 0; i < pedidos.size(); i++) {
            if (pedidos.get(i).getId().equals(pedido.getId())) {
                pedidos.set(i, pedido);
                return pedido;
            }
        }
        throw new RuntimeException("Pedido não encontrado");
    }
}