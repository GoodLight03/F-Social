package com.datn.fsocial.utils;

import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.datn.fsocial.model.response.ScanResponse;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class DocumentProcessorService {

    private final OcrService ocrService;
    private final PdfService pdfService;
    private final WordService wordService;
    private final ExcelService excelService;
    private final PowerPointService powerPointService;

    @Autowired
    private ViolationDetectorService violationDetectorService;

    public ScanResponse processFile(MultipartFile file) {
        File tempFile = null;
        try {
            String fileName = file.getOriginalFilename();
            if (fileName == null) {
                return new ScanResponse(false, "Invalid file name", null, null, 0,null);
            }

            String extension = getFileExtension(fileName).toLowerCase();
            if (extension.isEmpty()) {
                return new ScanResponse(false, "File must have an extension", null, null, 0,null);
            }

            tempFile = File.createTempFile("upload-", extension);
            file.transferTo(tempFile);

            String extractedText;
            int pageCount = 1;

            switch (extension) {
                // case ".jpg":
                // case ".jpeg":
                // case ".png":
                // case ".tiff":
                // case ".tif":
                // case ".bmp":
                // case ".gif":
                //     extractedText = ocrService.extractTextFromImage(tempFile);
                //     break;

                case ".pdf":
                    extractedText = pdfService.extractTextFromPdf(tempFile);
                    pageCount = pdfService.getPageCount(tempFile);
                    break;

                case ".docx":
                    extractedText = wordService.extractTextFromDocx(tempFile);
                    break;

                case ".doc":
                    extractedText = wordService.extractTextFromDoc(tempFile);
                    break;

                case ".xlsx":
                    extractedText = excelService.extractTextFromExcel(tempFile, true);
                    break;

                case ".xls":
                    extractedText = excelService.extractTextFromExcel(tempFile, false);
                    break;

                case ".pptx":
                    extractedText = powerPointService.extractTextFromPptx(tempFile);
                    break;

                case ".ppt":
                    extractedText = powerPointService.extractTextFromPpt(tempFile);
                    break;

                default:
                    return new ScanResponse(false, "Unsupported file type: " + extension, null, extension, 0,null);
            }
            List<String> violations = violationDetectorService.detectViolations(extractedText);
            return new ScanResponse(true, "File processed successfully", extractedText, extension, pageCount,violations);

        } catch (Exception e) {
            e.printStackTrace();
            return new ScanResponse(false, "Error processing file: " + e.getMessage(), null, null, 0,null);
        } finally {
            if (tempFile != null && tempFile.exists()) {
                tempFile.delete();
            }
        }
    }

    private String getFileExtension(String fileName) {
        int lastDot = fileName.lastIndexOf('.');
        return lastDot > 0 ? fileName.substring(lastDot) : "";
    }

}
