package com.psg.backend.model;

import java.math.BigDecimal;

public class Produto {
    // #region Atributos
    private Long id;
    private String nome;
    private String descricao;
    private BigDecimal preco;
    private String imagemUrl;
    private boolean disponivel;
    private boolean destaque;
    private Categoria categoria;
    // #endregion

    public Produto() {}

    public Produto(Long id, String nome, String descricao, BigDecimal preco,
                   String imagemUrl, boolean disponivel, boolean destaque,
                   Categoria categoria) {
        this.id = id;
        this.nome = nome;
        this.descricao = descricao;
        this.preco = preco;
        this.imagemUrl = imagemUrl;
        this.disponivel = disponivel;
        this.destaque = destaque;
        this.categoria = categoria;
    }

    // #region Getters e Setters
    public Long getId() {
        return id;
    }
    public void setId(Long id) {
        this.id = id;
    }
    public String getNome() {
        return nome;
    }
    public void setNome(String nome) {
        this.nome = nome;
    }
    public String getDescricao() {
        return descricao;
    }
    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }
    public BigDecimal getPreco() {
        return preco;
    }
    public void setPreco(BigDecimal preco) {
        this.preco = preco;
    }
    public String getImagemUrl() {
        return imagemUrl;
    }
    public void setImagemUrl(String imagemUrl) {
        this.imagemUrl = imagemUrl;
    }
    public boolean isDisponivel() {
        return disponivel;
    }
    public void setDisponivel(boolean disponivel) {
        this.disponivel = disponivel;
    }
    public boolean isDestaque() {
        return destaque;
    }
    public void setDestaque(boolean destaque) {
        this.destaque = destaque;
    }
    public Categoria getCategoria() {
        return categoria;
    }
    public void setCategoria(Categoria categoria) {
        this.categoria = categoria;
    }
    // #endregion

}
