package com.datn.fsocial.service;

import java.util.List;

import com.datn.fsocial.entity.Transaction;
import jakarta.servlet.http.HttpServletResponse;

public interface TransactionService {
    Transaction createTransaction(Long idFac,Long idF, Transaction createStudentRequest);

    Transaction updateTransaction(Long id, String status, String type);

    List<Transaction> getAll();

    List<Transaction> search(String key);

    byte[] generateReport(String status);

    void exportToExcel(String status, HttpServletResponse response);
}
