package com.datn.fsocial.service.impl;

import java.io.ByteArrayOutputStream;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Stream;

import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFRun;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.lang.Contract;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Collection;
import com.datn.fsocial.entity.Comment;
import com.datn.fsocial.entity.Notification;
import com.datn.fsocial.entity.Page;
import com.datn.fsocial.entity.Post;
import com.datn.fsocial.entity.Transaction;
import com.datn.fsocial.model.exception.BadRequestException;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.CollectionRepository;
import com.datn.fsocial.repository.CommentRepository;
import com.datn.fsocial.repository.FilesRepository;
import com.datn.fsocial.repository.InteractionRepository;
import com.datn.fsocial.repository.PageRepository;
import com.datn.fsocial.repository.PostRepository;
import com.datn.fsocial.repository.ReactionRepository;
import com.datn.fsocial.repository.ReplyRepository;
import com.datn.fsocial.repository.TransactionRepository;
import com.datn.fsocial.service.NotificationService;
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

import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellType;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

@Service
@Slf4j
public class TransactionServiceImpl implements TransactionService {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private AcountRepository acountRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private FilesRepository filesRepository;

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private PageRepository pageRepository;

    @Autowired
    private CollectionRepository collectionRepository;

    @Autowired
    private ReactionRepository reactionRepository;

    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private ReplyRepository replyRepository;

    @Autowired
    private AcountRepository accountRepository;
    @Autowired
    private InteractionRepository interactionRepository;

    @Override
    public Transaction createTransaction(Long idFac, Transaction transition) {
        Collection collect = collectionRepository.findById(idFac)
                .orElseThrow(() -> new RuntimeException("Bộ sưu tập không tồn tại! "));

        transition.setCollection(collect);
        transition.setContent("GIAO DỊCH TỪ:" + collect.getFolder().getAcount().getUsername());
        transition.setStatus("Đã thanh toán");
        transition.setType("Chưa thống kê");

        return transactionRepository.save(transition);
    }

