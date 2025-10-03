package com.datn.fsocial.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.datn.fsocial.entity.Folder;

public interface FolderRepository extends JpaRepository<Folder,Long>{
    
}
