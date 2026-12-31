package com.psg.backend.estrutura;

import java.util.ArrayList;
import java.util.List;

/**
 * Pilha genérica implementada manualmente (TDA - Tipo de Dado Abstrato).
 * LIFO: o último elemento empilhado é o primeiro a sair.
 *
 * Usada para guardar o histórico de pedidos finalizados
 * (ENTREGUE ou CANCELADO), do mais recente para o mais antigo.
 */
public class HistoricoPilha<T> {

    private final List<T> elementos = new ArrayList<>();

    /**
     * Empilha um elemento no topo da pilha.
     */
    public void push(T elemento) {
        if (elemento == null) {
            throw new IllegalArgumentException("Não é permitido empilhar elemento nulo.");
        }
        elementos.add(elemento);
    }

    /**
     * Remove e retorna o elemento do topo da pilha.
     */
    public T pop() {
        if (isEmpty()) {
            throw new IllegalStateException("A pilha está vazia.");
        }
        return elementos.remove(elementos.size() - 1);
    }

    /**
     * Retorna o elemento do topo sem removê-lo.
     */
    public T peek() {
        if (isEmpty()) {
            throw new IllegalStateException("A pilha está vazia.");
        }
        return elementos.get(elementos.size() - 1);
    }

    /**
     * Verifica se a pilha está vazia.
     */
    public boolean isEmpty() {
        return elementos.isEmpty();
    }

    /**
     * Retorna a quantidade de elementos na pilha.
     */
    public int tamanho() {
        return elementos.size();
    }

    /**
     * Retorna os elementos do topo para a base (mais recente primeiro).
     * É uma cópia — alterações na lista retornada não afetam a pilha.
     */
    public List<T> listarTopoParaBase() {
        List<T> copia = new ArrayList<>(elementos.size());
        for (int i = elementos.size() - 1; i >= 0; i--) {
            copia.add(elementos.get(i));
        }
        return copia;
    }

    /**
     * Verifica se um elemento já está na pilha.
     * Útil para evitar empilhar o mesmo pedido duas vezes.
     */
    public boolean contem(T elemento) {
        return elementos.contains(elemento);
    }
}