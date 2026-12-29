package com.psg.backend.controller;

import com.psg.backend.model.Mesa;
import com.psg.backend.service.MesaService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/mesas")
public class MesaController {

    private final MesaService mesaService;

    public MesaController(MesaService mesaService) {
        this.mesaService = mesaService;
    }

    @GetMapping
    public ResponseEntity<List<Mesa>> listar() {
        return ResponseEntity.ok(mesaService.listarTodas());
    }

    @PostMapping
    public ResponseEntity<Mesa> criar(@RequestBody Mesa mesa) {
        return ResponseEntity.status(HttpStatus.CREATED).body(mesaService.criar(mesa));
    }

    // Rota que o cliente vai chamar quando digitar o número no app
    @PostMapping("/{numero}/abrir")
    public ResponseEntity<Mesa> abrirMesa(@PathVariable Integer numero) {
        Mesa mesa = mesaService.abrirMesa(numero);
        return ResponseEntity.ok(mesa);
    }


    @PostMapping("/{numero}/fechar")
    public ResponseEntity<Mesa> fecharMesa(@PathVariable Integer numero) {
        return ResponseEntity.ok(mesaService.fecharMesa(numero));
    }
}