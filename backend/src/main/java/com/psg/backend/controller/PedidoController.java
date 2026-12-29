package com.psg.backend.controller;

import com.psg.backend.model.Pedido;
import com.psg.backend.model.PedidoRequest;
import com.psg.backend.service.PedidoService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.psg.backend.model.EstadoPedido;
import java.util.List;
import java.util.Map;

import java.util.List;

@RestController
@RequestMapping("/api/pedidos")
public class PedidoController {

    private final PedidoService pedidoService;

    public PedidoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    @PostMapping
    public ResponseEntity<Pedido> criar(@RequestBody PedidoRequest request) {
        Pedido pedido = pedidoService.criarPedido(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(pedido);
    }

    @GetMapping
    public ResponseEntity<List<Pedido>> listar() {
        return ResponseEntity.ok(pedidoService.listarTodos());
    }




        @GetMapping("/{id}")
    public ResponseEntity<Pedido> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(pedidoService.buscarPorId(id));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Pedido> atualizarStatusPatch(@PathVariable Long id,
                                                    @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(pedidoService.atualizarEstado(id, parseEstado(body)));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Pedido> atualizarStatusPut(@PathVariable Long id,
                                                    @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(pedidoService.atualizarEstado(id, parseEstado(body)));
    }

    private EstadoPedido parseEstado(Map<String, String> body) {
        String valor = body.get("estado");
        if (valor == null) {
            throw new RuntimeException("Campo 'estado' é obrigatório");
        }
        try {
            return EstadoPedido.valueOf(valor.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Estado inválido: " + valor);
        }
    }

    @GetMapping("/historico")
    public ResponseEntity<List<Pedido>> historico() {
        return ResponseEntity.ok(pedidoService.listarHistorico());
    }
}