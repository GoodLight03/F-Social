package com.datn.fsocial.service.impl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Faculty;
import com.datn.fsocial.entity.Page;
import com.datn.fsocial.model.exception.BadRequestException;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.FacultyRepository;
import com.datn.fsocial.service.AcountService;
import com.datn.fsocial.service.FacultyService;
import com.datn.fsocial.service.PageService;

import jakarta.transaction.Transactional;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class FacultyServiceImpl implements FacultyService {

    @Autowired
    private AcountRepository acountRepository;

    @Autowired
    private FacultyRepository facultyRepository;

    @Autowired
    private AcountService acountService;

    @Autowired
    private PageService pageService;

    @Override
    public Faculty createFaculty(Faculty createFacultyRequest) {
        log.info("Name:" + createFacultyRequest.getName() + "OK");
        if (facultyRepository.findbyName(createFacultyRequest.getName()).isPresent()) {
            throw new BadRequestException("Khoa này đã tồn tại, vui lòng nhập tên khác");
        }

        String baseUsername = acountService.generateFacultyCode(createFacultyRequest.getName());
        if (baseUsername == null || baseUsername.isBlank()) {
            throw new BadRequestException("Tên khoa không hợp lệ, không thể tạo username");
        }

        String username = baseUsername;

        Account account = new Account();
        account.setUsername(username);
        account.setRole("ROLE_FACULTY");
        Account save = acountService.createuser(account);

        Page page = new Page();
        page.setType("PROFILE");
        page.setName(createFacultyRequest.getName());

        pageService.createPage(save.getId(), page);

        createFacultyRequest.setAcount(save);
        return facultyRepository.save(createFacultyRequest);
    }

    @Override
    public Faculty updateFaculty(Long id, Faculty createFacultyRequest) {
        Faculty faculty = facultyRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy khoa!"));
        if (createFacultyRequest.getDescription() != null) {
            faculty.setDescription(createFacultyRequest.getDescription());
        }
        return facultyRepository.save(createFacultyRequest);
    }

    @Override
    public List<Faculty> getAll() {
        return facultyRepository.findAll();
    }

    @Override
    public List<Faculty> search(String key) {
        if (key == "") {
            return facultyRepository.findAll();
        }
        return facultyRepository.searchByKeyword(key);
    }

    @Transactional
    @Override
    public void delete(Long id) {
        Faculty faculty = facultyRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy khoa!"));
        ;

        if ((faculty.getLecturers() != null && !faculty.getLecturers().isEmpty())
                || (faculty.getClassrooms() != null && !faculty.getClassrooms().isEmpty())) {
            throw new BadRequestException(
                    faculty.getName()
                            + "Không thể xóa Khoa vì vẫn còn dữ liệu liên quan!");
        }

        log.info("Ten Deale:" + faculty.getName());
        // faculty.setAcount(null);
        if (faculty.getAcount() != null) {
            acountRepository.delete(faculty.getAcount());
            faculty.setAcount(null);
        }
        facultyRepository.delete(faculty);
    }

    @Override
    public Faculty getFaculty(Long id) {
        return facultyRepository.findById(id).get();
    }

}
