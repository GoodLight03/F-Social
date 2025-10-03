package com.datn.fsocial.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.datn.fsocial.entity.Transaction;

public interface TransactionRepository extends JpaRepository<Transaction,Long>{
    
}
