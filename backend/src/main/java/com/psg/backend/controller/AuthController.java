package com.psg.backend.controller;

import com.psg.backend.model.Admin;
import com.psg.backend.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        try {
            Admin admin = authService.login(body.get("email"), body.get("senha"));
            Map<String, Object> resposta = new HashMap<>();
            resposta.put("id", admin.getId());
            resposta.put("nome", admin.getNome());
            resposta.put("email", admin.getEmail());
            return ResponseEntity.ok(resposta);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("erro", e.getMessage()));
        }
    }
}