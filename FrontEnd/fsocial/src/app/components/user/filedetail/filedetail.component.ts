import { Component, OnInit } from '@angular/core';
import { StorangeService } from '../../../services/storange.service';
import { ChatService } from '../../../services/chat.service';
import { NotificationService } from '../../../services/notification.service';
import { SearchService } from '../../../services/search.service';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { PageService } from '../../../services/page.service';
import { ActivatedRoute, Router } from '@angular/router';
import { RelationshipService } from '../../../services/relationship.service';
import { NotificationCallApiService } from '../../../services/notificationcallapi.service';
import { FilesService } from '../../../services/files.service';

@Component({
  selector: 'app-filedetail',
  templateUrl: './filedetail.component.html',
  styleUrl: './filedetail.component.css'
})
export class FiledetailComponent implements OnInit {

  fileDetail: any;

  id: number = 0;

  displayForm: boolean = false;

  activeTab: string = 'description';

  constructor(private storageService: StorangeService,
    private chatService: ChatService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
    , private storangeService: StorangeService
    , private pageservice: PageService
    , private router: Router,
    private route: ActivatedRoute,
    private fileService: FilesService,
    private notificationCallApiService: NotificationCallApiService
  ) {

  }

  ngOnInit(): void {
    this.id = this.route.snapshot.params['id'];
    this.getFileById();
  }

  getFileById() {
    this.fileService.getFileId(this.id).subscribe({
      next: res => {
        this.fileDetail = res;
        console.log("XinCheo:" + this.fileDetail.file);
      }, error: err => {
        console.log(err);
      }
    })
  }

  increaseQty(item: any) {
    if (item.selectedQty < item.quantity) {
      item.selectedQty++;
    }
  }



  decreaseQty(item: any) {
    if (item.selectedQty > 1) {
      item.selectedQty--;
    }
  }
  getTimeAgo(date: string | Date): string {
    const now = new Date();
    const time = new Date(date);
    const diffMs = now.getTime() - time.getTime();

    const seconds = Math.floor(diffMs / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) return 'Vừa xong';
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    if (days === 1) return 'Hôm qua';
    if (days < 7) return `${days} ngày trước`;

    // Nếu quá lâu thì trả về định dạng ngày/tháng
    return time.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
  }

  downloadFileFromStoredString(stored: string): void {
    try {
      if (!stored) {
        alert('Không có dữ liệu file để tải xuống.');
        return;
      }

      // --- 1️⃣ Tách fileName, MIME type, Base64 ---
      const parts = stored.split('::', 3);
      if (parts.length !== 3) {
        alert('Dữ liệu file không hợp lệ.');
        return;
      }

      const fileName = parts[0] || 'file.bin';
      const mimeType = parts[1] || 'application/octet-stream';
      const base64Data = parts[2];

      // --- 2️⃣ Decode Base64 thành byte array ---
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);

      // --- 3️⃣ Tạo Blob ---
      const blob = new Blob([byteArray], { type: mimeType });

      // --- 4️⃣ Tạo link download ---
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      //link.download = fileName;
      link.download = '[TÀI LIỆU CHIA SẺ]'
      link.click();
      URL.revokeObjectURL(link.href);

    } catch (error) {
      console.error('❌ Lỗi khi tải file:', error);
      alert('File không hợp lệ hoặc bị lỗi mã hóa.');
    }
  }

}
