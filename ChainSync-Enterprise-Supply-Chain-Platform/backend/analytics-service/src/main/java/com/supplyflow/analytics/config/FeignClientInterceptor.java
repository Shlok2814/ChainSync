package com.supplyflow.analytics.config;

import feign.RequestInterceptor;
import feign.RequestTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/**
 * Propagates user identity headers across Feign microservice invocations.
 */
@Component
public class FeignClientInterceptor implements RequestInterceptor {

    @Override
    public void apply(RequestTemplate template) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() != null) {
            String email = auth.getPrincipal().toString();
            String roles = auth.getAuthorities().stream()
                .map(granted -> granted.getAuthority().replace("ROLE_", ""))
                .findFirst()
                .orElse("VIEWER");

            template.header("X-User-Email", email);
            template.header("X-User-Roles", roles);
        }
    }
}
