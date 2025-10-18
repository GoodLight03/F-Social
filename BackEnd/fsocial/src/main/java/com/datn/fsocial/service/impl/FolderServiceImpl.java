package com.datn.fsocial.service.impl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Classroom;
import com.datn.fsocial.entity.Folder;
import com.datn.fsocial.model.exception.BadRequestException;
import com.datn.fsocial.model.request.UpdateClassroomRequest;
import com.datn.fsocial.repository.FolderRepository;
import com.datn.fsocial.service.AcountService;
import com.datn.fsocial.service.FolderService;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class FolderServiceImpl implements FolderService {

    @Autowired
    private AcountService acountService;

    @Autowired
    private FolderRepository folderRepository;

    @Override
    public Folder createFolder(Long idLec, Folder createFolderRequest) {
        // Lấy account hiện tại (người tạo folder)
        Account acc = acountService.getUsserId(idLec);

        // Kiểm tra xem user này đã có folder trùng tên chưa
        if (folderRepository.existsByNameAndAcount_Id(createFolderRequest.getName(), acc.getId())) {
            throw new BadRequestException("Người dùng đã có thư mục tên '" + createFolderRequest.getName() + "' rồi!");
        }

        Folder folder = new Folder();
        folder.setName(createFolderRequest.getName());
        folder.setDescription(createFolderRequest.getDescription());

        folder.setAcount(acc);

        return folderRepository.save(folder);
    }

    @Override
    public Folder updateFolder(Long id, Folder createFolderRequest) {
        Folder folder = folderRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy folder có id=" + id));

        Long accId = folder.getAcount().getId();

        // Nếu đổi tên -> kiểm tra trùng trong phạm vi user đó
        if (!folder.getName().equals(createFolderRequest.getName())
                && folderRepository.existsByNameAndAcount_Id(createFolderRequest.getName(), accId)) {
            throw new BadRequestException("Bạn đã có thư mục tên '" + createFolderRequest.getName() + "' rồi!");
        }

        folder.setName(createFolderRequest.getName());
        folder.setDescription(createFolderRequest.getDescription());

        return folderRepository.save(folder);
    }

    @Override
    public List<Folder> getAll(Long acountId) {
        return folderRepository.findByAcountId(acountId);
    }

    @Override
    public List<Folder> search(String key,Long acountId) {
        return folderRepository.findByAcountId(acountId).stream()
                .filter(f -> f.getName().toLowerCase().contains(key.toLowerCase()))
                .toList();
    }

    @Override
    public void delete(Long id) {
        Folder folder = folderRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy folder có id=" + id));

        String name = folder.getName();
        if ("Main".equalsIgnoreCase(name) || "Transaction".equalsIgnoreCase(name)) {
            throw new BadRequestException("Không thể xóa thư mục '" + name + "'!");
        }

        folderRepository.deleteById(id);
    }

    @Override
    public Folder getFolder(Long id) {
        return folderRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy folder có id=" + id));
    }

    @Override
    public List<Folder> findAllByAccountIdExcludeMainAndTransiton(Long accountId) {
        return folderRepository.findAllByAccountIdExcludeMainAndTransiton(accountId);
    }

    @Override
    public List<Folder> findAllByAccountIdExcludeMainAndTransactionAndId(Long accountId, Long excludeId) {
        return folderRepository.findAllByAccountIdExcludeMainAndTransactionAndId(accountId,excludeId);
    }

}
