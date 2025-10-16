// package com.datn.fsocial.security;

// import com.fasterxml.jackson.databind.ObjectMapper;
// import jakarta.servlet.http.HttpServletRequest;
// import jakarta.servlet.http.HttpServletResponse;
// import org.springframework.security.core.AuthenticationException;
// import org.springframework.security.web.AuthenticationEntryPoint;
// import org.springframework.stereotype.Component;

// import java.io.IOException;
// import java.util.HashMap;
// import java.util.Map;

// @Component
// public class CustomAuthEntryPoint implements AuthenticationEntryPoint {

//     @Override
//     public void commence(HttpServletRequest request,
//                          HttpServletResponse response,
//                          AuthenticationException authException) throws IOException {

//         response.setContentType("application/json;charset=UTF-8");
//         response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);

//         Map<String, Object> body = new HashMap<>();
//         String msg = authException.getMessage();

//         if (msg.contains("Invalid password")) {
//             body.put("error", "Mật khẩu sai, vui lòng nhập lại!");
//         } else if (msg.contains("No user registered")) {
//             body.put("error", "Tài khoản không tồn tại, vui lòng nhập lại!");
//         } else {
//             body.put("error", "Đăng nhập thất bại!");
//         }

//         new ObjectMapper().writeValue(response.getOutputStream(), body);
//     }
// }
