package com.psg.backend.Service;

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
        // Se não passar estado, começa como LIVRE
        if (mesa.getEstado() == null) {
            mesa.setEstado(EstadoMesa.LIVRE);
        }
        return mesaRepository.save(mesa);
    }

    // Regra de Negócio: Abrir a mesa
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
}