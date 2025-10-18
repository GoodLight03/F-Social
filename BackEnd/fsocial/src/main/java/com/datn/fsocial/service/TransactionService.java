package com.datn.fsocial.service;

import java.io.IOException;
import java.util.List;

import com.datn.fsocial.entity.Transaction;
import jakarta.servlet.http.HttpServletResponse;

public interface TransactionService {
    Transaction createTransaction(Long idFac,Long idF, Transaction createStudentRequest);

    Transaction updateTransaction(Long idAC,Long idF, String status);

    List<Transaction> getAll();

    List<Transaction> search(String key);

    byte[] generateReport(String status);

    void exportToExcel(String status, HttpServletResponse response) throws IOException;
}
