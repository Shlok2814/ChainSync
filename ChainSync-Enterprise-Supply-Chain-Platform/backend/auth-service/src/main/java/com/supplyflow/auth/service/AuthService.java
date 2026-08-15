package com.supplyflow.auth.service;

import com.supplyflow.auth.dto.*;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    AuthResponse refresh(RefreshTokenRequest request);
    void requestPasswordReset(String email);
    void resetPassword(ResetPasswordRequest request);
}
