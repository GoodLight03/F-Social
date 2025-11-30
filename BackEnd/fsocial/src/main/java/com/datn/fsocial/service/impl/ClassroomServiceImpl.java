package com.datn.fsocial.service.impl;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Classroom;
import com.datn.fsocial.entity.Faculty;
import com.datn.fsocial.entity.Lecturer;
import com.datn.fsocial.model.exception.BadRequestException;
import com.datn.fsocial.model.request.UpdateClassroomRequest;
import com.datn.fsocial.model.response.ClassDTO;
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
                .orElseThrow(() -> new BadRequestException("Không tìm thấy Khoa! "));
        createClassroomRequest.setFaculty(faculty);

        Lecturer lecturer = lecturerRepository.findById(idLec)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy giảng viên!"));
        createClassroomRequest.setLecturer(lecturer);

        if (classroomRepository.existsByName(createClassroomRequest.getName())) {
            throw new BadRequestException("Đã có lớp tồn tại tên: " + createClassroomRequest.getName());
        }

        return classroomRepository.save(createClassroomRequest);
    }

    @Override
    public Classroom updateClassroom(Long id, UpdateClassroomRequest request) {
        Classroom classroom = classroomRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy lớp học!"));

        // Faculty facjulty = facultyRepository.findById(classroom.getFaculty().getId())
        // .orElseThrow(() -> new BadRequestException("Khoa không còn tồn tại! "));

        log.info("ID2:"+request.getIdfac()+request.getIdlec());
        if (request.getName() != null) {
            classroom.setName(request.getName());
        }
        if (request.getMajor() != null) {
            classroom.setMajor(request.getMajor());
        }
        if (request.getCourse() != null) {
            classroom.setCourse(request.getCourse());
        }

        if (request.getIdfac() != null) {
            Faculty faculty = facultyRepository.findById(request.getIdfac())
                    .orElseThrow(() -> new BadRequestException("Không tìm thấy Khoa!"));
            classroom.setFaculty(faculty);
        }

        if (request.getIdlec() != null) {
            Lecturer lecturer = lecturerRepository.findById(request.getIdlec())
                    .orElseThrow(() -> new BadRequestException("Không tìm thấy giảng viên! "));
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
                .orElseThrow(() -> new BadRequestException("Không tìm thấy lớp học!"));
        ;

        if ((classroom.getStudents() != null && !classroom.getStudents().isEmpty())) {
            throw new BadRequestException(
                    classroom.getName()
                            + "Không thể xóa Lớp vì vẫn còn dữ liệu liên quan!");
        }

        log.info("Ten Deale:" + classroom.getName());
        // classroomRepository.delete(classroom);
        classroomRepository.deleteClassByIdNative(id);
    }

    @Override
    public Classroom getClassroom(Long id) {
        return classroomRepository.findById(id).get();
    }

    @Override
    public List<ClassDTO> getAllV() {
        List<Classroom> classrooms = classroomRepository.findAll();
        return classrooms.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private ClassDTO convertToDTO(Classroom classroom) {
        ClassDTO dto = new ClassDTO();
        dto.setId(classroom.getId());
        dto.setName(classroom.getName());
        dto.setMajor(classroom.getMajor());
        dto.setCourse(classroom.getCourse());
        dto.setFaculty(classroom.getFaculty());
        dto.setLecturer(classroom.getLecturer());
        dto.setStudents(classroom.getStudents());
        return dto;
    }

}
