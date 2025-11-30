package com.datn.fsocial.service.impl;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Faculty;
import com.datn.fsocial.entity.Lecturer;
import com.datn.fsocial.entity.Page;
import com.datn.fsocial.model.exception.BadRequestException;
import com.datn.fsocial.model.request.UpdateLecturerRequest;
import com.datn.fsocial.model.response.LecturerDTO;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.FacultyRepository;
import com.datn.fsocial.repository.LecturerRepository;
import com.datn.fsocial.service.AcountService;
import com.datn.fsocial.service.LecturerService;
import com.datn.fsocial.service.PageService;

import lombok.extern.slf4j.Slf4j;

import java.text.ParseException;

@Service
@Slf4j
public class LecturerServiceImpl implements LecturerService {

    @Autowired
    private AcountRepository acountRepository;

    @Autowired
    private LecturerRepository lecturerRepository;

    @Autowired
    private AcountService acountService;

    @Autowired
    private FacultyRepository facultyRepository;

    @Autowired
    private PageService pageService;

    @Override
    public Lecturer createLecturer(Long idFac, Lecturer createLecturerRequest) {
        log.info("Name:" + createLecturerRequest.getName() + "OK");

        String baseUsername = acountService.generateFacultyCode(createLecturerRequest.getName());
        if (baseUsername == null || baseUsername.isBlank()) {
            throw new BadRequestException("Tên giảng viên không hợp lệ, không thể tạo username");
        }

        String username = baseUsername;
        int counter = 1;
        while (acountRepository.existsByUsername(username)) {
            username = baseUsername + counter;
            counter++;
        }

        Account account = new Account();
        account.setUsername(username);
        account.setRole("ROLE_LECTURER");

        Account save = acountService.createuser(account);

        Page page = new Page();
        page.setType("PROFILE");
        page.setName(createLecturerRequest.getName());

        pageService.createPage(save.getId(), page);

        createLecturerRequest.setAcount(save);

        Faculty faculty = facultyRepository.findById(idFac)
                .orElseThrow(() -> new BadRequestException("Khoa không tồn tại!"));
        createLecturerRequest.setFaculty(faculty);

        return lecturerRepository.save(createLecturerRequest);
    }

    @Override
    public Lecturer updateLecturer(Long id, UpdateLecturerRequest request) {
        Lecturer lecturer = lecturerRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy giảng viên để cập nhật! "));
        if (request.getName() != null) {
            log.info("Name: " + request.getName());
            String baseUsername = acountService.generateFacultyCode(request.getName());
            if (baseUsername == null || baseUsername.isBlank()) {
                throw new BadRequestException("Tên giảng viên không hợp lệ, không thể tạo username");
            }

            String username = baseUsername;
            int counter = 1;
            while (acountRepository.existsByUsername(username)) {
                username = baseUsername + counter;
                counter++;
            }

            lecturer.getAcount().setUsername(username);

            lecturer.setName(request.getName());
        }
        if (request.getEmail() != null) {
            lecturer.setEmail(request.getEmail());
        }
        if (request.getPhoneNumber() != null) {
            lecturer.setPhoneNumber(request.getPhoneNumber());
        }
        if (request.getPosition() != null) {
            lecturer.setPosition(request.getPosition());
        }
        Date birthDate = null;
        if (request.getBirth() != null && !request.getBirth().isEmpty()) {
            try {
                SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd");
                sdf.setLenient(false); // bắt lỗi ngày không hợp lệ
                birthDate = sdf.parse(request.getBirth());
                lecturer.setBirth(birthDate);
            } catch (ParseException e) {
                throw new BadRequestException("Invalid date format, must be yyyy-MM-dd");
            }
        }
        if (request.getDegree() != null) {
            lecturer.setDegree(request.getDegree());
        }

        if (request.getIdfaclty() != null) {
            Faculty faculty = facultyRepository.findById(request.getIdfaclty())
                    .orElseThrow(() -> new BadRequestException("Faculty not found with id: " + request.getIdfaclty()));
            lecturer.setFaculty(faculty);
        }
        return lecturerRepository.save(lecturer);
    }

    @Override
    public List<Lecturer> getAll() {
        return lecturerRepository.findAll();
    }

    @Override
    public List<Lecturer> search(String key) {
        if (key == "") {
            return lecturerRepository.findAll();
        }
        return lecturerRepository.searchByKeyword(key);
    }

    @Override
    public void delete(Long id) {
        Lecturer lecturer = lecturerRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy giảng viên để xóa!"));
        ;

        if ((lecturer.getClassrooms() != null && !lecturer.getClassrooms().isEmpty())) {
            throw new BadRequestException(
                    lecturer.getName()
                            + "Không thể xóa giảng viên vì vẫn còn dữ liệu liên quan!");
        }

        log.info("Ten Deale:" + lecturer.getName());
        lecturer.setAcount(null);
        lecturerRepository.deleteLecturerByIdNative(id);
        // lecturerRepository.delete(lecturer);
    }

    @Override
    public Lecturer getLecturer(Long id) {
        return lecturerRepository.findById(id).get();
    }

    @Override
    public List<Lecturer> getAllByFac(Long id) {
        return lecturerRepository.findAll()
                .stream()
                .filter(l -> l.getFaculty() != null && l.getFaculty().getId() == id)
                .collect(Collectors.toList());
    }

    @Override
    public List<LecturerDTO> getAllV() {
        return lecturerRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private LecturerDTO convertToDTO(Lecturer lecturer) {
        LecturerDTO dto = new LecturerDTO();

        dto.setId(lecturer.getId());
        dto.setName(lecturer.getName());
        dto.setBirth(lecturer.getBirth());
        dto.setPosition(lecturer.getPosition());
        dto.setDegree(lecturer.getDegree());
        dto.setEmail(lecturer.getEmail());
        dto.setPhoneNumber(lecturer.getPhoneNumber());

        dto.setAcount(lecturer.getAcount());
        dto.setFaculty(lecturer.getFaculty());
        dto.setClassrooms(lecturer.getClassrooms());

        return dto;
    }

}
