package com.datn.fsocial.service.impl;

import java.text.Normalizer;
import java.util.List;
import java.util.Optional;

import org.apache.commons.lang3.RandomStringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.model.exception.BadRequestException;
import com.datn.fsocial.model.request.LoginRequest;
import com.datn.fsocial.model.request.UpdateUserRequest;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.service.AcountService;
import com.datn.fsocial.service.PageService;
import com.datn.fsocial.utils.EmailUtil;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class AcountServiceImpl implements AcountService {

    @Autowired
    private AcountRepository acountRepository;

    @Autowired
    private PasswordEncoder encoder;

    @Autowired
    private EmailUtil emailUlti;

    @Autowired
    private PageService pageService;

    @Override
    public Optional<Account> getUserByUsername(String username) {
        Optional<Account> user = acountRepository.findByUsername(username);
        return user;
    }

    @Override
    public List<Account> getAll() {
        return acountRepository.findAll();
    }

    @Override
    public Account getUsserId(Long id) {
        return acountRepository.findById(id).get();
    }

    @Override
    public Account createuser(Account user) {
        Optional<Account> account = getUserByUsername(user.getUsername());
        if (account.isPresent()) {
            log.info("Tài khoản đã tồn tại: " + user.getUsername());
            return account.get();
            // throw new BadRequestException("Tài khoản đã tồn tại.");
        }
        user.setJoindate(new java.util.Date());
        user.setEnabled(true);
        user.setPassword(encoder.encode("123456"));
        Account acount = acountRepository.save(user);
        log.info(acount.toString() + "Ok");
        return acount;
    }

    @Override
    public Account createuserV(Account user) {
        Optional<Account> account = getUserByUsername(user.getUsername());
        if (account.isPresent()) {
            log.info("Tài khoản đã tồn tại: " + user.getUsername());
            throw new BadRequestException("Tài khoản đã tồn tại.");
        }
        user.setJoindate(new java.util.Date());
        user.setEnabled(true);
        user.setPassword(encoder.encode("123456"));
        Account acount = acountRepository.save(user);
        log.info(acount.toString() + "Ok");
        return acount;
    }

    @Override
    public List<Account> searchByKeyword(String key) {
        return acountRepository.searchByKeyword(key);
    }

    @Override
    public Optional<Account> updateAccount(Long id, UpdateUserRequest updatedAccount) {
        Account account = acountRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy tài khoản!"));

        if (updatedAccount.getPasswordnew() != null && !updatedAccount.getPasswordnew().isEmpty()) {
            if (!updatedAccount.getPasswordnew().equals(updatedAccount.getPasswordrepeat())) {
                throw new BadRequestException("Mật khẩu mới và cũ không trùng!");
            }
            if (!encoder.matches(updatedAccount.getPassword(), account.getPassword())) {
                throw new BadRequestException("Mật khẩu không đúng!");
            }
            account.setPassword(encoder.encode(updatedAccount.getPasswordnew()));
        }

        account.setEnabled(updatedAccount.isEnabled());

        if (updatedAccount.getRole() != null) {
            account.setRole(updatedAccount.getRole());
        }
        if (updatedAccount.getBankNumber() != null) {
            account.setBankNumber(updatedAccount.getBankNumber());
        }
        if (updatedAccount.getBankName() != null) {
            account.setBankName(updatedAccount.getBankName());
        }
        if (updatedAccount.getAddress() != null) {
            account.setAddress(updatedAccount.getAddress());
        }

        return Optional.of(acountRepository.save(account));
    }

    @Override
    public Optional<Account> resetpass(String username) {
        Optional<Account> user = acountRepository.findByUsername(username);

        if (user.isPresent()) {
            String email = null;
            if (user.get().getLecturer() != null) {
                email = user.get().getLecturer().getEmail();
            } else if (user.get().getStudent() != null) {
                email = user.get().getStudent().getEmail();
            }

            if (email == null || email.isBlank()) {
                throw new BadRequestException("Không tìm thấy email cho tài khoản này này");
            }

            String random = RandomStringUtils.randomAlphanumeric(12);
            Account account = user.get();
            account.setPassword(encoder.encode(random));
            acountRepository.save(account);

            emailUlti.sendEmail(email,
                    "[F-SOCIAL]Cấp lại mật khẩu cho tài khoản:" + username,
                    "Mật khẩu mới là:" + random + ". Vui lòng đổi lại sau khi nhận");
            return user;
        } else {
            throw new BadRequestException("Tài khoản không tồn tại, vui lòng nhập lại!");
        }

    }

    @Override
    public String generateFacultyCode(String facultyName) {
        if (facultyName == null || facultyName.isBlank()) {
            return "";
        }

        String noAccent = Normalizer.normalize(facultyName, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");

        return noAccent.replaceAll("[\\p{Punct}\\s]+", "")
                .toLowerCase();
    }

    @Override
    public void updatejoin(String username, Boolean log) {
        Optional<Account> user = acountRepository.findByUsername(username);
        if (user.isPresent()) {
            if (Boolean.FALSE.equals(log)) {
                user.get().setJoindate(null);
            } else {
                user.get().setJoindate(new java.util.Date());
            }
            acountRepository.save(user.get());
        }
    }

    @Override
    public void checkLogin(LoginRequest loginRequest) {
         Account user = acountRepository.findByUsername(loginRequest.getUsername())
                .orElseThrow(() -> new BadRequestException("Tài khoản không tồn tại, vui lòng nhập lại!"));

        // Kiểm tra mật khẩu
        if (!encoder.matches(loginRequest.getPassword(), user.getPassword())) {
            throw new BadRequestException("Mật khẩu sai, vui lòng nhập lại!");
        }

        // Kiểm tra trạng thái tài khoản
        if (!user.isEnabled()) {
            throw new BadRequestException("Tài khoản đã bị khóa, không thể đăng nhập!");
        }
    }

}
