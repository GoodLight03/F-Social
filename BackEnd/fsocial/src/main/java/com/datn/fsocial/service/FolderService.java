package com.datn.fsocial.service;

import java.util.List;

import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Classroom;
import com.datn.fsocial.entity.Folder;
import com.datn.fsocial.model.request.UpdateClassroomRequest;

public interface FolderService {
    Folder createFolder(Long idLec,Folder createFolderRequest);

    Folder updateFolder(Long id, Folder createFolderRequest);

    List<Folder> getAll(Long acountId);

    List<Folder> search(String key,Long acountId);

    void delete(Long id);

    Folder getFolder(Long id);

    List<Folder> findAllByAccountIdExcludeMainAndTransiton(Long accountId);

    List<Folder> findAllByAccountIdExcludeMainAndTransactionAndId(
            Long accountId,
            Long excludeId);
}
