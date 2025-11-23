package com.datn.fsocial.controller;

import java.io.IOException;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import com.datn.fsocial.config.vnpay.VNPayService;
import com.datn.fsocial.entity.Classroom;
import com.datn.fsocial.entity.Notification;
import com.datn.fsocial.entity.Student;
import com.datn.fsocial.entity.Transaction;
import com.datn.fsocial.model.exception.BadRequestException;
import com.datn.fsocial.service.CollectionService;
import com.datn.fsocial.service.NotificationService;
import com.datn.fsocial.service.TransactionService;

import lombok.extern.slf4j.Slf4j;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

@RestController
@RequestMapping("/api/transaction")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class TransactionController {

    @Autowired
    private VNPayService vnPayService;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private CollectionService collectionService;

    @Autowired
    private TransactionService transactionService;

    @GetMapping("/payment/{id}/{money}/{infor}/{user}")
    public String getMethodName(@PathVariable("id") int id, @PathVariable("money") int money,
            @PathVariable("infor") String infor, @PathVariable("user") String user, RedirectAttributes attributes,
            HttpServletRequest request) {
        log.info(id + "-" + infor + "-" + user);
        boolean isValid = collectionService.checkQuantity(user);
        if (!isValid) {
            throw new BadRequestException("Số lượng vượt quá giới hạn cho phép!");
        }
        String baseUrl = request.getScheme() + "://" + request.getServerName() + ":" + request.getServerPort();
        String vnpayUrl = vnPayService.payment((int) money * 100, id + "-" + infor + "-" + user, baseUrl);
        // return "redirect:" + vnpayUrl;
        return vnpayUrl;
    }

    @GetMapping("/vnpay-payment")
    public ResponseEntity<String> GetMapping(HttpServletRequest request,
            RedirectAttributes attributes) {
        int paymentStatus = vnPayService.orderReturn(request);

        String orderInfo = request.getParameter("vnp_OrderInfo");
        String paymentTime = request.getParameter("vnp_PayDate");
        String transactionId = request.getParameter("vnp_TransactionNo");
        String totalPrice = request.getParameter("vnp_Amount");

        log.info(orderInfo);
        String[] result = orderInfo.split("-");
        Long id = Long.parseLong(result[0]);
        String name = result[2];

        String angularSuccessUrl = "http://localhost:4200/transaction/" + id;
        if (paymentStatus == 1) {
            log.info("ovanke");

            collectionService.updateAfterPayment(id, name);

            Notification notification = new Notification();
            notification.setContent("Giao dịch thành công/Bạn có 1 giao dịch thanh toán thành công");
            notification.setType("GIAO_DICH");
            notificationService.addNotification(id, notification);
            notificationService.tellingFuture(id.toString(), "Bạn có 1 giao dịch thành công");


            return ResponseEntity.status(HttpStatus.FOUND).header(HttpHeaders.LOCATION, angularSuccessUrl).build();
        }
        return ResponseEntity.status(HttpStatus.FOUND).header(HttpHeaders.LOCATION, angularSuccessUrl).body(null);
    }

    @GetMapping("/all")
    public ResponseEntity<List<Transaction>> getAll() {
        List<Transaction> all = transactionService.getAll();
        return ResponseEntity.ok(all);
    }

    @GetMapping("/search/{key}")
    public ResponseEntity<List<Transaction>> search(@PathVariable("key") String key) {
        log.info("key:" + key);
        List<Transaction> all = transactionService.search(key);
        return ResponseEntity.ok(all);
    }

    @GetMapping("/export")
    public void exportToExcel(HttpServletResponse response) throws IOException {
        transactionService.exportToExcel(response);
    }

   @PostMapping("/importexcel")
    public ResponseEntity<String> importFromExcel(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            throw new BadRequestException("File không được để trống");
        }

        transactionService.importTransactionsFromExcel(file);

        return ResponseEntity.ok("Cập nhật trạng thái từ file thành công!");
    }

    @GetMapping("/download")
    public ResponseEntity<byte[]> getTransactionReport() {
        try {
            byte[] pdfBytes = transactionService.generateReport();

            if (pdfBytes.length == 0) {
                return ResponseEntity.noContent().build();
            }

            // Đặt header cho phản hồi
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);

            // Thêm ngày giờ vào tên file
            String fileName = "Thong_Ke_Giao_Dich_" +
                    new SimpleDateFormat("yyyyMMdd_HHmmss").format(new Date()) + ".pdf";

            headers.setContentDispositionFormData("inline", fileName);

            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/report")
    public ResponseEntity<Map<String, Object>> getReportAdmin() {
        Map<String, Object> report = transactionService.getReportAdmin();
        return ResponseEntity.ok(report);
    }

    @GetMapping("/reportpage/{idP}")
    public ResponseEntity<Map<String, Object>> getReportPage(@PathVariable("idP") Long idP) {
        Map<String, Object> report = transactionService.getReportPage(idP);
        return ResponseEntity.ok(report);
    }
}
