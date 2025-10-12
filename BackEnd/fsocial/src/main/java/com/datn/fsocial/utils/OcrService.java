package com.datn.fsocial.utils;

import net.sourceforge.tess4j.Tesseract;
import net.sourceforge.tess4j.TesseractException;
import org.springframework.stereotype.Service;

import java.io.File;

@Service
public class OcrService {
    
    private final Tesseract tesseract;
    
    public OcrService() {
        tesseract = new Tesseract();
        tesseract.setDatapath("/nix/store");
        tesseract.setLanguage("eng");
    }
    
    public String extractTextFromImage(File imageFile) throws TesseractException {
        return tesseract.doOCR(imageFile);
    }
}
