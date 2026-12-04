package com.algocraft.arena.modules.user;

import com.algocraft.arena.bootstrap.AppProperties;
import com.algocraft.arena.common.error.ConflictException;
import com.algocraft.arena.common.error.NotFoundException;
import com.algocraft.arena.common.error.UnauthorizedException;
import com.algocraft.arena.modules.user.UserTypes.AuthResponse;
import com.algocraft.arena.modules.user.UserTypes.LoginRequest;
import com.algocraft.arena.modules.user.UserTypes.RegisterRequest;
import com.algocraft.arena.modules.user.UserTypes.UserProfile;
import com.algocraft.arena.security.JwtService;
import com.algocraft.arena.security.Roles;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AppProperties properties;

    public AuthService(
            UserRepository users,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AppProperties properties) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.properties = properties;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().strip().toLowerCase();
        String username = req.username().strip();
        if (users.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Email already registered");
        }
        if (users.existsByUsernameIgnoreCase(username)) {
            throw new ConflictException("Username already taken");
        }

        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(properties.adminEmails().contains(email) ? Roles.ADMIN : Roles.USER);
        User saved = users.save(user);

        JwtService.IssuedToken token = jwtService.issue(saved.getId(), saved.getRole());
        return new AuthResponse(token.value(), token.expiresAt(), UserProfile.from(saved));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        String identifier = req.emailOrUsername().strip();
        User user = users.findByEmailIgnoreCase(identifier)
                .or(() -> users.findByUsernameIgnoreCase(identifier))
                .orElseThrow(() -> new UnauthorizedException("Invalid credentials"));

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid credentials");
        }
        JwtService.IssuedToken token = jwtService.issue(user.getId(), user.getRole());
        return new AuthResponse(token.value(), token.expiresAt(), UserProfile.from(user));
    }

    @Transactional(readOnly = true)
    public UserProfile getProfile(long userId) {
        User user = users.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found"));
        return UserProfile.from(user);
    }
}
