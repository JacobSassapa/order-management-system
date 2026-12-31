package com.psg.backend.service;

import com.psg.backend.model.Admin;
import com.psg.backend.repository.AdminRepository;
import org.springframework.stereotype.Service;
import jakarta.annotation.PostConstruct;

@Service
public class AuthService {

    private final AdminRepository adminRepository;

    @PostConstruct
    public void init() {
        criarAdminSeNaoExistir();
    }

    public AuthService(AdminRepository adminRepository) {
        this.adminRepository = adminRepository;
    }

    public Admin login(String email, String senha) {
        Admin admin = adminRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Credenciais inválidas"));

        if (!admin.getSenha().equals(senha)) {
            throw new RuntimeException("Credenciais inválidas");
        }
        return admin;
    }

    public void criarAdminSeNaoExistir() {
        if (adminRepository.findByEmail("admin@psg.com").isEmpty()) {
            Admin admin = new Admin();
            admin.setEmail("admin@psg.com");
            admin.setSenha("admin123");
            admin.setNome("Administrador");
            adminRepository.save(admin);
        }
    }
}