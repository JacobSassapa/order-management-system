package com.psg.backend.model;

import java.math.BigDecimal;

public class ItemPedido {
    private Long id;
    private Integer quantidade;
    private BigDecimal precoUnitario; // Salvar o preço na hora da compra (caso o produto mude de preço depois)
    private BigDecimal subtotal;
    
    // Um item aponta para um pedido e para um produto
    private Pedido pedido;
    private Produto produto;

    public ItemPedido() {}

    // Getters e Setters...
    public Long getId() {
        return id;
    }
    public void setId(Long id) {
        this.id = id;
    }
    public Integer getQuantidade() {
        return quantidade;
    }
    public void setQuantidade(Integer quantidade) {
        this.quantidade = quantidade;
    }
    public BigDecimal getPrecoUnitario() {
        return precoUnitario;
    }
    public void setPrecoUnitario(BigDecimal precoUnitario) {
        this.precoUnitario = precoUnitario;
    }
    public BigDecimal getSubtotal() {
        return subtotal;
    }
    public void setSubtotal(BigDecimal subtotal) {
        this.subtotal = subtotal;
    }
    public Pedido getPedido() {
        return pedido;
    }
    public void setPedido(Pedido pedido) {
        this.pedido = pedido;
    }
    public Produto getProduto() {
        return produto;
    }
    public void setProduto(Produto produto) {
        this.produto = produto;
    }  
}