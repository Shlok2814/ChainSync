package com.supplyflow.user.service;

import com.supplyflow.common.dto.UserDto;
import com.supplyflow.user.entity.LoginHistory;

import java.util.List;

public interface UserService {
    UserDto getProfile(String email);
    UserDto updateProfile(String email, UserDto updateDto);
    void logLogin(String email, String ip, String userAgent, boolean success);
    List<LoginHistory> getLoginHistory(String email);
    void toggleUserStatus(Long userId, boolean active);
}
