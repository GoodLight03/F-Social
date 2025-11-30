package com.datn.fsocial.service;

import java.util.List;

import com.datn.fsocial.entity.Student;
import com.datn.fsocial.model.request.UpdateStudentRequest;
import com.datn.fsocial.model.response.StudentDTO;

public interface StudentService {
    Student createStudent(Long idFac,Student createStudentRequest);

    Student updateStudent(String id, UpdateStudentRequest createStudentRequest);

    List<Student> getAll();

    List<StudentDTO> getAllV();

    List<Student> search(String key);

    void delete(String id);

    Student getStudent(String id);
}
