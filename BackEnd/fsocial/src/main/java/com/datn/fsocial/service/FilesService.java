package com.datn.fsocial.service;

import java.util.List;
import java.util.Optional;

import org.springframework.data.repository.query.Param;
import org.springframework.web.multipart.MultipartFile;

import com.datn.fsocial.entity.Files;

public interface FilesService {
    Files create(Files file, MultipartFile fileData, MultipartFile imgData);

    Files update(Long id, Files fileDetails, MultipartFile fileData, MultipartFile imgData);

    void delete(Long id);

    Optional<Files> getById(Long id);

    List<Files> getByAccountId(Long idAc);

    List<Files> searchAll(String keyword);

    List<Files> searchStatus(String keyword, String status);

    List<Files> searchMy(String keyword,Long id);

    List<Files> getAll();

    Files updateSTT(Long id, String status);

     List<Files> findbyStatus(String status);

     public byte[] getFileAsPdf(Long id) throws Exception;
}
