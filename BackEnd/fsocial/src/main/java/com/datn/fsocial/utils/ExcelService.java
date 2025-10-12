package com.datn.fsocial.utils;

import org.apache.poi.hssf.usermodel.HSSFWorkbook;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;

@Service
public class ExcelService {
    
    public String extractTextFromExcel(File excelFile, boolean isXlsx) throws IOException {
        StringBuilder text = new StringBuilder();
        
        try (FileInputStream fis = new FileInputStream(excelFile)) {
            Workbook workbook = isXlsx ? new XSSFWorkbook(fis) : new HSSFWorkbook(fis);
            
            for (int i = 0; i < workbook.getNumberOfSheets(); i++) {
                Sheet sheet = workbook.getSheetAt(i);
                text.append("Sheet: ").append(sheet.getSheetName()).append("\n");
                
                for (Row row : sheet) {
                    for (Cell cell : row) {
                        switch (cell.getCellType()) {
                            case STRING:
                                text.append(cell.getStringCellValue());
                                break;
                            case NUMERIC:
                                if (DateUtil.isCellDateFormatted(cell)) {
                                    text.append(cell.getDateCellValue());
                                } else {
                                    text.append(cell.getNumericCellValue());
                                }
                                break;
                            case BOOLEAN:
                                text.append(cell.getBooleanCellValue());
                                break;
                            case FORMULA:
                                text.append(cell.getCellFormula());
                                break;
                            default:
                                break;
                        }
                        text.append("\t");
                    }
                    text.append("\n");
                }
                text.append("\n");
            }
            
            workbook.close();
        }
        
        return text.toString();
    }
}
