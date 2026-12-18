ytpackage com.psg.backend.repository;

import com.psg.backend.model.Mesa;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class MesaRepository {

    private final List<Mesa> mesas = new ArrayList<>();
    private Long proximoId = 1L;

    public List<Mesa> findAll() {
        return new ArrayList<>(mesas);
    }

    public Optional<Mesa> findById(Long id) {
        return mesas.stream()
                .filter(m -> m.getId().equals(id))
                .findFirst();
    }

    // Método novo: buscar pelo número que o cliente digita
    public Optional<Mesa> findByNumero(Integer numero) {
        return mesas.stream()
                .filter(m -> m.getNumero().equals(numero))
                .findFirst();
    }

    public Mesa save(Mesa mesa) {
        if (mesa.getId() == null) {
            mesa.setId(proximoId++);
            mesas.add(mesa);
            return mesa;
        }
        
        for (int i = 0; i < mesas.size(); i++) {
            if (mesas.get(i).getId().equals(mesa.getId())) {
                mesas.set(i, mesa);
                return mesa;
            }
        }
        throw new RuntimeException("Mesa não encontrada para atualizar");
    }
}