package com.smartlogix.bff.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;

import javax.crypto.spec.SecretKeySpec;

@Configuration
public class JwtDecoderConfig {

    private static final String LOCAL_SECRET = "12345678901234567890123456789012";

    // JWKS del tenant "Tenant 01" (tenant01001.onmicrosoft.com)
    private static final String AZURE_JWKS_URI =
        "https://login.microsoftonline.com/96932ae4-7193-4623-b5cc-abcd702f59d7/discovery/keys";

    @Bean
    public JwtDecoder jwtDecoder() {
        NimbusJwtDecoder azureDecoder = NimbusJwtDecoder
            .withJwkSetUri(AZURE_JWKS_URI)
            .build();

        SecretKeySpec secretKey = new SecretKeySpec(
            LOCAL_SECRET.getBytes(), "HMACSHA256");
        NimbusJwtDecoder localDecoder = NimbusJwtDecoder
            .withSecretKey(secretKey)
            .build();

        return token -> {
            try {
                return azureDecoder.decode(token);
            } catch (JwtException e) {
                try {
                    return localDecoder.decode(token);
                } catch (JwtException ex) {
                    throw new JwtException("Token inválido: no es ni Azure AD ni token local. " + ex.getMessage());
                }
            }
        };
    }
}