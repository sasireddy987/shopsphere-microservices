
package com.shopsphere.cartservice.config;

import com.shopsphere.cartservice.security.JwtAuthenticationFilter;
import com.shopsphere.cartservice.security.JwtService;

import jakarta.servlet.http.HttpServletResponse;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    private final JwtService jwtService;

    public SecurityConfig(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http
    ) throws Exception {

        http
            .csrf(AbstractHttpConfigurer::disable)
            .httpBasic(AbstractHttpConfigurer::disable)
            .formLogin(AbstractHttpConfigurer::disable)

            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            .exceptionHandling(exception -> exception
                .authenticationEntryPoint((request, response, ex) ->
                    response.setStatus(
                        HttpServletResponse.SC_UNAUTHORIZED
                    )
                )
                .accessDeniedHandler((request, response, ex) ->
                    response.setStatus(
                        HttpServletResponse.SC_FORBIDDEN
                    )
                )
            )

            .authorizeHttpRequests(auth -> auth

                .requestMatchers("/actuator/health").permitAll()

                .requestMatchers(
                    HttpMethod.GET,
                    "/api/cart",
                    "/api/cart/**"
                ).hasRole("CUSTOMER")

                .requestMatchers(
                    HttpMethod.POST,
                    "/api/cart/**"
                ).hasRole("CUSTOMER")

                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/cart/**"
                ).hasRole("CUSTOMER")

                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/cart",
                    "/api/cart/**"
                ).hasRole("CUSTOMER")

                .anyRequest().denyAll()
            )

            .addFilterBefore(
                new JwtAuthenticationFilter(jwtService),
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
}

