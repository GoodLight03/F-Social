package com.datn.fsocial.controller;

import java.io.ByteArrayInputStream;
import java.util.Base64;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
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
import org.springframework.web.multipart.MultipartFile;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Files;
import com.datn.fsocial.model.exception.BadRequestException;
import com.datn.fsocial.model.request.CreateFileRequest;
import com.datn.fsocial.model.response.MessageResponse;
import com.datn.fsocial.service.FilesService;

import org.springframework.http.HttpHeaders;

import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/files")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class FilesController {

    @Autowired
    private FilesService filesService;

    @PostMapping("/create")
    public ResponseEntity<?> create(
            @RequestParam("name") String name,
            @RequestParam("description") String description,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "img", required = false) MultipartFile img,
            @RequestParam("type") String type,
            @RequestParam("price") String price,
            @RequestParam(value = "note", required = false) String note,
            @RequestParam("quantity") String quantity,
            @RequestParam("idAc") String idAc) {
        Files f = new Files();
        f.setName(name);
        f.setDescription(description);
        f.setType(type);
        f.setPrice(Float.parseFloat(price));
        f.setNote(note);
        f.setQuantity(Integer.parseInt(quantity));

        Account ac = new Account();
        ac.setId(Long.parseLong(idAc));
        f.setAcount(ac);

        Files saved = filesService.create(f, file, img);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<?> update(
            @PathVariable Long id,
            @RequestParam("name") String name,
            @RequestParam("description") String description,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "img", required = false) MultipartFile img,
            @RequestParam("type") String type,
            @RequestParam("price") String price,
            @RequestParam(value = "note", required = false) String note,
            @RequestParam("quantity") String quantity,
            @RequestParam("idAc") String idAc) {
        try {
            Files fileDetails = new Files();
            fileDetails.setName(name);
            fileDetails.setDescription(description);
            fileDetails.setType(type);

            fileDetails.setPrice(Float.parseFloat(price));
            fileDetails.setNote(note);
            fileDetails.setQuantity(Integer.parseInt(quantity));

            Account ac = new Account();
            ac.setId(Long.parseLong(idAc));
            fileDetails.setAcount(ac);

            Files updated = filesService.update(id, fileDetails, file, img);
            return ResponseEntity.ok(updated);

        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body(new MessageResponse("Invalid price or idAc format."));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError()
                    .body(new MessageResponse("Error updating file: " + e.getMessage()));
        }
    }

    @GetMapping("/account/{idAc}")
    public ResponseEntity<?> getByAccount(@PathVariable Long idAc) {
        return ResponseEntity.ok(filesService.getByAccountId(idAc));
    }

    @GetMapping("/all")
    public ResponseEntity<?> getByAll() {
        return ResponseEntity.ok(filesService.getAll());
    }

    @GetMapping("/allbystatus/{status}")
    public ResponseEntity<?> getByAllStatus(@PathVariable String status) {
        return ResponseEntity.ok(filesService.findbyStatus(status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        return filesService.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/search/{keyword}")
    public ResponseEntity<?> search(@PathVariable String keyword) {
        return ResponseEntity.ok(filesService.searchAll(keyword));
    }

    @GetMapping("/searchStatus/{keyword}/{status}")
    public ResponseEntity<?> search(@PathVariable String keyword, @PathVariable String status) {
        return ResponseEntity.ok(filesService.searchStatus(keyword, status));
    }

    @PutMapping("/updatestatus/{id}/{status}")
    public ResponseEntity<?> statusUD(@PathVariable Long id, @PathVariable String status) {
        return ResponseEntity.ok(filesService.updateSTT(id, status));
    }

    @GetMapping("/mysearch/{keyword}/{id}")
    public ResponseEntity<?> searchMy(@PathVariable String keyword, @PathVariable Long id) {
        return ResponseEntity.ok(filesService.searchMy(keyword, id));
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        try {
            filesService.delete(id);
            return ResponseEntity.ok(Map.of("message", "Xóa thành công"));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Lỗi hệ thống khi xóa file"));
        }
    }

    @GetMapping("/view/{id}")
    public ResponseEntity<byte[]> viewAsPdf(@PathVariable Long id) {
        try {
            byte[] pdfBytes = filesService.getFileAsPdf(id);

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_TYPE, "application/pdf")
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"viewed.pdf\"")
                    .body(pdfBytes);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(("Định dạng không được hỗ trợ: " + e.getMessage()).getBytes());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(("Lỗi khi xem file: " + e.getMessage()).getBytes());
        }
    }

}
