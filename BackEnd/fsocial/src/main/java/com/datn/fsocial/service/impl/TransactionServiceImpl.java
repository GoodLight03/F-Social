package com.datn.fsocial.service.impl;

import java.io.ByteArrayOutputStream;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Date;
import java.util.List;
import java.util.stream.Stream;

import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFRun;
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
import com.itextpdf.text.Chunk;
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
import java.text.SimpleDateFormat;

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
    // public byte[] generateReport() {
    // try {
    // List<Transaction> tranList = transactionRepository.findByStatusAndType();

    // if (tranList.isEmpty()) {
    // throw new BadRequestException("Không có giao dịch nào để thống kê!");
    // }

    // // Tạo tài liệu PDF
    // ByteArrayOutputStream baos = new ByteArrayOutputStream();
    // Document document = new Document(PageSize.A4, 36, 36, 36, 36);
    // PdfWriter.getInstance(document, baos);
    // document.open();

    // // ===== HEADER =====
    // Paragraph title = new Paragraph("BÁO CÁO THỐNG KÊ GIAO DỊCH\n\n",
    // getFont("Header"));
    // title.setAlignment(Element.ALIGN_CENTER);
    // document.add(title);

    // Paragraph info = new Paragraph(
    // "Ngày lập báo cáo: " + new java.text.SimpleDateFormat("dd/MM/yyyy
    // HH:mm").format(new Date())
    // + "\nTổng số giao dịch: " + tranList.size() + "\n\n",
    // getFont("Data"));
    // info.setAlignment(Element.ALIGN_LEFT);
    // document.add(info);

    // // ===== TABLE =====
    // PdfPTable table = new PdfPTable(6); // 6 cột
    // table.setWidthPercentage(100);
    // table.setSpacingBefore(10f);
    // table.setSpacingAfter(10f);
    // table.setWidths(new float[] { 2f, 3f, 3f, 5f, 2.5f, 2.5f });

    // addTableHeader(table);

    // long total = 0;
    // for (Transaction transaction : tranList) {
    // addRows(table, transaction);
    // total += transaction.getTotal();
    // }

    // // Hàng tổng cộng
    // PdfPCell totalCell = new PdfPCell(new Phrase("Tổng cộng", getFont("Bold")));
    // totalCell.setColspan(4);
    // totalCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
    // totalCell.setBackgroundColor(BaseColor.LIGHT_GRAY);
    // table.addCell(totalCell);

    // PdfPCell totalValueCell = new PdfPCell(new Phrase(String.format("%,.0f",
    // (double) total), getFont("Bold")));
    // totalValueCell.setColspan(2);
    // totalValueCell.setHorizontalAlignment(Element.ALIGN_CENTER);
    // table.addCell(totalValueCell);

    // document.add(table);

    // // ===== FOOTER =====
    // Paragraph footer = new Paragraph(
    // "\nBáo cáo được tạo tự động bởi hệ thống Quản lý giao dịch.\nCảm ơn bạn đã sử
    // dụng dịch vụ!",
    // getFont("Italic"));
    // footer.setAlignment(Element.ALIGN_CENTER);
    // document.add(footer);

    // // ✅ Đọc font từ classpath
    // InputStream fontStream =
    // getClass().getResourceAsStream("/fonts/DejaVuSans.ttf");
    // if (fontStream == null) {
    // throw new RuntimeException("Không tìm thấy font trong resources/fonts!");
    // }

    // BaseFont baseFont = BaseFont.createFont(
    // "fonts/DejaVuSans.ttf",
    // BaseFont.IDENTITY_H,
    // BaseFont.EMBEDDED,
    // true,
    // fontStream.readAllBytes(),
    // null
    // );
    // Font font = new Font(baseFont, 14, Font.NORMAL, BaseColor.BLACK);

    // // ✅ Thêm text có dấu
    // document.add(new Paragraph("Báo cáo tiếng Việt: Đặng Văn Cường – Hoàn tất!",
    // font));
    // document.add(new Paragraph("Cảm ơn bạn đã sử dụng dịch vụ!", font));

    // document.add(new Paragraph("Báo cáo tiếng Việt: Đặng Văn Cường – Hoàn tất!",
    // font));
    // document.add(new Paragraph("Cảm ơn bạn đã sử dụng dịch vụ!", font));

    // document.close();
    // return baos.toByteArray();

    // } catch (Exception e) {
    // log.error("Error generating report: {}", e.getMessage());
    // return new byte[0];
    // }
    // }

    public byte[] generateReport() {
        try {
            List<Transaction> tranList = transactionRepository.findByStatusAndType();

            if (tranList.isEmpty()) {
                throw new BadRequestException("Không có giao dịch nào để thống kê!");
            }

            // ===== TẠO TÀI LIỆU PDF =====
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            Document document = new Document(PageSize.A4, 36, 36, 36, 36);
            PdfWriter.getInstance(document, baos);
            document.open();

            // ===== LOAD FONT CHUNG (DejaVuSans) =====
            InputStream fontStream = getClass().getResourceAsStream("/fonts/DejaVuSans.ttf");
            if (fontStream == null) {
                throw new RuntimeException("Không tìm thấy font DejaVuSans trong resources/fonts/");
            }
            byte[] fontBytes = fontStream.readAllBytes();
            BaseFont baseFont = BaseFont.createFont(
                    "DejaVuSans.ttf",
                    BaseFont.IDENTITY_H,
                    BaseFont.EMBEDDED,
                    true,
                    fontBytes,
                    null);

            // ===== CÁC KIỂU FONT =====
            Font fontHeader = new Font(baseFont, 16, Font.BOLD, BaseColor.BLACK);
            Font fontBold = new Font(baseFont, 11, Font.BOLD, BaseColor.BLACK);
            Font fontNormal = new Font(baseFont, 11, Font.NORMAL, BaseColor.BLACK);
            Font fontItalic = new Font(baseFont, 10, Font.ITALIC, BaseColor.GRAY);

            // ===== HEADER =====
            Paragraph title = new Paragraph("BÁO CÁO ĐỐI SOÁT GIAO DỊCH THANH TOÁN\n\n", fontHeader);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);

            Paragraph platformInfo = new Paragraph("NỀN TẢNG F-SOCIAL\n------------------------------\n\n", fontBold);
            platformInfo.setAlignment(Element.ALIGN_CENTER);
            document.add(platformInfo);

            Paragraph info = new Paragraph();
            info.setAlignment(Element.ALIGN_LEFT);

            // các dòng thông tin
            info.add(new Chunk("Ngày lập báo cáo: ", fontBold));
            info.add(new Chunk(new SimpleDateFormat("dd/MM/yyyy HH:mm").format(new Date()) + "\n", fontNormal));

            info.add(new Chunk("Tổng số giao dịch: ", fontBold));
            info.add(new Chunk(tranList.size() + "\n", fontNormal));

            info.add(new Chunk("Phương thức thanh toán: ", fontBold));
            info.add(new Chunk("Chuyển khoản ngân hàng\n", fontNormal));

            info.add(new Chunk("Ngân hàng thụ hưởng: ", fontBold));
            info.add(new Chunk("Vietcombank – STK 0123456789 – F-SOCIAL PLATFORM\n", fontNormal));

            info.add(new Chunk("Người lập báo cáo: ", fontBold));
            info.add(new Chunk("Hệ thống F-SOCIAL (tự động)\n\n", fontNormal));

            info.add(new Chunk("Ghi chú: ", fontBold));
            info.add(new Chunk(
                    "Báo cáo được tạo tự động từ hệ thống, dùng cho mục đích đối soát và thanh toán với ngân hàng.\n\n",
                    fontNormal));

            document.add(info);

            // ===== TABLE =====
            PdfPTable table = new PdfPTable(6);
            table.setWidthPercentage(100);
            table.setSpacingBefore(10f);
            table.setSpacingAfter(10f);
            table.setWidths(new float[] { 2f, 3f, 3f, 5f, 2.5f, 2.5f });

            // Header table
            Stream.of("Mã giao dịch", "Tên ngân hàng", "Số tài khoản", "Nội dung", "Số tiền", "Trạng thái")
                    .forEach(col -> {
                        PdfPCell headerCell = new PdfPCell(new Phrase(col, fontBold));
                        headerCell.setBackgroundColor(BaseColor.YELLOW);
                        headerCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                        headerCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
                        headerCell.setPadding(5);
                        table.addCell(headerCell);
                    });

            long total = 0;
            for (Transaction t : tranList) {
                table.addCell(new Phrase(String.valueOf(t.getId()), fontNormal));
                table.addCell(new Phrase(t.getAcount().getBankName(), fontNormal));
                table.addCell(new Phrase(t.getAcount().getBankNumber(), fontNormal));
                table.addCell(new Phrase("THANH TOÁN GIAO DỊCH TÀI LIỆU: " + t.getAcount().getUsername(), fontNormal));
                table.addCell(new Phrase(String.format("%,.0f", (double) t.getTotal()), fontNormal));
                table.addCell(new Phrase(t.getStatus(), fontNormal));
                total += t.getTotal();
            }

            // Hàng tổng cộng
            PdfPCell totalLabel = new PdfPCell(new Phrase("Tổng cộng", fontBold));
            totalLabel.setColspan(4);
            totalLabel.setHorizontalAlignment(Element.ALIGN_RIGHT);
            totalLabel.setBackgroundColor(BaseColor.LIGHT_GRAY);
            table.addCell(totalLabel);

            PdfPCell totalValue = new PdfPCell(new Phrase(String.format("%,.0f", (double) total), fontBold));
            totalValue.setColspan(2);
            totalValue.setHorizontalAlignment(Element.ALIGN_CENTER);
            totalValue.setBackgroundColor(BaseColor.LIGHT_GRAY);
            table.addCell(totalValue);

            document.add(table);

            // ===== FOOTER =====
            Paragraph footer = new Paragraph(
                    "\nBáo cáo được tạo tự động bởi hệ thống F-SOCIAL.\nCảm ơn bạn đã sử dụng dịch vụ!",
                    fontItalic);
            footer.setAlignment(Element.ALIGN_CENTER);
            document.add(footer);

            document.close();
            return baos.toByteArray();

        } catch (Exception e) {
            log.error("Error generating report: {}", e.getMessage(), e);
            return new byte[0];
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
        if (tranList == null || tranList.isEmpty()) {
        throw new BadRequestException("Hiện tại chưa có thống kê mới!");
        }

        for (Transaction object : transactionRepository.findByStatusAndType()) {

            Row row = sheet.createRow(rowNum++);
            row.createCell(0).setCellValue(object.getId());
            row.createCell(1).setCellValue(object.getAcount().getBankName());
            row.createCell(2).setCellValue(object.getAcount().getBankNumber());
            row.createCell(3).setCellValue("THANH TOAN GIAO DICH TAI LIEU:" + object.getAcount().getUsername());
            row.createCell(4).setCellValue(object.getTotal());
            row.createCell(5).setCellValue(object.getStatus());

            object.setType("Đã thống kê");
            transactionRepository.save(object);
        }

        response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        response.setHeader("Content-Disposition", "attachment; filename=object_data.xlsx");

        OutputStream outputStream = response.getOutputStream();
        workbook.write(outputStream);
        workbook.close();

        outputStream.flush();
        outputStream.close();

    }
}
