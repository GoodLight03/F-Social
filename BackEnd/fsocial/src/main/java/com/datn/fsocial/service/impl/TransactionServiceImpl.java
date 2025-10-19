package com.datn.fsocial.service.impl;

import java.io.ByteArrayOutputStream;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.InputStream;
import java.util.Date;
import java.util.List;
import java.util.stream.Stream;

import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.lang.Contract;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Transaction;
import com.datn.fsocial.model.exception.BadRequestException;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.TransactionRepository;
import com.datn.fsocial.service.TransactionService;
import com.itextpdf.text.BaseColor;
import com.itextpdf.text.Document;
import com.itextpdf.text.DocumentException;
import com.itextpdf.text.FontFactory;
import com.itextpdf.text.PageSize;
import com.itextpdf.text.Phrase;
import com.itextpdf.text.pdf.BaseFont;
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

    // @Override
    // public byte[] generateReport() {

    // try {
    // List<Transaction> tranList = transactionRepository.findByStatusAndType();

    // if (!tranList.isEmpty()) {

    // String data = "Thống kê giao dịch";
    // Date date = new Date();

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

    // for (Transaction transaction : tranList) {
    // addRows(table, transaction);
    // total += transaction.getTotal();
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
    // throw new BadRequestException("Bill not found for id: " );
    // }
    // } catch (Exception e) {
    // log.info(e.getMessage());
    // return new byte[0];
    // }
    // //return new byte[0];
    // }

    // private void addRows(PdfPTable table, Transaction transaction) {
    // // log.info(maintenance.getName());
    // table.addCell(String.valueOf(transaction.getId()));
    // table.addCell((String) transaction.getAcount().getBankName());
    // table.addCell((String) transaction.getAcount().getBankNumber());
    // table.addCell((String) "THANH TOAN GIAO DICH TAI LIEU:" +
    // transaction.getAcount().getUsername());
    // table.addCell((String) transaction.getTotal().toString());
    // table.addCell((String) transaction.getStatus());

    // }

    // private void addTableHeader(PdfPTable table) {
    // Stream.of("Mã giao dịch", "Tên ngân hàng", "Số tài khoản","Nội dung","Số
    // tiền","Trạng thái")
    // .forEach(columTitle -> {
    // PdfPCell header = new PdfPCell();
    // header.setBackgroundColor(BaseColor.LIGHT_GRAY);
    // header.setBorderWidth(2);
    // header.setBorderColor(BaseColor.BLACK);
    // header.setPhrase(new Phrase(columTitle));
    // header.setBackgroundColor(BaseColor.YELLOW);
    // header.setHorizontalAlignment(Element.ALIGN_CENTER);
    // header.setVerticalAlignment(Element.ALIGN_CENTER);
    // table.addCell(header);
    // });
    // }

    // private Font getFont(String type) {
    // switch (type) {
    // case "Header":
    // Font heaFont = FontFactory.getFont(FontFactory.HELVETICA_BOLDOBLIQUE, 18,
    // BaseColor.BLACK);
    // heaFont.setStyle(Font.BOLD);
    // return heaFont;
    // // break;
    // case "Data":
    // Font heaFontDT = FontFactory.getFont(FontFactory.TIMES_ROMAN, 11,
    // BaseColor.BLACK);
    // heaFontDT.setStyle(Font.BOLD);
    // return heaFontDT;
    // default:
    // return new Font();
    // }
    // }

    // private void setRactangleInPdf(Document document) throws DocumentException {
    // Rectangle rect = new Rectangle(577, 825, 18, 15);
    // rect.enableBorderSide(1);
    // rect.enableBorderSide(2);
    // rect.enableBorderSide(4);
    // rect.enableBorderSide(8);
    // rect.setBorderColor(BaseColor.BLACK);
    // rect.setBorderWidth(1);
    // document.add(rect);
    // }

    @Override
    public byte[] generateReport() {
        try {
            List<Transaction> tranList = transactionRepository.findByStatusAndType();

            if (tranList.isEmpty()) {
                throw new BadRequestException("Không có giao dịch nào để thống kê!");
            }

            // Tạo tài liệu PDF
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            Document document = new Document(PageSize.A4, 36, 36, 36, 36);
            PdfWriter.getInstance(document, baos);
            document.open();

            // ===== HEADER =====
            Paragraph title = new Paragraph("BÁO CÁO THỐNG KÊ GIAO DỊCH\n\n", getFont("Header"));
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);

            Paragraph info = new Paragraph(
                    "Ngày lập báo cáo: " + new java.text.SimpleDateFormat("dd/MM/yyyy HH:mm").format(new Date())
                            + "\nTổng số giao dịch: " + tranList.size() + "\n\n",
                    getFont("Data"));
            info.setAlignment(Element.ALIGN_LEFT);
            document.add(info);

            // ===== TABLE =====
            PdfPTable table = new PdfPTable(6); // 6 cột
            table.setWidthPercentage(100);
            table.setSpacingBefore(10f);
            table.setSpacingAfter(10f);
            table.setWidths(new float[] { 2f, 3f, 3f, 5f, 2.5f, 2.5f });

            addTableHeader(table);

            long total = 0;
            for (Transaction transaction : tranList) {
                addRows(table, transaction);
                total += transaction.getTotal();
            }

            // Hàng tổng cộng
            PdfPCell totalCell = new PdfPCell(new Phrase("Tổng cộng", getFont("Bold")));
            totalCell.setColspan(4);
            totalCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
            totalCell.setBackgroundColor(BaseColor.LIGHT_GRAY);
            table.addCell(totalCell);

            PdfPCell totalValueCell = new PdfPCell(new Phrase(String.format("%,.0f", (double) total), getFont("Bold")));
            totalValueCell.setColspan(2);
            totalValueCell.setHorizontalAlignment(Element.ALIGN_CENTER);
            table.addCell(totalValueCell);

            document.add(table);

            // ===== FOOTER =====
            Paragraph footer = new Paragraph(
                    "\nBáo cáo được tạo tự động bởi hệ thống Quản lý giao dịch.\nCảm ơn bạn đã sử dụng dịch vụ!",
                    getFont("Italic"));
            footer.setAlignment(Element.ALIGN_CENTER);
            document.add(footer);

            document.close();
            return baos.toByteArray();

        } catch (Exception e) {
            log.error("Error generating report: {}", e.getMessage());
            return new byte[0];
        }
    }

    private void addTableHeader(PdfPTable table) {
        Stream.of("Mã giao dịch", "Tên ngân hàng", "Số tài khoản", "Nội dung", "Số tiền", "Trạng thái")
                .forEach(title -> {
                    PdfPCell header = new PdfPCell();
                    // header.setPhrase(new Phrase(title, getFont("Bold")));
                    header.setPhrase(new Phrase(title, getFont("Bold")));
                    header.setBackgroundColor(BaseColor.YELLOW);
                    header.setHorizontalAlignment(Element.ALIGN_CENTER);
                    header.setVerticalAlignment(Element.ALIGN_MIDDLE);
                    header.setPadding(5);
                    table.addCell(header);
                });
    }

    private void addRows(PdfPTable table, Transaction t) {
        table.addCell(String.valueOf(t.getId()));
        table.addCell(t.getAcount().getBankName());
        table.addCell(t.getAcount().getBankNumber());
        table.addCell("THANH TOÁN GIAO DỊCH TÀI LIỆU: " + t.getAcount().getUsername());
        table.addCell(String.format("%,.0f", (double) t.getTotal()));
        table.addCell(t.getStatus());
    }

    private Font getFont(String type) {
        try {
            InputStream fontStream = getClass().getClassLoader().getResourceAsStream("fonts/arial-unicode-ms.ttf");
            if (fontStream == null) {
                throw new FileNotFoundException("Không tìm thấy font trong resources/fonts/");
            }

            byte[] fontBytes = fontStream.readAllBytes();
            BaseFont baseFont = BaseFont.createFont(
                    "arial-unicode-ms.ttf",
                    BaseFont.IDENTITY_H,
                    BaseFont.EMBEDDED,
                    true,
                    fontBytes,
                    null);

            switch (type) {
                case "Header":
                    return new Font(baseFont, 16, Font.BOLD, BaseColor.BLACK);
                case "Bold":
                    return new Font(baseFont, 11, Font.BOLD, BaseColor.BLACK);
                case "Italic":
                    return new Font(baseFont, 10, Font.ITALIC, BaseColor.GRAY);
                case "Data":
                    return new Font(baseFont, 11, Font.NORMAL, BaseColor.BLACK);
                default:
                    return new Font(baseFont, 11, Font.NORMAL, BaseColor.BLACK);
            }
        } catch (Exception e) {
            e.printStackTrace();
            return new Font(Font.FontFamily.HELVETICA, 11, Font.NORMAL, BaseColor.BLACK);
        }
    }

    @Override
    public void exportToExcel(HttpServletResponse response) throws IOException {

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
        List<Transaction> tranList = transactionRepository.findByStatusAndType();
        // if (tranList == null || tranList.isEmpty()) {
        // throw new BadRequestException("Hiện tại chưa có thống kê mới!");
        // }

        for (Transaction object : transactionRepository.findByStatusAndType()) {

            Row row = sheet.createRow(rowNum++);
            row.createCell(0).setCellValue(object.getId());
            row.createCell(1).setCellValue(object.getAcount().getBankName());
            row.createCell(2).setCellValue(object.getAcount().getBankNumber());
            row.createCell(3).setCellValue("THANH TOAN GIAO DICH TAI LIEU:" + object.getAcount().getUsername());
            row.createCell(4).setCellValue(object.getTotal());
            row.createCell(5).setCellValue(object.getStatus());

            // object.setType("Đã thống kê");
            // transactionRepository.save(object);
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
