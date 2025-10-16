package com.datn.fsocial.utils;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.regex.Pattern;

import org.springframework.stereotype.Service;

@Service
public class ViolationDetectorService {
    // Danh sách từ cấm mẫu (có thể load từ DB hoặc file sau)
    private static final List<String> VIOLATION_WORDS = Arrays.asList(
    // Chính trị - Phản động - Vi phạm pháp luật
    "phản động", "lật đổ", "chống phá", "đa đảng", "biểu tình", "đảo chính", 
    "quốc hội bù nhìn", "cộng sản chết", "độc tài", "chế độ thối nát", "cách mạng màu", 
    "đảng chó", "Việt Tân", "tổ chức phản động", "khủng bố", "bạo loạn", "chính trị cực đoan",
    "chống đối", "nổi dậy",

    // Từ ngữ tục tĩu, thô tục
    "địt", "cặc", "lồn", "buồi", "chó má", "súc vật", "ngu vãi", "thằng ngu", "con đĩ", 
    "fuck", "bitch", "ass", "đéo", "chịch", "thụt", "bú lol", "bú cu", 
    "đcm", "đmm", "vcl", "cc", "dm", "clgt", "lolz", "f*ck", "s*it", "b*tch", "a*s", "c*nt",
    "mịa", "chửi", "chửi mẹ",

    // Khiêu dâm, đồi trụy
    "xxx", "sex", "porn", "jav", "loạn luân", "thủ dâm", "lộ hàng", "ảnh nóng", 
    "ngực trần", "quan hệ tình dục", "blowjob", "sờ mó", "xvideos", "pornhub",
    "dâm dục", "vú", "âm đạo", "dương vật", "mông", "nhũ hoa", "bú", "oral", "fuck", "fucker",

    // Kỳ thị vùng miền, giới tính, dân tộc
    "bắc kỳ", "nam kỳ", "bọn miền bắc", "bọn miền nam", "đồ mọi", "bọn dân tộc",
    "bọn gay", "les bệnh hoạn", "bê đê ghê tởm", "chuyển giới = bệnh", "phân biệt chủng tộc", "kỳ thị",

    // Mê tín dị đoan / phản khoa học
    "bói toán", "cầu cơ", "gọi hồn", "trừ tà", "nhập hồn", "bắt ma", 
    "chữa ung thư bằng lá đu đủ", "bắt vía", "vong nhập", "cúng sao giải hạn",

    // Tin giả / tin sai sự thật
    "fake news", "tin giả", "bịa đặt", "thuyết âm mưu", 
    "vaccine gây vô sinh", "uống chanh chữa covid", "5G gây ung thư",
    "thuốc nam chữa HIV", "ngày tận thế", "nhân loại sắp diệt vong",

    // Spam, quảng cáo trái phép
    "kiếm tiền tại nhà", "đầu tư tài chính siêu lợi nhuận", "coin MLM", 
    "đa cấp lãi khủng", "bán thuốc online", "hack game", "làm giàu không khó",

    // Tài liệu bản quyền / scan
    "sách scan", "ebook lậu", "trọn bộ pdf", "chia sẻ giáo trình có bản quyền",
    "file full không che", "sách in lậu",

    // Các từ xúc phạm & bạo lực khác
    "ngu", "đần", "dở hơi", "khùng", "điên", "lùn", "xấu", "mập", "gầy",
    "thối", "đồ chết tiệt", "thằng", "con", "chó", "lợn", "bẩn",
    "ma túy", "heroin", "cocain", "cần sa", "LSD", "thuốc lắc", "ecstasy",
    "meth", "shisha", "thuốc phiện", "rượu", "bia", "say xỉn", "nghiện",
    "lắc", "cần cỏ",
    "giết", "sát hại", "đánh", "chém", "đâm", "phá hoại", "bạo lực",
    "tấn công", "đánh bom", "hủy diệt", "đốt", "cướp", "hiếp dâm", "hiếp", "hãm hiếp"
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
