package com.psg.backend.model;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum Categoria {
    ENTRADAS("Entradas"),
    GRELHADOS("Grelhados"),
    SOBREMESA("Sobremesa"),
    BEBIDA("Bebida");

    private final String valorFront;

    Categoria(String valorFront) {
        this.valorFront = valorFront;
    }

    @JsonValue
    public String getValorFront() {
        return valorFront;
    }

    @JsonCreator
    public static Categoria fromString(String valor) {
        if (valor == null) {
            throw new IllegalArgumentException("Categoria não pode ser nula");
        }
        String normalizado = valor.trim().toUpperCase();
        switch (normalizado) {
            case "ENTRADAS":
            case "ENTRADA":
                return ENTRADAS;
            case "GRELHADOS":
                return GRELHADOS;
            case "SOBREMESA":
            case "SOBREMESAS":
                return SOBREMESA;
            case "BEBIDA":
            case "BEBIDAS":
                return BEBIDA;
            default:
                throw new IllegalArgumentException("Categoria inválida: " + valor);
        }
    }
}