package com.datn.fsocial.service.impl;

import java.time.LocalDateTime;
import java.util.Date;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Collection;
import com.datn.fsocial.entity.Files;
import com.datn.fsocial.entity.Folder;
import com.datn.fsocial.entity.Transaction;
import com.datn.fsocial.model.exception.BadRequestException;
import com.datn.fsocial.repository.*;
import com.datn.fsocial.service.CollectionService;
import com.datn.fsocial.service.TransactionService;

import jakarta.persistence.EntityNotFoundException;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class CollectionServiceImpl implements CollectionService {

    @Autowired
    private TransactionService transactionService;

    @Autowired
    private AcountRepository acountRepository;

    @Autowired
    private FilesRepository filesRepository;

    @Autowired
    private FolderRepository folderRepository;

    @Autowired
    private CollectionRepository collectionRepository;


    @Override
    public Collection create(Long idAC, Long idFodel, Long idF, Integer quantity) {

        log.info("Hello Cart02: " + idAC + idFodel + "/" + idF);

        boolean exists = collectionRepository.existsByAccountAndFile(idAC, idF);
        if (exists) {
            throw new BadRequestException("File này đã tồn tại trong một thư mục của tài khoản!");
        }

        // Optional<Collection> existing =
        // collectionRepository.findByFolderAndFileAndAccount(idFodel, idF, idAC);
        // if (existing.isPresent()) {
        // throw new BadRequestException(" File này đã có trong thư mục của bạn!");
        // }

        Files file = filesRepository.findById(idF)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy file id " + idF));
        Folder folder = folderRepository.findById(idFodel)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy thư mục id " + idFodel));

        // Nếu chưa có thì thêm mới
        Collection collection = new Collection();
        collection.setQuantity(quantity);
        collection.setStatus("ADD");
        collection.setFile(file);
        collection.setFolder(folder);
        return collectionRepository.save(collection);
    }

    @Override
    public void delete(Long idF) {
        log.info("Hello ID:" + idF);
        Optional<Collection> collectionOpt = collectionRepository.findById(idF);

        if (!collectionOpt.isPresent()) {
            throw new BadRequestException("Không tìm thấy Collection có file id = " + idF);

        }
        collectionRepository.deleteById(idF);
    }

    @Override
    public void update(Long idColec, Long idFodel, Long idF, String status, Integer quantity) {
        Collection collection = collectionRepository.findById(idColec)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy Collection với id = " + idColec));

        // Cập nhật thông tin nếu có dữ liệu
        if (idFodel != null) {
            collection.setFolder(folderRepository.getById(idFodel));
        }
        if (idF != null) {
            collection.setFile(filesRepository.getById(idF));
        }
        if (status != null && !status.isEmpty()) {
            collection.setStatus(status);
        }
        if (quantity != null) {
            collection.setQuantity(quantity);
        }

        // Lưu (saveOrUpdate)
        collectionRepository.save(collection);
    }

    @Override
    public List<Collection> findAllByFolderId(Long folderId) {
        return collectionRepository.findAllByFolderId(folderId);
    }

    @Override
    public void updateAfterPayment(Long idAC, String arrColect) {
        
        String[] idStrings = arrColect.split("_");
        Folder folder=folderRepository.findByAcountIdTransaction(idAC);

        for (String idStr : idStrings) {
            if (idStr.isEmpty())
                continue;

            Long colectId = Long.parseLong(idStr.trim());
            Collection colect = collectionRepository.findById(colectId)
                    .orElseThrow(() -> new RuntimeException("Colect not found with id: " + colectId));

            // Tạo Transition mới
            Transaction transition = new Transaction();
            transition.setTotal(colect.getQuantity()*colect.getFile().getPrice());
            transition.setFile(colect.getFile()); // nếu Colect có field document
            transactionService.createTransaction(idAC,colect.getFile().getId(),transition);

           
            // Cập nhật Colect (nếu cần)
            colect.setFolder(folder); 
            colect.setStatus("Đã thanh toán");
            colect.setUpdateTime(new Date());
            collectionRepository.save(colect);
        }

    }

    @Override
    public List<Collection> findAllByFolderTransaction(Long accountId) {
        return collectionRepository.findAllByFolderTransaction(accountId);
    }

}
