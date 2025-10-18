package com.datn.fsocial.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import com.datn.fsocial.config.vnpay.VNPayService;
import com.datn.fsocial.entity.Notification;
import com.datn.fsocial.service.NotificationService;

import lombok.extern.slf4j.Slf4j;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;

@RestController
@RequestMapping("/api/transaction")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class TransactionController {

    @Autowired
    private VNPayService vnPayService;

    @Autowired
    private NotificationService notificationService;

    @GetMapping("/payment/{id}/{money}/{infor}/{user}")
    public String getMethodName(@PathVariable("id") int id,@PathVariable("money") int money,@PathVariable("infor") String infor,@PathVariable("user") String user, RedirectAttributes attributes,
            HttpServletRequest request) {
                log.info(id+"-"+infor+"-"+user);
        String baseUrl = request.getScheme() + "://" + request.getServerName() + ":" + request.getServerPort();
        String vnpayUrl = vnPayService.payment((int) money*100, id+"-"+infor+"-"+user, baseUrl);
        // return "redirect:" + vnpayUrl;
        return  vnpayUrl;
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
        Long id= Long.parseLong(result[0]);
        String name= result[2];

        String angularSuccessUrl = "http://localhost:4200/fodel";
        if (paymentStatus == 1) {
            log.info("ovanke");
            
            Notification notification=new Notification();
            notification.setContent("Bạn có 1 giao dịch thanh toán thành công");
            notification.setType("GIAO_DICH");
            notificationService.addNotification(id, notification);
            notificationService.tellingFuture(id.toString(), "Bạn có 1 giao dịch thành công");
            //billService.updatePayment(id, name);
            
          return ResponseEntity.status(HttpStatus.FOUND).header(HttpHeaders.LOCATION, angularSuccessUrl).build();
        }
        return ResponseEntity.status(HttpStatus.FOUND).header(HttpHeaders.LOCATION, angularSuccessUrl).body(null);
    }
}
