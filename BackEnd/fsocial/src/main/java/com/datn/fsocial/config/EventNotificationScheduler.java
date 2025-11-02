package com.datn.fsocial.config;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;
import java.util.TimeZone;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.datn.fsocial.entity.Notification;
import com.datn.fsocial.entity.Page;
import com.datn.fsocial.model.response.PageTypeDTO;
import com.datn.fsocial.repository.PageRepository;
import com.datn.fsocial.service.NotificationService;

@Component
@EnableScheduling
public class EventNotificationScheduler {
    @Autowired
    private PageRepository pageRepository;

    @Autowired
    private NotificationService notificationService;

    @Scheduled(fixedRate = 60000)
    public void checkUpcomingEvents() {
        Date now = new Date();
        List<Page> events = pageRepository.findTodayEvents();

        if (events.isEmpty()) {
            System.out.println("⏳ Không có sự kiện nào hôm nay.");
            return;
        }

        for (Page event : events) {
            if (event.getStartDate() == null || event.getStartTime() == null)
                continue;

            Date eventStart = mergeDateAndTime(event.getStartDate(), event.getStartTime());
            long diffMs = eventStart.getTime() - now.getTime();

            long diffMinutes = diffMs / 60000;
            // 1 tiếng = 3600000 ms
            if (diffMinutes == 60) {
                sendNotificationForEvent(event, eventStart);
            }else {
            // In ra log để mày dễ debug thời gian
            System.out.println("⏳ " + event.getName() + " còn " + diffMinutes + " phút nữa (chưa đến hoặc đã qua mốc 60p)");
        }
        }
    }

    /** Hàm gộp ngày + giờ thành một đối tượng Date duy nhất */
    private Date mergeDateAndTime(Date date, Date time) {
        Date merged = new Date(date.getTime());
        merged.setHours(time.getHours());
        merged.setMinutes(time.getMinutes());
        merged.setSeconds(time.getSeconds());
        return merged;
    }

    private void sendNotificationForEvent(Page event, Date eventStart) {
        SimpleDateFormat timeFormat = new SimpleDateFormat("HH:mm");
        timeFormat.setTimeZone(TimeZone.getTimeZone("Asia/Ho_Chi_Minh"));
        String formattedTime = timeFormat.format(eventStart);

        List<Page> participants = pageRepository.findProfilePagesByPageIdAndType(event.getId(), "THAM_GIA_EVENT");

        for (Page mem : participants) {
            Notification notification = new Notification();
            notification.setContent("Sự kiện sắp diễn ra/Sự kiện: " + event.getName() + " sắp diễn ra lúc " + formattedTime);
            notification.setType("SU_KIEN");
            notification.setTargetId(event.getId());

            notificationService.addNotification(mem.getAcount().getId(), notification);
            notificationService.tellingFuture(
                    String.valueOf(mem.getAcount().getId()),
                    "Bạn có sự kiện sắp diễn ra: " + event.getName());
        }

        System.out.println(" Đã gửi thông báo cho sự kiện: " + event.getName() + " lúc " + formattedTime);
    }

}
