package com.datn.fsocial.service;

import java.io.IOException;
import java.util.List;
import java.util.Map;

import org.springframework.web.multipart.MultipartFile;

import com.datn.fsocial.entity.Transaction;
import jakarta.servlet.http.HttpServletResponse;

public interface TransactionService {
    Transaction createTransaction(Long idFac,Long idF, Transaction createStudentRequest);

    Transaction updateTransaction(Long idAC,Long idF, String status);

    List<Transaction> getAll();

    List<Transaction> search(String key);

    byte[] generateReport();

    void exportToExcel( HttpServletResponse response) throws IOException;

    void importTransactionsFromExcel(MultipartFile file) ;

     Map<String, Object> getReportAdmin() ;
}
