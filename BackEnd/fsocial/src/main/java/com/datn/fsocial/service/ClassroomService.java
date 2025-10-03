package com.datn.fsocial.service;

import java.util.List;

import com.datn.fsocial.entity.Classroom;
import com.datn.fsocial.model.request.UpdateClassroomRequest;

public interface ClassroomService {
    Classroom createClassroom(Long idFac,Long idLec,Classroom createClassroomRequest);

    Classroom updateClassroom(Long id, UpdateClassroomRequest createClassroomRequest);

    List<Classroom> getAll();

    List<Classroom> search(String key);

    void delete(Long id);

    Classroom getClassroom(Long id);
}
