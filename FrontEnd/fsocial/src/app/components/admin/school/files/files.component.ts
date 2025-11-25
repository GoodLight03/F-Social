import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { AcountService } from '../../../../services/acount.service';
import { StorangeService } from '../../../../services/storange.service';
import { Router } from '@angular/router';
import { NotificationService } from '../../../../services/notification.service';
import { PageService } from '../../../../services/page.service';
import { SearchService } from '../../../../services/search.service';
import { CommunitiService } from '../../../../services/communiti.service';
import { NotificationCallApiService } from '../../../../services/notificationcallapi.service';
import { RelationshipService } from '../../../../services/relationship.service';
import { DocumentScanService } from '../../../../services/document-scan.service';
import { FilesService } from '../../../../services/files.service';
import { ConfirmDialogService } from '../../../../services/dialog.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-files',
  templateUrl: './files.component.html',
  styleUrl: './files.component.css'
})
export class FilesComponent implements OnInit {
  onUpdate: boolean = false;

  keyword = '';

  lock = '';

  displayForm: boolean = false;

  countChat = 0;

  selectedType = ''

  listFile: any;
  selectedIds: number[] = [];

  isAllSelected = false;

  registerForm: any = {
    id: null,
    name: null,
    description: null,
    file: null,
    img: null,
    type: null,
    price: 0,
    note: null,
    quantity: 0,
    idAc: null,
  }

  constructor(
    private acountService: AcountService,
    private storageService: StorangeService,
    private router: Router,
    private notificationService: NotificationService,
    private pageservice: PageService,
    private searchService: SearchService,
    private communitiService: CommunitiService,
    private notificationCallApiService: NotificationCallApiService,
    private relationshipService: RelationshipService,
    private documentScanService: DocumentScanService,
    private fileservice: FilesService,
    private dialogService: ConfirmDialogService,
    private sanitizer: DomSanitizer

  ) {
  }
  ngOnInit(): void {
    this.getPage();

    this.searchService.keyword$.subscribe(keyword => {

      console.log('Search keyword for this child:', keyword);
    });

    this.searchService.submit$.subscribe(keyword => {

      console.log('Child component search submit:', keyword);
      this.getListgetListNOByKey(keyword);
    });

  }

  getPage() {
    this.fileservice.getListAllfile().subscribe({
      next: res => {
        console.log(res);
        this.listFile = res.reverse();
        //this.listFile = res;
        console.log(this.listFile);
      }, error: err => {
        console.log(err);
      }
    })
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'APPROVAL': return 'DUYỆT';
      case 'PENDING': return 'CHỜ';
      case 'REJECT': return 'TỪ CHỐI';
      default: return status;
    }
  }


  update(id: number, status: string): void {
    const action = status === 'APPROVAL' ? 'Duyệt' : 'Từ chối';
    this.fileservice.updateStatus(
      id, status
    ).subscribe({
      next: res => {
        this.notificationService.success('${action} thành công');
        this.displayForm = false;
        this.getPage(); // reload danh sách
      },
      error: err => {
        this.notificationService.error(
          err.error?.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!'
        );
      }
    });
  }


  confirmUpdate(category: any, status: string) {
    const action = status === 'APPROVAL' ? 'Duyệt' : 'Từ chối';

    this.dialogService.openDialog({
      title: 'Xác nhận',
      message: `Bạn có chắc muốn <b>${action}</b> tài liệu <b>${category.name}</b>?`,
      data: category.id
    }).subscribe(result => {
      if (result) {
        console.log(`${action} tài khoản với id:`, category.id);
        this.update(category.id, status);
      } else {
        console.log('Hủy thao tác');
      }
    });
  }

  getListgetListNOByKey(key: string) {
    console.log('Keyhi:' + key);
    if (!key || key.trim() === '') {
      console.log('Nha:' + key);
      this.getPage();
    } else {
      this.fileservice.getSearchAll(key).subscribe({
        next: res => {
          //this.listFile = res;
          this.listFile = res.reverse();
          console.log(res);
        }, error: err => {
          console.log(err);
        }
      })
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

  displayFile = false;
  safeFileUrl?: SafeResourceUrl;
  officeViewerUrl?: SafeResourceUrl;
  fileType: string | null = null;
  policyFileUrl: SafeResourceUrl | null = null;
  displayPolicy = false;

  viewFileFromStoredString(stored: string): void {
    try {
      if (!stored) {
        alert('Không có dữ liệu file để hiển thị.');
        return;
      }

      const parts = stored.split('::', 3);
      if (parts.length !== 3) {
        alert('Dữ liệu file không hợp lệ.');
        return;
      }

      const fileName = parts[0] || 'file.bin';
      const mimeType = parts[1] || 'application/octet-stream';
      const base64Data = parts[2];
      const ext = fileName.split('.').pop()?.toLowerCase();

      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: mimeType });
      const fileUrl = URL.createObjectURL(blob);

      // PDF thì hiển thị trực tiếp
      if (mimeType === 'application/pdf' || ext === 'pdf') {
        this.policyFileUrl = this.sanitizer.bypassSecurityTrustResourceUrl(fileUrl);
        this.displayPolicy = true;
        return;
      }

      //Các định dạng khác: không thể xem inline → tải về
      const link = document.createElement('a');
      link.href = fileUrl;
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(fileUrl);
      //alert('Định dạng này không hỗ trợ xem online, hệ thống đã tải về file.');

    } catch (error) {
      console.error('❌ Lỗi khi mở file:', error);
      alert('File không hợp lệ hoặc bị lỗi mã hóa.');
    }
  }



  private getMimeType(ext: string): string {
    const map: any = {
      doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      xls: 'application/vnd.ms-excel',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      ppt: 'application/vnd.ms-powerpoint',
      pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    };
    return map[ext] || 'application/octet-stream';
  }

  private base64ToBlob(base64: string, type: string): Blob {
    const byteChars = atob(base64);
    const byteNumbers = new Array(byteChars.length);
    for (let i = 0; i < byteChars.length; i++) {
      byteNumbers[i] = byteChars.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type });
  }

  getDefaultImage(stored: string): string {
    if (!stored) return 'assets/images/default.png';

    // --- 1️⃣ Tách stored ra ---
    const parts = stored.split('::', 3);
    const fileName = parts[0] || '';
    const mimeType = parts[1] || '';

    // --- 2️⃣ Nếu có MIME type, dùng map ---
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

    // --- 3️⃣ Nếu không có MIME, dùng extension từ fileName ---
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

    // --- 4️⃣ Fallback ---
    return 'assets/images/default.png';
  }

  delete(iddl: Number) {
    //const { id } = this.registerForm.id;
    this.fileservice.deleteFile(iddl).subscribe({
      next: res => {
        this.getPage();
        this.notificationService.success(res.message || 'Xóa thành công')
        //this.deleteForm = false;
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    })
  }

  deleteFac(category: any) {
    this.registerForm.id = category.id;
    this.dialogService.openDialog({
      title: 'Xác nhận',
      message: `Bạn có chắc muốn xóa <b>${category.name}</b>?`,
      data: category.id
    }).subscribe(result => {
      if (result) {
        console.log(' id:', category.id);
        this.delete(category.id);
      } else {
        console.log('Cancel khóa');
      }
    });
  }
}
