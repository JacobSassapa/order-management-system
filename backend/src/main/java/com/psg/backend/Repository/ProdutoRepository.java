package com.psg.backend.Repository;

import com.psg.backend.model.Produto;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class ProdutoRepository {

    private final List<Produto> produtos = new ArrayList<>();
    private Long proximoId = 1L;

    public List<Produto> findAll() {
        return new ArrayList<>(produtos);
    }

    public Optional<Produto> findById(Long id) {
        return produtos.stream()
                .filter(p -> p.getId().equals(id))
                .findFirst();
    }

    public Produto save(Produto produto) {
        if (produto.getId() == null) {
            produto.setId(proximoId++);
            produtos.add(produto);
            return produto;
        }
        // atualização
        for (int i = 0; i < produtos.size(); i++) {
            if (produtos.get(i).getId().equals(produto.getId())) {
                produtos.set(i, produto);
                return produto;
            }
        }
        throw new RuntimeException("Produto não encontrado para atualizar");
    }

    public boolean deleteById(Long id) {
        return produtos.removeIf(p -> p.getId().equals(id));
    }

    public boolean existsById(Long id) {
        return produtos.stream().anyMatch(p -> p.getId().equals(id));
    }
}