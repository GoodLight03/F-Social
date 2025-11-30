package com.datn.fsocial.service;

import java.util.List;

import com.datn.fsocial.entity.Lecturer;
import com.datn.fsocial.model.request.UpdateLecturerRequest;
import com.datn.fsocial.model.response.LecturerDTO;

public interface LecturerService {
     Lecturer createLecturer(Long idFac,Lecturer createLecturerRequest);

    Lecturer updateLecturer(Long id, UpdateLecturerRequest createLecturerRequest);

    List<Lecturer> getAll();

    List<LecturerDTO> getAllV();

    List<Lecturer> getAllByFac(Long id);

    List<Lecturer> search(String key);

    void delete(Long id);

    Lecturer getLecturer(Long id);
}
