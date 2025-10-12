package com.datn.fsocial.utils;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.regex.Pattern;

import org.springframework.stereotype.Service;

@Service
public class ViolationDetectorService {
    // ✅ Danh sách từ cấm mẫu (có thể load từ DB hoặc file sau)
    private static final List<String> VIOLATION_WORDS = Arrays.asList(
        "ngu", "đần", "dở hơi", "khùng", "điên", "lùn", "xấu", "mập", "gầy",
    "thối", "đồ chết tiệt", "thằng", "con", "chó", "lợn", "phân biệt chủng tộc",
    "kỳ thị", "đạo đức giả", "đĩ", "gái mại dâm", "ả", "bẩn",
    "ma túy", "heroin", "cocain", "cần sa", "cần sa tổng hợp", "LSD",
    "thuốc lắc", "ecstasy", "meth", "shisha", "hút", "thuốc phiện",
    "rượu", "bia", "say xỉn", "nghiện", "lắc", "cần cỏ",
    "fake news", "bịa đặt", "tin giả", "thuyết âm mưu", "chống phá",
    "khủng bố", "cực đoan", "bạo loạn", "nổi dậy", "chính trị cực đoan",
    "chống đối", "lật đổ",
    "chửi", "chửi mẹ", "địt", "lồn", "buồi", "cặc", "mịa", "chó",
    "đcm", "đmm", "lol", "clgt", "vcl", "cc", "dmm", "ccđ", "lolz",
    "f*ck", "s*it", "b*tch", "a*s", "c*nt","sex", "xxx", "porn", "khiêu dâm", "thủ dâm", "dâm dục", "loạn luân",
    "quan hệ tình dục", "vú", "âm đạo", "dương vật", "mông", "mông má",
    "nhũ hoa", "lồn", "cu", "cặc", "bú", "oral", "blowjob", "fuck", "fucker",
    "giết", "sát hại", "đánh", "chém", "đâm", "phá hoại", "khủng bố",
    "bạo lực", "tấn công", "đánh bom", "hủy diệt", "đốt", "cướp",
    "hiếp dâm", "hiếp", "hãm hiếp"  
    );

    public List<String> detectViolations(String text) {
        if (text == null || text.isEmpty()) return Collections.emptyList();

        List<String> foundViolations = new ArrayList<>();

        for (String badWord : VIOLATION_WORDS) {
            // Dùng regex để bắt cả chữ hoa / chữ thường và dạng tách biệt bằng ký tự đặc biệt
            Pattern pattern = Pattern.compile("\\b" + Pattern.quote(badWord) + "\\b", Pattern.CASE_INSENSITIVE);
            if (pattern.matcher(text).find()) {
                foundViolations.add(badWord);
            }
        }

        return foundViolations;
    }
}
