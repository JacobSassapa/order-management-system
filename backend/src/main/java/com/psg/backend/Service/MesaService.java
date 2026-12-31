package com.psg.backend.service;

import com.psg.backend.model.EstadoMesa;
import com.psg.backend.model.Mesa;
import com.psg.backend.repository.MesaRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MesaService {

    private final MesaRepository mesaRepository;

    public MesaService(MesaRepository mesaRepository) {
        this.mesaRepository = mesaRepository;
    }

    public List<Mesa> listarTodas() {
        return mesaRepository.findAll();
    }

    public Mesa criar(Mesa mesa) {
        mesa.setId(null);
        if (mesa.getEstado() == null) {
            mesa.setEstado(EstadoMesa.LIVRE);
        }
        return mesaRepository.save(mesa);
    }

    public Mesa abrirMesa(Integer numero) {
        Mesa mesa = mesaRepository.findByNumero(numero)
                .orElseThrow(() -> new RuntimeException("Mesa não encontrada com o número: " + numero));

        if (mesa.getEstado() == EstadoMesa.OCUPADA) {
            throw new RuntimeException("A mesa " + numero + " já está ocupada!");
        }

        mesa.setEstado(EstadoMesa.OCUPADA);
        return mesaRepository.save(mesa);
    }

    public Mesa buscarPorNumero(Integer numero) {
        return mesaRepository.findByNumero(numero)
                .orElseThrow(() -> new RuntimeException("Mesa não encontrada com o número: " + numero));
    }




    public Mesa fecharMesa(Integer numero) {
    Mesa mesa = buscarPorNumero(numero);

    if (mesa.getEstado() != EstadoMesa.OCUPADA) {
        throw new RuntimeException("A mesa " + numero + " não está ocupada.");
    }

    mesa.setEstado(EstadoMesa.LIVRE);
    return mesaRepository.save(mesa);
}
}