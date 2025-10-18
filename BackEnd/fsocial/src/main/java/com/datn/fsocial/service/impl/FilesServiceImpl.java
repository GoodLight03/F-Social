package com.datn.fsocial.service.impl;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Base64;
import java.util.Date;
import java.util.List;
import java.util.Optional;

import org.docx4j.Docx4J;
import org.docx4j.openpackaging.packages.WordprocessingMLPackage;
import org.junit.jupiter.api.AutoClose;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Files;
import com.datn.fsocial.model.exception.BadRequestException;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.FilesRepository;
import com.datn.fsocial.service.FilesService;
import com.datn.fsocial.utils.ImageUpload;

import lombok.extern.slf4j.Slf4j;

import java.io.ByteArrayInputStream;


@Service
@Slf4j
public class FilesServiceImpl implements FilesService {

    @Autowired
    private FilesRepository filesRepository;

    @Autowired
    private AcountRepository acountRepository;

    @Autowired
    private ImageUpload imageUpload;

    @Override
    public Files create(Files file, MultipartFile fileData, MultipartFile imgData) {
        try {
            if (fileData != null && !fileData.isEmpty()) {
                String stored = fileData.getOriginalFilename() + "::" +
                        fileData.getContentType() + "::" +
                        Base64.getEncoder().encodeToString(fileData.getBytes());
                file.setFile(stored);
                // file.setFile(Base64.getEncoder().encodeToString(fileData.getBytes()));
            }
            if (imgData != null && !imgData.isEmpty()) {
                file.setImg(Base64.getEncoder().encodeToString(imgData.getBytes()));
            }
        } catch (IOException e) {
            throw new RuntimeException("Error reading file or image", e);
        }

        file.setCreateTime(new Date());

        if (file.getAcount() != null && file.getAcount().getId() != 0) {
            Account ac = acountRepository.findById(file.getAcount().getId())
                    .orElseThrow(() -> new BadRequestException("Tài khoản đã tồn tại"));
            file.setAcount(ac);
        }

        file.setStatus("PENDING");
        return filesRepository.save(file);
    }

    @Override
    public Files update(Long id, Files fileDetails, MultipartFile fileData, MultipartFile imgData) {
        Files existing = filesRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy tài liệu!"));

        existing.setName(fileDetails.getName());
        existing.setDescription(fileDetails.getDescription());
        existing.setType(fileDetails.getType());
        existing.setPrice(fileDetails.getPrice());
        existing.setNote(fileDetails.getNote());
        existing.setQuantity(fileDetails.getQuantity());

        try {
            if (fileData != null && !fileData.isEmpty()) {
                String stored = fileData.getOriginalFilename() + "::" +
                        fileData.getContentType() + "::" +
                        Base64.getEncoder().encodeToString(fileData.getBytes());
                existing.setFile(stored);
            }
            if (imgData != null && !imgData.isEmpty()) {
                existing.setImg(Base64.getEncoder().encodeToString(imgData.getBytes()));
            }
        } catch (IOException e) {
            throw new RuntimeException("Error updating file data", e);
        }

        return filesRepository.save(existing);
    }

    @Override
    public void delete(Long id) {
        Files file = filesRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy tài liệu! "));

        // Kiểm tra nếu có dữ liệu liên quan
        boolean hasCollections = file.getCollections() != null && !file.getCollections().isEmpty();
        boolean hasTransactions = file.getTransactions() != null && !file.getTransactions().isEmpty();

        if (hasCollections || hasTransactions) {
            throw new BadRequestException(
                    "Không thể xóa vì còn dữ liệu liên quan!");
        }
        filesRepository.deleteById(id);
    }

    @Override
    public Optional<Files> getById(Long id) {
        return filesRepository.findById(id);
    }

    @Override
    public List<Files> getByAccountId(Long idAc) {
        return filesRepository.findbyIdAC(idAc);
    }

    @Override
    public List<Files> searchAll(String keyword) {
        return filesRepository.searchFiles(keyword);
    }

    @Override
    public List<Files> getAll() {
        return filesRepository.findAll();
    }

    @Override
    public List<Files> searchMy(String keyword, Long id) {
        return filesRepository.searchMyFiles(keyword, id);
    }

    @Override
    public Files updateSTT(Long id, String status) {
        Files file = filesRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy tài liệu! "));

        file.setStatus(status);
        return filesRepository.save(file);
    }

    @Override
    public List<Files> findbyStatus(String status) {
        return filesRepository.findbyStatus(status);
    }

    @Override
    public List<Files> searchStatus(String keyword, String status) {
        return filesRepository.searchAllStatus(keyword, status);
    }

    @Override
    public byte[] getFileAsPdf(Long id) throws Exception {
        Files fileData = filesRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy file."));

        String stored = fileData.getFile(); // name::mime::base64
        String[] parts = stored.split("::", 3);
        if (parts.length != 3) throw new RuntimeException("Dữ liệu file lỗi.");

        String fileName = parts[0];
        String mimeType = parts[1];
        byte[] fileBytes = Base64.getDecoder().decode(parts[2]);

        // --- Nếu đã là PDF ---
        if ("application/pdf".equalsIgnoreCase(mimeType) || fileName.toLowerCase().endsWith(".pdf")) {
            return fileBytes;
        }

        // --- Chuyển sang PDF ---
        return convertToPdf(fileBytes, fileName, mimeType);
    }

    /**
     * Convert các định dạng phổ biến sang PDF (tạm hỗ trợ DOCX).
     */
    private byte[] convertToPdf(byte[] fileBytes, String fileName, String mimeType) throws Exception {
        String ext = fileName.substring(fileName.lastIndexOf('.') + 1).toLowerCase();
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        switch (ext) {
            case "docx":
                WordprocessingMLPackage wordMLPackage =
                        WordprocessingMLPackage.load(new ByteArrayInputStream(fileBytes));
                Docx4J.toPDF(wordMLPackage, out);
                break;

            default:
                throw new IllegalArgumentException("Không hỗ trợ chuyển đổi định dạng: " + ext);
        }

        return out.toByteArray();
    }

}
