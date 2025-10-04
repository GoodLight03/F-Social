package com.datn.fsocial.service.impl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Faculty;
import com.datn.fsocial.entity.Page;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.FacultyRepository;
import com.datn.fsocial.service.AcountService;
import com.datn.fsocial.service.FacultyService;
import com.datn.fsocial.service.PageService;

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

        String baseUsername = acountService.generateFacultyCode(createFacultyRequest.getName());
        if (baseUsername == null || baseUsername.isBlank()) {
            throw new IllegalArgumentException("Tên khoa không hợp lệ, không thể tạo username");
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
                .orElseThrow(() -> new RuntimeException("Faculty not found with id: " + id));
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

    @Override
    public void delete(Long id) {
        Faculty faculty = facultyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Faculty not found with id: " + id));
        ;

        if ((faculty.getLecturers() != null && !faculty.getLecturers().isEmpty())
                || (faculty.getClassrooms() != null && !faculty.getClassrooms().isEmpty())) {
            throw new RuntimeException(
                    faculty.getName()
                            + "Không thể xóa Faculty vì vẫn còn dữ liệu liên quan (lecturers, classrooms hoặc account).");
        }

        log.info("Ten Deale:" + faculty.getName());
        faculty.setAcount(null);
        facultyRepository.delete(faculty);
    }

    @Override
    public Faculty getFaculty(Long id) {
        return facultyRepository.findById(id).get();
    }

}
