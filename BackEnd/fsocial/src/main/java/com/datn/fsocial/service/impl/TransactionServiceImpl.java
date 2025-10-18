package com.datn.fsocial.service.impl;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Date;
import java.util.List;
import java.util.stream.Stream;

import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.lang.Contract;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Transaction;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.TransactionRepository;
import com.datn.fsocial.service.TransactionService;
import com.itextpdf.text.BaseColor;
import com.itextpdf.text.Document;
import com.itextpdf.text.DocumentException;
import com.itextpdf.text.FontFactory;
import com.itextpdf.text.Phrase;
import com.itextpdf.text.pdf.PdfPCell;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;

import com.itextpdf.text.BaseColor;
import com.itextpdf.text.Document;
import com.itextpdf.text.DocumentException;
import com.itextpdf.text.Element;
import com.itextpdf.text.Font;
import com.itextpdf.text.FontFactory;
import com.itextpdf.text.Paragraph;
import com.itextpdf.text.Phrase;
import com.itextpdf.text.Rectangle;
import com.itextpdf.text.pdf.PdfPCell;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;

import java.io.OutputStream;

import org.apache.coyote.BadRequestException;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class TransactionServiceImpl implements TransactionService {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private AcountRepository acountRepository;

    @Override
    public Transaction createTransaction(Long idFac, Long idF, Transaction transition) {
        Account account = acountRepository.findById(idFac)
                .orElseThrow(() -> new RuntimeException("Account not found with id: " + idFac));

        transition.setAcount(account);
        transition.setContent("GIAO DỊCH TỪ:" + account.getUsername());
        transition.setStatus("Đã thanh toán");
        transition.setType("Chưa thống kê");

        return transactionRepository.save(transition);
    }

    @Override
    public Transaction updateTransaction(Long idAC, Long idF, String status) {
        Transaction transaction = transactionRepository.existsByAccountAndFile(idAC, idF);
        transaction.setStatus(status);
        return transactionRepository.save(transaction);
    }

    @Override
    public List<Transaction> getAll() {
        return transactionRepository.findAll();
    }

    @Override
    public List<Transaction> search(String key) {
        return transactionRepository.searchByKeyword(key);
    }

    @Override
    public byte[] generateReport(String status) {
        // try {
        // // Bill bill = billRepository.findById(id).get();
        // Optional<Bill> optionalBill = billRepository.findById(id);

        // if (optionalBill.isPresent()) {
        // Bill bill = optionalBill.get();
        // Contract contract = bill.getContract();

        // Room room = contract.getRoom();

        // String data = "Name: " + room.getName() + "\n" + "Adress:" +
        // room.getAddress() +
        // "\n" + "Price: " + Math.round(room.getPrice()) + "\n" + "Payment Method:
        // Cart";
        // Date date = new Date();
        // String fileName = room.getName();

        // Document document = new Document();
        // // String filePath = "D:\\Angular\\" + fileName + ".pdf";
        // // PdfWriter.getInstance(document, new FileOutputStream(filePath));
        // // Tạo một ByteArrayOutputStream để ghi dữ liệu PDF vào bộ đệm
        // ByteArrayOutputStream baos = new ByteArrayOutputStream();
        // PdfWriter.getInstance(document, baos);
        // document.open();
        // setRactangleInPdf(document);

        // Paragraph chunk = new Paragraph("Bill In Month", getFont("Header"));
        // chunk.setAlignment(Element.ALIGN_CENTER);
        // document.add(chunk);

        // Paragraph paragraph = new Paragraph(data + "\n \n", getFont("Data"));
        // document.add(paragraph);

        // PdfPTable table = new PdfPTable(3);
        // table.setWidthPercentage(100);
        // addTableHeader(table);

        // long total = 0;
        // total += room.getPrice();
        // List<Maintenance> maintenances =
        // maintenanceRepository.getListByRoon(room.getId());
        // if (maintenances.size() > 0) {
        // List<Maintenance> maintenances2 = getByDayV2(maintenances,
        // bill.getDatestart(), bill.getDateend());
        // for (Maintenance maintenance : maintenances2) {
        // addRows(table, maintenance);
        // total += maintenance.getPrice();
        // }
        // document.add(table);
        // }

        // Paragraph footer = new Paragraph("Total :" + total + "\n"
        // + "Thank you for visiting. Please visit again!!", getFont("Data"));
        // document.add(footer);

        // document.close();

        // byte[] pdfContent = baos.toByteArray();
        // baos.close();
        // return pdfContent;
        // // return fileName;
        // } else {
        // throw new IllegalArgumentException("Bill not found for id: " + id);
        // }
        // } catch (Exception e) {
        // log.info(e.getMessage());
        // throw new IOException("Error generating report: " + e.getMessage());
        // }
        // return "";
          // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'getAlhhhl'");
    }

    // private void addRows(PdfPTable table, Maintenance maintenance) {
    // log.info(maintenance.getName());
    // table.addCell((String) maintenance.getName());
    // table.addCell((String) maintenance.getDate().toString());
    // table.addCell((String) maintenance.getPrice().toString());
    // // table.addCell(Double.toString((Double)data.get("price")));
    // // table.addCell(Double.toString((Double)data.get("total")));
    // }

    private void addTableHeader(PdfPTable table) {
        Stream.of("Name", "Date", "Price")
                .forEach(columTitle -> {
                    PdfPCell header = new PdfPCell();
                    header.setBackgroundColor(BaseColor.LIGHT_GRAY);
                    header.setBorderWidth(2);
                    header.setBorderColor(BaseColor.BLACK);
                    header.setPhrase(new Phrase(columTitle));
                    header.setBackgroundColor(BaseColor.YELLOW);
                    header.setHorizontalAlignment(Element.ALIGN_CENTER);
                    header.setVerticalAlignment(Element.ALIGN_CENTER);
                    table.addCell(header);
                });
    }

    private Font getFont(String type) {
        switch (type) {
            case "Header":
                Font heaFont = FontFactory.getFont(FontFactory.HELVETICA_BOLDOBLIQUE, 18, BaseColor.BLACK);
                heaFont.setStyle(Font.BOLD);
                return heaFont;
            // break;
            case "Data":
                Font heaFontDT = FontFactory.getFont(FontFactory.TIMES_ROMAN, 11, BaseColor.BLACK);
                heaFontDT.setStyle(Font.BOLD);
                return heaFontDT;
            default:
                return new Font();
        }
    }

    private void setRactangleInPdf(Document document) throws DocumentException {
        Rectangle rect = new Rectangle(577, 825, 18, 15);
        rect.enableBorderSide(1);
        rect.enableBorderSide(2);
        rect.enableBorderSide(4);
        rect.enableBorderSide(8);
        rect.setBorderColor(BaseColor.BLACK);
        rect.setBorderWidth(1);
        document.add(rect);
    }

    @Override
    public void exportToExcel(String status, HttpServletResponse response) throws IOException {

        Workbook workbook = new XSSFWorkbook();

        // Tạo một sheet trong workbook
        Sheet sheet = workbook.createSheet("Object Data");

        // Tạo hàng đầu tiên (header) trong sheet
        Row headerRow = sheet.createRow(0);
        headerRow.createCell(0).setCellValue("Mã giao dịch");
        headerRow.createCell(1).setCellValue("Tên ngân hàng");
        headerRow.createCell(2).setCellValue("Số tài khoản");
        headerRow.createCell(3).setCellValue("Nội dung");
        headerRow.createCell(4).setCellValue("Số tiền");
        headerRow.createCell(5).setCellValue("Trạng thái");

        int rowNum = 1;
        for (Transaction object : transactionRepository.findStatus(status)) {
            Row row = sheet.createRow(rowNum++);
            row.createCell(0).setCellValue(object.getId());
            row.createCell(1).setCellValue(object.getAcount().getBankName());
            row.createCell(2).setCellValue(object.getAcount().getBankNumber());
            row.createCell(3).setCellValue("THANH TOAN GIAO DICH TAI LIEU:" + object.getAcount().getUsername());
            row.createCell(4).setCellValue(object.getTotal());
            row.createCell(5).setCellValue(object.getStatus());
        }

        // Thiết lập các thuộc tính của phản hồi HTTP
        response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        response.setHeader("Content-Disposition", "attachment; filename=object_data.xlsx");

        OutputStream outputStream = response.getOutputStream();
        workbook.write(outputStream);
        workbook.close();

        outputStream.flush();
        outputStream.close();

    }
}
