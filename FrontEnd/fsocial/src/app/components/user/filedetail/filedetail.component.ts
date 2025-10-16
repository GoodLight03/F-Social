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
import { FolderService } from '../../../services/fodel.service';
import { CollectionService } from '../../../services/collection.service';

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
    private notificationCallApiService: NotificationCallApiService,
    private folderService: FolderService,
    private collectionService: CollectionService
  ) {

  }

  ngOnInit(): void {
    this.id = this.route.snapshot.params['id'];
    this.getFileById();
    this.getListgetListFodel(this.storageService.getUser().id);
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

  // increaseQty(item: any) {
  //   if (item.selectedQty < item.quantity) {
  //     item.selectedQty++;
  //   }
  //   else {
  //     item.selectedQty = item.quantity; // chặn max
  //     return 
  //   }
  // }

  //  decreaseQty(item: any) {
  //   if (item.selectedQty > 1) {
  //     item.selectedQty--;
  //   }
  //   else {
  //     item.selectedQty = 1; // chặn min
  //   }
  // }

  increaseQty(item: any) {
    item.selectedQty = Number(item.selectedQty || 1);
    const max = Number(item.quantity || 1);

    if (item.selectedQty >= max) {
      setTimeout(() => alert('Đã đạt số lượng tối đa!'));
      item.selectedQty = max;
      return;
    } else {
      item.selectedQty++;
    }


  }

  decreaseQty(item: any) {
    if (!item.selectedQty) item.selectedQty = 1;

    if (item.selectedQty <= 1) {
      item.selectedQty = 1;
      return;
    }
    item.selectedQty--;
  }

  validateQty(item: any) {
    if (!item.selectedQty || item.selectedQty < 1) {
      item.selectedQty = 1;
    } else if (item.selectedQty > item.quantity) {
      alert('Số lượng vượt quá tồn kho!');
      item.selectedQty = item.quantity;
    }
  }




  addFo() {

  }

  onSubmit(form: any) {
    if (form.invalid) {
      this.notificationService.error('Điền đầy đủ và đúng định dạng thông tin')
      console.log("Form không hợp lệ");
      return;
    }


    this.register();

  }

  register() {
    this.collectionService.create(this.storageService.getUser().id, this.select, this.fileDetail.id).subscribe({
      next: res => {
        this.notificationService.success('Thêm thành công')
        this.displayForm = false;
        console.log(res);
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!')
      }
    })
  }

  addFac() {

    console.log(this.select);
    //this.select=idRoom;

    // if (this.select) {
    //   this.registerForm.idfac = this.select;
    //   console.log("Hello" + this.registerForm.idfac)
    // }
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

      // ---  Decode Base64 thành byte array ---
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);

      // ---  Tạo Blob ---
      const blob = new Blob([byteArray], { type: mimeType });

      // ---  Tạo link download ---
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      //link.download = fileName;
      link.download = '[TÀI LIỆU CHIA SẺ]'
      link.click();
      URL.revokeObjectURL(link.href);

    } catch (error) {
      console.error('Lỗi khi tải file:', error);
      alert('File không hợp lệ hoặc bị lỗi mã hóa.');
    }
  }

  getDefaultImage(stored: string): string {
    if (!stored) return 'assets/images/default.png';

    // --- Tách stored ra ---
    const parts = stored.split('::', 3);
    const fileName = parts[0] || '';
    const mimeType = parts[1] || '';

    // --- Nếu có MIME type, dùng map ---
    const mimeMap: Record<string, string> = {
      'application/pdf': 'assets/images/pdf.png',
      'application/msword': 'assets/images/doc.png',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'assets/images/doc.png',
      'application/vnd.ms-excel': 'assets/images/xls.png',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'assets/images/xls.png',
      'application/vnd.ms-powerpoint': 'assets/images/ppt.png',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'assets/images/ppt.png'
    };
    if (mimeType && mimeMap[mimeType]) return mimeMap[mimeType];

    // --- Nếu không có MIME, dùng extension từ fileName ---
    const extMatch = fileName.toLowerCase().match(/\.(pdf|docx?|xlsx?|pptx?)$/);
    if (extMatch) {
      const ext = extMatch[1];
      const extMap: Record<string, string> = {
        pdf: 'assets/images/pdf.png',
        doc: 'assets/images/doc.png',
        docx: 'assets/images/doc.png',
        xls: 'assets/images/xls.png',
        xlsx: 'assets/images/xls.png',
        ppt: 'assets/images/ppt.png',
        pptx: 'assets/images/ppt.png'
      };
      return extMap[ext] || 'assets/images/default.png';
    }

    // --- Fallback ---
    return 'assets/images/default.png';
  }

  showForm() {
    this.displayForm = true;
  }

  select = 0;
  listF: any;

  getListgetListFodel(id: number) {
    this.folderService.getListFoldernot(id).subscribe({
      next: res => {
        this.listF = res;
        console.log(res);
      }, error: err => {
        console.log(err);
      }
    })
  }

}
