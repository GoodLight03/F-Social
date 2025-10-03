package com.datn.fsocial.service.impl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Classroom;
import com.datn.fsocial.entity.Faculty;
import com.datn.fsocial.entity.Lecturer;
import com.datn.fsocial.model.request.UpdateClassroomRequest;
import com.datn.fsocial.repository.ClassroomRepository;
import com.datn.fsocial.repository.FacultyRepository;
import com.datn.fsocial.repository.LecturerRepository;
import com.datn.fsocial.service.ClassroomService;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class ClassroomServiceImpl implements ClassroomService {

    @Autowired
    private ClassroomRepository classroomRepository;

    @Autowired
    private FacultyRepository facultyRepository;

    @Autowired
    private LecturerRepository lecturerRepository;

    @Override
    public Classroom createClassroom(Long idFac, Long idLec, Classroom createClassroomRequest) {
        Faculty faculty = facultyRepository.findById(idFac)
                .orElseThrow(() -> new RuntimeException("Faculty not found with id: " + idFac));
        createClassroomRequest.setFaculty(faculty);

        Lecturer lecturer = lecturerRepository.findById(idLec)
                .orElseThrow(() -> new RuntimeException("Faculty not found with id: " + idFac));
        createClassroomRequest.setLecturer(lecturer);

        if (classroomRepository.existsByName(createClassroomRequest.getName())) {
            throw new RuntimeException("Classroom name already exists: " + createClassroomRequest.getName());
        }

        return classroomRepository.save(createClassroomRequest);
    }

    @Override
    public Classroom updateClassroom(Long id, UpdateClassroomRequest request) {
        Classroom classroom = classroomRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Faculty not found with id: " + id));

        if (request.getName() != null) {
            classroom.setName(request.getName());
        }
        if (request.getMajor() != null) {
            classroom.setMajor(request.getMajor());
        }
        if (request.getCourse() != null) {
            classroom.setCourse(request.getCourse());
        }

        if (request.getIdFac() != null) {
            Faculty faculty = facultyRepository.findById(request.getIdFac())
                    .orElseThrow(() -> new RuntimeException("Faculty not found with id: " + request.getIdFac()));
            classroom.setFaculty(faculty);
        }

        if (request.getIdLec() != null) {
            Lecturer lecturer = lecturerRepository.findById(request.getIdLec())
                    .orElseThrow(() -> new RuntimeException("Faculty not found with id: " + request.getIdLec()));
            classroom.setLecturer(lecturer);
        }
        return classroomRepository.save(classroom);
    }

    @Override
    public List<Classroom> getAll() {
        return classroomRepository.findAll();
    }

    @Override
    public List<Classroom> search(String key) {
        if (key == "") {
            return classroomRepository.findAll();
        }
        return classroomRepository.searchByKeyword(key);
    }

    @Override
    public void delete(Long id) {

        Classroom classroom = classroomRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Faculty not found with id: " + id));
        ;

        if ((classroom.getStudents() != null && !classroom.getStudents().isEmpty())) {
            throw new RuntimeException(
                    classroom.getName()
                            + "Không thể xóa Faculty vì vẫn còn dữ liệu liên quan (lecturers, classrooms hoặc account).");
        }

        log.info("Ten Deale:" + classroom.getName());
        // classroomRepository.delete(classroom);
        classroomRepository.deleteClassByIdNative(id);
    }

    @Override
    public Classroom getClassroom(Long id) {
        return classroomRepository.findById(id).get();
    }

}
