package com.datn.fsocial.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.datn.fsocial.entity.Classroom;
import com.datn.fsocial.model.request.UpdateClassroomRequest;
import com.datn.fsocial.model.response.ClassDTO;
import com.datn.fsocial.model.response.MessageResponse;
import com.datn.fsocial.service.ClassroomService;

import io.swagger.v3.oas.annotations.parameters.RequestBody;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/classroom")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class ClassroomController {
    @Autowired
    private ClassroomService classroomService;

    @PostMapping(value = "/create")
    public ResponseEntity<?> create(@RequestParam("name") String name,
            @RequestParam("major") String major,
            @RequestParam("course") String course,
            @RequestParam("idfac") Long idfac,
            @RequestParam("idlec") Long idlec) {
        log.info("Namemmm:" + name);
        Classroom classroom = new Classroom();
        classroom.setName(name);
        classroom.setMajor(major);
        classroom.setCourse(course);
        classroomService.createClassroom(idfac, idlec, classroom);
        return ResponseEntity.ok(new MessageResponse("Faculty registered successfully!"));
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody UpdateClassroomRequest classroomRequest) {
        classroomService.updateClassroom(id, classroomRequest);
        return ResponseEntity.ok(new MessageResponse("Faculty update successfully!"));
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> delete(@PathVariable("id") Long id) {
        log.info("Hello" + id);
        classroomService.delete(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/allv")
    public ResponseEntity<List<Classroom>> getAll() {
        List<Classroom> all = classroomService.getAll();
        return ResponseEntity.ok(all);
    }

    @GetMapping("/all")
    public ResponseEntity<List<ClassDTO>> getAllV() {
        List<ClassDTO> all = classroomService.getAllV();
        return ResponseEntity.ok(all);
    }

    @GetMapping("/get/{id}")
    public ResponseEntity<Classroom> getById(@PathVariable("id") Long id) {
        Classroom classroom = classroomService.getClassroom(id);
        return ResponseEntity.ok(classroom);
    }

    @GetMapping("/search/{key}")
    public ResponseEntity<List<Classroom>> search(@PathVariable("key") String key) {
        List<Classroom> all = classroomService.search(key);
        return ResponseEntity.ok(all);
    }
}
