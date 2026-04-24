package car_rental.security;

import java.beans.BeanProperty;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.cors.CorsConfigurationSource;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

        @Autowired
        private JwtFilter jwtFilter;

        @Bean
        public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
                // disable crsf protection for browser sessions
                http.csrf(csrf -> csrf.disable())
                                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                                .authorizeHttpRequests(auth -> auth
                                                .requestMatchers(
                                                                "/api/auth/admin/login",
                                                                "/api/auth/admin/forgot-password",
                                                                "/api/auth/admin/reset-password",
                                                                "/api/auth/customer/register",
                                                                "/api/auth/customer/login",
                                                                "/api/auth/customer/forgot-password",
                                                                "/api/auth/customer/reset-password",
                                                                "/api/auth/customer/verify-email",
                                                                "/api/admins/verify-and-create",
                                                                "/uploads/car-variants/**",
                                                                "/api/variants/browse",
                                                                 "/uploads/payments/**",
                                                                  "/uploads/profiles/**",   
                                                                "/uploads/licenses/**" ,
                                                                 "/api/categories/**",
                                                                "/api/brands/**",
                                                                "/api/models/**",
                                                                "/api/variants/**",
                                                                "api/cars/**"

                                                ).permitAll()

                                                .requestMatchers(
                                                                "/api/admins/send-otp",
                                                                "/api/admins/verify-and-create",
                                                                "/api/admins/{id}/deactivate",
                                                                "/api/admins/{id}/activate", "/api/admins")
                                                .hasRole("SUPER_ADMIN")

                                                .requestMatchers(
                                                                "/api/admins/profile",
                                                                 

                                                                "/api/admins/{id}")
                                                .hasAnyRole("ADMIN", "SUPER_ADMIN")
                                                .requestMatchers(
                                                                "/api/cars/**",
                                                                "/api/drivers/**",
                                                               
                                                                "/api/bookings/admin/**",
                                                                "/api/payments/admin/**",
                                                                "/api/returns/admin/**",
                                                                "/api/customers/admin/**",
                                                                "/api/dashboard/**",
                                                                "/api/files/payments/**",
                                                                "/api/admin/profile"
                                                               

                                                ).hasAnyRole("ADMIN", "SUPER_ADMIN")

                                                .requestMatchers(
                                                                "/api/bookings/customer/**",
                                                                "/api/payments/customer/**",
                                                                "/api/returns/customer/**")
                                                .hasRole("CUSTOMER")

                                                .requestMatchers("/api/files/licenses/**", "/api/files/profiles/**")
                                                .hasAnyRole("ADMIN", "SUPER_ADMIN", "CUSTOMER")
                                                .anyRequest().authenticated())

                                // disable session
                                .sessionManagement(session -> session
                                                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
                return http.build();

        }

        @Bean
        public CorsConfigurationSource corsConfigurationSource() {

                CorsConfiguration config = new CorsConfiguration();
                config.setAllowedOrigins(List.of("http://localhost:5173"));
                config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH"));
                config.setAllowedHeaders(List.of("*"));
                config.setAllowCredentials(true);
                UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
                // apply cors config to all routes
                source.registerCorsConfiguration("/**", config);
                return source;

        }

        // need in authservice for login
        @Bean
        public AuthenticationManager authenticationManager(AuthenticationConfiguration configs) throws Exception {
                return configs.getAuthenticationManager();
        }

}
