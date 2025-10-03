package com.datn.fsocial.service;

import java.util.List;

import com.datn.fsocial.entity.Faculty;

public interface FacultyService {
    Faculty createFaculty(Faculty createFacultyRequest);

    Faculty updateFaculty(Long id, Faculty createFacultyRequest);

    List<Faculty> getAll();

    List<Faculty> search(String key);

    void delete(Long id);

    Faculty getFaculty(Long id);

}
