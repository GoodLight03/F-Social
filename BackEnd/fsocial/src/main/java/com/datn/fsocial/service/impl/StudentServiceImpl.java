package com.datn.fsocial.service.impl;

import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Classroom;
import com.datn.fsocial.entity.Folder;
import com.datn.fsocial.entity.Page;
import com.datn.fsocial.entity.Student;
import com.datn.fsocial.model.exception.BadRequestException;
import com.datn.fsocial.model.request.UpdateStudentRequest;
import com.datn.fsocial.model.response.StudentDTO;
import com.datn.fsocial.repository.ClassroomRepository;
import com.datn.fsocial.repository.StudentRepository;
import com.datn.fsocial.service.AcountService;
import com.datn.fsocial.service.FolderService;
import com.datn.fsocial.service.PageService;
import com.datn.fsocial.service.StudentService;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class StudentServiceImpl implements StudentService {

    @Autowired
    private ClassroomRepository classroomRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private AcountService acountService;

    @Autowired
    private PageService pageService;

    @Autowired
    private FolderService folderService;

    @Override
    public Student createStudent(Long idcl, Student createStudentRequest) {
        Optional<Student> existingStudent = studentRepository.findById(createStudentRequest.getId());

        if (existingStudent.isPresent()) {
            throw new BadRequestException("Sinh viên đã tồn tại!");
        }

        Account account = new Account();
        account.setUsername(createStudentRequest.getId());
        account.setRole("ROLE_STUDENT");
        Account save = acountService.createuser(account);

        Page page = new Page();
        page.setType("PROFILE");
        page.setName(createStudentRequest.getName());
        page.setPhone(createStudentRequest.getPhoneNumber());

        pageService.createPage(save.getId(), page);

        Folder folderMain = new Folder();
        folderMain.setName("Main");
        folderMain.setDescription("Folder Main");

        Folder folderTransaction = new Folder();
        folderTransaction.setName("Transaction");
        folderTransaction.setDescription("Folder Transaction");

        folderService.createFolder(account.getId(), folderMain);
        folderService.createFolder(account.getId(), folderTransaction);

        Classroom classroom = classroomRepository.findById(idcl)
                .orElseThrow(() -> new BadRequestException("Lớp không tồn tại!"));
        createStudentRequest.setClassroom(classroom);

        createStudentRequest.setAcount(save);
        return studentRepository.save(createStudentRequest);

    }

    @Override
    public Student updateStudent(String id, UpdateStudentRequest request) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy sinh viên!"));

        if (request.getName() != null) {
            student.setName(request.getName());
        }
        if (request.getEmail() != null) {
            student.setEmail(request.getEmail());
        }
        if (request.getPhoneNumber() != null) {
            student.setPhoneNumber(request.getPhoneNumber());
        }
        Date birthDate = null;
        if (request.getBirth() != null && !request.getBirth().isEmpty()) {
            try {
                SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd");
                sdf.setLenient(false); // bắt lỗi ngày không hợp lệ
                birthDate = sdf.parse(request.getBirth());
                student.setBirth(birthDate);
            } catch (ParseException e) {
                throw new BadRequestException("Invalid date format, must be yyyy-MM-dd");
            }
        }

        if (request.getClass() != null) {
            Classroom classroom = classroomRepository.findById(request.getIdcl())
                    .orElseThrow(() -> new BadRequestException("Không tìm thấy lớp! "));
            student.setClassroom(classroom);
        }
        return studentRepository.save(student);
    }

    @Override
    public List<Student> getAll() {
        return studentRepository.findAll();
    }

    @Override
    public List<Student> search(String key) {
        return studentRepository.searchByKeyword(key);
    }

    @Override
    public void delete(String id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy sinh viên!"));
        // student.setAcount(null);
        // studentRepository.save(student);
        // studentRepository.delete(student);
        studentRepository.deleteStudentByIdNative(id);
    }

    @Override
    public Student getStudent(String id) {
        return studentRepository.findById(id).get();
    }

    @Override
    public List<StudentDTO> getAllV() {
        return studentRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private StudentDTO convertToDTO(Student student) {
        StudentDTO dto = new StudentDTO();

        dto.setId(student.getId());
        dto.setName(student.getName());
        dto.setBirth(student.getBirth());
        dto.setEmail(student.getEmail());
        dto.setPhoneNumber(student.getPhoneNumber());

        dto.setAcount(student.getAcount()); // trả về luôn Account
        dto.setClassroom(student.getClassroom()); // trả về Classroom

        return dto;
    }

}
