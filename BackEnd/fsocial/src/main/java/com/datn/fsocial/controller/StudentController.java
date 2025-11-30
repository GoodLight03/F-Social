package com.datn.fsocial.controller;

import java.util.Date;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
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

import com.datn.fsocial.entity.Student;
import com.datn.fsocial.model.request.UpdateStudentRequest;
import com.datn.fsocial.model.response.MessageResponse;
import com.datn.fsocial.model.response.StudentDTO;
import com.datn.fsocial.service.StudentService;

import io.swagger.v3.oas.annotations.parameters.RequestBody;
import lombok.extern.slf4j.Slf4j;


@RestController
@RequestMapping("/api/student")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class StudentController {
    @Autowired
    private StudentService studentService;

    @PostMapping(value = "/create")
    public ResponseEntity<?> create(@RequestParam("idcl") Long idcl,
            @RequestParam("name") String name,
            @RequestParam("birth") @DateTimeFormat(pattern = "yyyy-MM-dd") Date birth,
            @RequestParam("id") String id,
            @RequestParam("email") String email,
            @RequestParam("phoneNumber") String phoneNumber) {
        Student student = new Student();
        student.setName(name);
        student.setBirth(birth);
        student.setId(id);
        student.setEmail(email);
        student.setPhoneNumber(phoneNumber);

        try {
            studentService.createStudent(idcl, student);
            return ResponseEntity.ok(new MessageResponse("Student registered successfully!"));

        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(new MessageResponse("Student registered successfully"));

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new MessageResponse("Đăng ký sinh viên thất bại: " + e.getMessage()));
        }
        //return ResponseEntity.ok(new MessageResponse("student registered successfully!"));
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<?> update(@PathVariable String id, @RequestBody UpdateStudentRequest student) {
        log.info("Thongtin:"+id+student.toString());
        studentService.updateStudent(id, student);
        return ResponseEntity.ok(new MessageResponse("student update successfully!"));
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> delete(@PathVariable("id") String id) {
        log.info("Hello" + id);
        studentService.delete(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/allv")
    public ResponseEntity<List<Student>> getAllv() {
        List<Student> all = studentService.getAll();
        return ResponseEntity.ok(all);
    }

    @GetMapping("/all")
    public ResponseEntity<List<StudentDTO>> getAll() {
        List<StudentDTO> all = studentService.getAllV();
        return ResponseEntity.ok(all);
    }

    @GetMapping("/get/{id}")
    public ResponseEntity<Student> getById(@PathVariable("id") String id) {
        Student student = studentService.getStudent(id);
        return ResponseEntity.ok(student);
    }

    @GetMapping("/search/{key}")
    public ResponseEntity<List<Student>> search(@PathVariable("key") String key) {
        log.info("key:"+key);
        List<Student> all = studentService.search(key);
        return ResponseEntity.ok(all);
    }
}