    @Override
    public Transaction updateTransaction(Long idAC, String status) {
        Transaction transaction = transactionRepository.existsByCollect(idAC);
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

            info.add(new Chunk("Ngân hàng chuyển khoản: ", fontBold));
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
                table.addCell(new Phrase(t.getCollection().getFolder().getAcount().getBankName(), fontNormal));
                table.addCell(new Phrase(t.getCollection().getFolder().getAcount().getBankNumber(), fontNormal));
                table.addCell(new Phrase(t.getContent(), fontNormal));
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
    public void importTransactionsFromExcel(MultipartFile file) {
        try (Workbook workbook = new XSSFWorkbook(file.getInputStream())) {
            Sheet sheet = workbook.getSheetAt(0);

            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null)
                    continue;

                Cell idCell = row.getCell(0);
                if (idCell == null || idCell.getCellType() != CellType.NUMERIC)
                    continue;

                long transactionId = (long) idCell.getNumericCellValue();

                Cell statusCell = row.getCell(5);
                if (statusCell == null)
                    continue;

                String trangThai = statusCell.getStringCellValue().trim();

                Optional<Transaction> optionalTransaction = transactionRepository.findById(transactionId);
                if (optionalTransaction.isPresent()) {
                    Transaction transaction = optionalTransaction.get();
                    Notification notification = new Notification();
                    if ("THÀNH CÔNG".equalsIgnoreCase(trangThai)) {

                        notification.setContent(
                                "Giao dịch thành công từ hệ thống/Hệ thống đã thanh toán giao dịch tới bạn!");
                        notification.setType("GIAO_DICH");

                        notificationService.tellingFuture(
                                String.valueOf(transaction.getCollection().getFolder().getAcount().getId()),
                                "Bạn có 1 giao dịch thành công");

                        transaction.setStatus("THÀNH CÔNG");
                    } else if ("THẤT BẠI".equalsIgnoreCase(trangThai)) {

                        notification.setContent(
                                "Giao dịch thất bại/Bạn vui lòng kiếm tra thông tin ngân để được thanh toán trong đợt thanh toán tiếp theo!");
                        notification.setType("GIAO_DICH");

                        notificationService.tellingFuture(
                                String.valueOf(transaction.getCollection().getFolder().getAcount().getId()),
                                "Bạn có 1 giao dịch thất bại");

                        transaction.setType("Chưa thống kê");
                    } else {
                        throw new BadRequestException("Trạng thái không hợp lệ ở dòng " + (i + 1));
                    }
                    notificationService.addNotification(transaction.getCollection().getFolder().getAcount().getId(),
                            notification);

                    transactionRepository.save(transaction);
                }
            }
        } catch (IOException e) {
            throw new BadRequestException("Lỗi khi xử lý file Excel: " + e.getMessage());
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
            row.createCell(1).setCellValue(object.getCollection().getFolder().getAcount().getBankName());
            row.createCell(2).setCellValue(object.getCollection().getFolder().getAcount().getBankNumber());
            row.createCell(3).setCellValue(
                    "THANH TOAN GIAO DICH TAI LIEU:" + object.getCollection().getFolder().getAcount().getUsername());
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

    @Override
    public Map<String, Object> getReportAdmin() {
        Map<String, Object> map = new HashMap<>();

        // File: loại PENDING
        long pendingFiles = filesRepository.findAll().stream()
                .filter(f -> f.getStatus() != null && "PENDING".equalsIgnoreCase(f.getStatus().trim()))
                .count();
        map.put("file", pendingFiles);

        // Post: loại CHO_DUYET và page.type = FORUM
        long waitingPosts = postRepository.findPendingPostsByPage_NameAndStatus("CHO_DUYET", "FORUM").size();
        map.put("post", waitingPosts);

        map.put("react",getGlobalStatistic());

        // Money: tổng tất cả giao dịch
        List<Transaction> transactions = transactionRepository.findAll();

        double totalMoney = transactions.stream()
                .mapToDouble(t -> t.getTotal() != null ? t.getTotal() : 0)
                .sum();

        // successMoney: tổng các giao dịch THÀNH CÔNG
        double successMoney = transactions.stream()
                .filter(t -> "THÀNH CÔNG".equalsIgnoreCase(t.getStatus()))
                .mapToDouble(t -> t.getTotal() != null ? t.getTotal() : 0)
                .sum();

        map.put("money", totalMoney);
        map.put("successMoney", successMoney);

        List<Object[]> monthlyData = transactionRepository.getTotalByMonthAndYear();
        List<Map<String, Object>> monthList = new ArrayList<>();

        for (Object[] row : monthlyData) {
            Map<String, Object> obj = new HashMap<>();
            obj.put("month", row[0]);
            obj.put("year", row[1]);
            obj.put("total", row[2]);
            monthList.add(obj);
        }

        map.put("monthlyRevenue", monthList);

        return map;
    }

    @Override
    public Map<String, Object> getReportPage(Long idP) {
        Page pg = pageRepository.findById(idP).get();

        Map<String, Object> map = new HashMap<>();
        map.put("posts", postRepository.countPostByPageId(idP));
        map.put("comment", commentRepository.countCommentByPageId(idP) + replyRepository.countReplyByPageId(idP));
        map.put("love", reactionRepository.countByPageId(idP));
        if (pg.getType().equals("GROUP")) {
            map.put("mem", pageRepository.findProfilePagesByPageIdAndType(idP, "CHO_DUYET_NHOM").size());
            map.put("post", postRepository.findByStatusAndPageOrderByCreateTimeDesc("CHO_DUYET", pg).size());
        } else {
            map.put("mem", pageRepository.findProfilePagesByPageIdAndType(idP, "THEO_DOI_PAGE").size());
            map.put("post", postRepository.findPublicPosts(idP).size());
        }

        map.put("react", calculateInteractionRatePage(idP));
        return map;
    }

    Double calculateInteractionRatePage(Long pageId) {

        List<Post> posts = postRepository.findAll()
                .stream()
                .filter(p -> p.getPage() != null && p.getPage().getId() == pageId)
                .toList();

        long totalPosts = posts.size();
        if (totalPosts == 0) {
            return 0.0;
        }

        long postsWithInteraction = posts.stream()
                .filter(p -> {
                    long reactions = p.getReactions() != null ? p.getReactions().size() : 0;
                    long comments = p.getComments() != null ? p.getComments().size() : 0;
                    long replies = 0;
                    if (p.getComments() != null) {
                        for (Comment c : p.getComments()) {
                            if (c.getReplies() != null) {
                                replies += c.getReplies().size();
                            }
                        }
                    }
                    return (reactions + comments + replies) > 0;
                })
                .count();

        double rate = ((double) postsWithInteraction / totalPosts) * 100;

        return rate;
    }

    public Double getGlobalStatistic() {
        long totalAccounts = accountRepository.findAll().size();
        long totalPosts = postRepository.findAll().size();
        long totalReactions = reactionRepository.findAll().size();
        long totalComments = commentRepository.findAll().size();
        long totalReplies = replyRepository.findAll().size();
        long totalInteractions = interactionRepository.findAll().size();

        double interactionRateGlobal = 0;

        if (totalAccounts > 0 && totalPosts > 0) {
            long totalInteractionAll = totalReactions + totalComments + totalReplies + totalInteractions;

            interactionRateGlobal = (double) totalInteractionAll / (totalAccounts * totalPosts) * 100;
        }

        return interactionRateGlobal;

    }
}
