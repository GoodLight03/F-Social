package com.datn.fsocial.service;

import java.util.List;

import com.datn.fsocial.entity.Student;
import com.datn.fsocial.model.request.UpdateStudentRequest;

public interface StudentService {
    Student createStudent(Long idFac,Student createStudentRequest);

    Student updateStudent(String id, UpdateStudentRequest createStudentRequest);

    List<Student> getAll();

    List<Student> search(String key);

    void delete(String id);

    Student getStudent(String id);
}
