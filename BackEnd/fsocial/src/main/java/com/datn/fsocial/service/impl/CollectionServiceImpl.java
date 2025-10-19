package com.datn.fsocial.service.impl;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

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

    @Autowired
    private TransactionRepository transactionRepository;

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
            if (quantity > collection.getFile().getQuantity()) {
                collection.setQuantity(collection.getFile().getQuantity());
                collectionRepository.save(collection);
                throw new BadRequestException("Số lượng đã vượt quá số lượng của tài liệu!");
            }
            collection.setQuantity(quantity);

        }

        // Lưu (saveOrUpdate)
        collectionRepository.save(collection);
    }

    @Override
    public boolean checkQuantity(String idColecStr) {

        List<Long> idList = Arrays.stream(idColecStr.split("_"))
                .map(Long::parseLong)
                .collect(Collectors.toList());

        for (Long idColec : idList) {
            Collection collection = collectionRepository.findById(idColec)
                    .orElseThrow(() -> new BadRequestException("Không tìm thấy Collection với id = " + idColec));

            int maxQty = collection.getFile().getQuantity();
            if ( collection.getQuantity()> maxQty) {
                collection.setQuantity(collection.getFile().getQuantity());
                collectionRepository.save(collection);
                System.out.println(" Collection id=" + idColec + " vượt quá số lượng cho phép (" + maxQty + ")");
                return false; 
            }
        }

        return true; 
    }

    @Override
    public List<Collection> findAllByFolderId(Long folderId) {
        return collectionRepository.findAllByFolderId(folderId);
    }

    @Override
    public void updateAfterPayment(Long idAC, String arrColect) {

        String[] idStrings = arrColect.split("_");
        Folder folder = folderRepository.findByAcountIdTransaction(idAC);

        for (String idStr : idStrings) {
            if (idStr.isEmpty())
                continue;

            Long colectId = Long.parseLong(idStr.trim());

            Collection colect = collectionRepository.findById(colectId)
                    .orElseThrow(() -> new RuntimeException("Colect not found with id: " + colectId));

            Files file = colect.getFile();
            int count = file.getQuantity() - colect.getQuantity();
            if (count < 0) {
                throw new BadRequestException("Tài liệu:" + file.getName() + " đã hết!");
            }

            // Tạo Transition mới
            Transaction transition = new Transaction();
            transition.setTotal(colect.getQuantity() * colect.getFile().getPrice());
            transition.setFile(colect.getFile()); // nếu Colect có field document
            transactionService.createTransaction(idAC, colect.getFile().getId(), transition);

            file.setQuantity(count);
            filesRepository.save(file);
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

    @Override
    public List<Collection> findAllByFolderTransactionByOrder(Long idF) {
        return collectionRepository.findAllByFolderTransactionByOrder(idF);
    }

    @Override
    public void updateDone(Long idColec, String status) {
        log.info("status" + status);
        Collection collection = collectionRepository.findById(idColec)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy Collection với id = " + idColec));
        collection.setStatus(status);

        if (List.of("Từ chối", "Đã hủy").contains(status)) {
            transactionService.updateTransaction(collection.getFolder().getAcount().getId(),
                    collection.getFile().getId(), "HOÀN");
        } else if (List.of("Đã nhận").contains(status)) {
            Transaction transaction = new Transaction();
            transaction.setContent("[NHẬN THANH TOÁN TÀI LIỆU]" + collection.getFile().getAcount().getUsername());
            transaction.setAcount(collection.getFile().getAcount());
            transaction.setFile(collection.getFile());
            transaction.setStatus("NHẬN");
            transaction.setType("Chưa thống kê");
            transaction.setTotal(collection.getQuantity() * collection.getFile().getPrice());
            transactionRepository.save(transaction);
        } else {
            transactionService.updateTransaction(collection.getFolder().getAcount().getId(),
                    collection.getFile().getId(), status);
        }
        collectionRepository.save(collection);

    }

}
