import { NotificationCallApiService } from './../../../services/notificationcallapi.service';
import { Component, ElementRef, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from "@angular/router";
import { filter, Observable } from 'rxjs';
import { AuthService } from '../../../services/auth.service';
import { StorangeService } from '../../../services/storange.service';
import { MessageService } from 'primeng/api';
import { NotificationService } from '../../../services/notification.service';
import { AcountService } from '../../../services/acount.service';
import { PageService } from '../../../services/page.service';
import { SearchService } from '../../../services/search.service';
import { CommunitiService } from '../../../services/communiti.service';
import { Conversation } from '../../../models/conversation';
import { User } from '../../../models/user';
import { RelationshipService } from '../../../services/relationship.service';
import { CommonModule, NgFor } from '@angular/common';
import { ScanResponse } from '../../../models/scan-response.interface';
import { DocumentScanService } from '../../../services/document-scan.service';
import { FilesService } from '../../../services/files.service';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { CollectionService } from '../../../services/collection.service';


@Component({
  selector: 'app-file',
  templateUrl: './file.component.html',
  styleUrl: './file.component.css'
})
export class FileComponent implements OnInit {

  namePattern = /^[^<>*%$#@!&+=?'";\[\]\(\)\^]+$/;

  dialogStyles = {
    position: 'fixed',
    top: '0',
    left: '0',
    width: '100%',
    height: '100%',
    background: 'rgba(0,0,0,0.4)',
    'backdrop-filter': 'blur(3px)',
    'z-index': '999',
    display: 'flex',
    'align-items': 'center',
    'justify-content': 'center'
  };

  onUpdate: boolean = false;

  keyword = '';

  displayForm: boolean = false;

  displayCollect: boolean = false;

  countChat = 0;

  selectedType = ''

  listFile: any;
  selectedIds: number[] = [];

  isAllSelected = false;

  listColectTran: any;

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
    private messageService: MessageService,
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
    private collectionService: CollectionService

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

  getStatusLabel(status: string): string {
    switch (status) {
      case 'APPROVAL': return 'DUYỆT';
      case 'PENDING': return 'CHỜ';
      case 'REJECT': return 'TỪ CHỐI';
      default: return status;
    }
  }
  
  selectF='';

  updateTran(cate: any) {
    this.collectionService.updateDone(cate.id, this.selectF).subscribe({
      next: res => {
        this.notificationService.success('Cập nhật thành công')

        this.onTran(this.idTran);
        console.log(res);
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!')
      }
    })
  }


idTran=0;

onTran(id: number) {
  this.idTran=id;
  this.collectionService.getTransactionFileId(id).subscribe({
    next: res => {
      this.listColectTran = res;
      this.displayCollect = true;
      console.log(res);
    }, error: err => {
      console.log(err);
    }
  })
}

getPage() {
  this.fileservice.getFileIdAcount(this.storageService.getUser().id).subscribe({
    next: res => {
      console.log(res);
      //this.listFile = res;
      this.listFile = res.reverse();
      console.log(this.listFile);
    }, error: err => {
      console.log(err);
    }
  })
}

addType() {
  if (this.selectedType) {
    this.registerForm.type = this.selectedType;
    console.log(this.registerForm.type);
  }
}

create(): void {
  const {
    name,
    description,
    file,
    img,
    type,
    price,
    note,
    quantity
  } = this.registerForm;

  console.log(this.registerForm);

  this.fileservice.createFile(
    name,
    description,
    file,
    img,
    type,
    price,
    note,
    quantity,
    this.storageService.getUser().id
  ).subscribe({
    next: res => {
      this.notificationService.success('Đăng ký thành công');
      this.displayForm = false;
      this.getPage(); // giữ nguyên hàm của bạn
    },
    error: err => {
      this.notificationService.error(
        err.error?.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!'
      );
    }
  });
}

update(): void {
  const {
    id,       // id của bản ghi cần update
    name,
    description,
    file,
    img,
    type,
    price,
    note,
    quantity,
  } = this.registerForm;


  console.log('Updating record:', this.registerForm);

  this.fileservice.updateFile(
    id,       // id đầu tiên để service biết update record nào
    name,
    description,
    file,
    img,
    type,
    price,
    note,
    quantity,
    this.storageService.getUser().id
  ).subscribe({
    next: res => {
      this.notificationService.success('Cập nhật thành công');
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



showForm() {
  this.displayForm = true;
  this.registerForm = {
    name: null,
    description: null,
    file: null,
    img: null,
    type: null,
    price: 0,
    note: null,
    quantity: 0,
    idAc: null,
  };
  this.selectedType = '';
  this.fileName = '';
  this.showFileInfo = false;
  this.showError = false;
  this.showResult = false;
  this.showSuccess = false;
}

onSubmit(form: any) {
  if (form.invalid) {
    console.log("Form không hợp lệ");
    return;
  }

  const file = this.registerForm.file;

  if (!file) {
    this.doCreateOrUpdate();
    return;
  }

  // Nếu file đã scan và chưa đổi => gửi luôn
  if (this.fileScanResult && this.scannedFile === file) {
    this.doCreateOrUpdate();
  } else {
    // Scan trước khi gửi
    this.scanDocumentF(this.registerForm.file).subscribe({
      next: () => {
        this.scannedFile = file; // lưu file đã scan
        this.doCreateOrUpdate(); // chỉ gọi khi scan thành công
      },
      error: err => {
        console.warn('Scan thất bại, không gửi form:', err);
        // Người dùng phải sửa file trước khi submit
      }
    });
  }

  // if (this.onUpdate) {
  //   this.update();
  // } else {
  //   this.create();
  // }
}

  private doCreateOrUpdate() {
  if (this.onUpdate) {
    this.update();
  } else {
    this.create();
  }
}

@ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

removeFile(): void {
  // Xóa file khỏi form
  this.registerForm.file = null;

  // Reset trạng thái scan
  this.scannedFile = null;
  this.fileScanResult = null;
  this.showResult = false;
  this.showSuccess = false;
  this.showError = false;
  this.fileName = '';
  this.showFileInfo = false;

  if(this.fileInput) {
  this.fileInput.nativeElement.value = '';
}

    // Reset input file HTML nếu muốn
    // const input = document.querySelector<HTMLInputElement>('input[name="file"]');
    // if (input) {
    //   input.value = '';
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


isSelected(id: number): boolean {
  return this.selectedIds.includes(id);
}

toggleSelection(id: number, event: any) {
  if (event.target.checked) {
    this.selectedIds.push(id);
  } else {
    this.selectedIds = this.selectedIds.filter((i) => i !== id);
  }
  console.log(this.selectedIds);
}

deleteSelected(id: number) {
  this.fileservice.deleteFile(id).subscribe({
    next: () => {
      this.notificationService.success('Đã xóa thông báo thành công');
    },
  });
}

markAsRead(status: string) {
  this.notificationCallApiService.updateNotificationsList(this.selectedIds, status).subscribe({
    next: () => {
      this.notificationService.success('Đã cập nhật thành công');
      this.getPage();
      this.selectedIds = [];
    },
  });
}

toggleSelectAll() {
  if (this.isAllSelected) {

    this.selectedIds = [];
    this.isAllSelected = false;
  } else {

    this.selectedIds = this.listFile.map((n: any) => n.id);
    this.isAllSelected = true;
  }
}

getListgetListNOByKey(key: string) {
  console.log('Keyhi:' + key);
  if (!key || key.trim() === '') {
    console.log('Nha:' + key);
    this.getPage();
  } else {
    this.fileservice.getSearchMy(key, this.storageService.getUser().id).subscribe({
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

delete (iddl: Number) {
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

onFileSelectedI(event: any): void {
  const input = event.target as HTMLInputElement;
  this.imgError = null; // reset lỗi

  if(input.files && input.files.length > 0) {
  const file = input.files[0];

  if (!file.type.startsWith('image/')) {
    this.imgError = 'Vui lòng chọn file ảnh hợp lệ!';
    this.registerForm.img = null;
    return;
  }

  this.registerForm.img = file;
}
    //this.registerForm.img = event.target.files[0];
  }

onUpdateForm(category: any) {
  this.onUpdate = true;
  this.displayForm = true;

  this.registerForm.id = category.id;       // id để update
  this.registerForm.name = category.name || null;
  this.registerForm.description = category.description || null;
  //this.registerForm.file = category.file || null;
  //this.registerForm.img = category.img || null;
  this.registerForm.type = category.type || null;
  this.registerForm.price = category.price || 0;
  this.registerForm.note = category.note || null;
  this.registerForm.quantity = category.quantity || 0;

  this.selectedType = category.type || "";
}

imgError: string | null = null;
fileScanResult: ScanResponse | null = null;
scannedFile: File | null = null;

selectedFile: File | null = null;
fileName = '';
loading = false;
error = '';
result = '';
showFileInfo = false;
showError = false;
showResult = false;
successMessage = '';
showSuccess = false;

onFileSelected(event: Event): void {
  const input = event.target as HTMLInputElement;
  if(input.files && input.files.length > 0) {
  const file = input.files[0];

  // Lưu file vào registerForm
  this.registerForm.file = file;
  this.handleFileSelect(input.files[0]);
}
  }

onDrop(event: DragEvent): void {
  event.preventDefault();
  event.stopPropagation();
  const uploadArea = event.currentTarget as HTMLElement;
  uploadArea.classList.remove('dragover');

  if(event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
  this.handleFileSelect(event.dataTransfer.files[0]);
}
  }

onDragOver(event: DragEvent): void {
  event.preventDefault();
  event.stopPropagation();
  const uploadArea = event.currentTarget as HTMLElement;
  uploadArea.classList.add('dragover');
}

onDragLeave(event: DragEvent): void {
  event.preventDefault();
  event.stopPropagation();
  const uploadArea = event.currentTarget as HTMLElement;
  uploadArea.classList.remove('dragover');
}

triggerFileInput(fileInput: HTMLInputElement): void {
  fileInput.click();
}

handleFileSelect(file: File): void {
  this.selectedFile = file;
  this.fileName = `📎 ${file.name} (${this.formatFileSize(file.size)})`;
  console.log(this.fileName);
  this.showFileInfo = true;
  this.showError = false;
  this.showResult = false;
}

formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

scanDocument(): void {
  if(!this.selectedFile) return;

  this.loading = true;
  this.showError = false;
  this.showResult = false;
  this.showSuccess = false;

  this.documentScanService.scanDocument(this.selectedFile).subscribe({
    next: (data: ScanResponse) => {
      this.loading = false;
      if (data.success) {
        this.result = data.extractedText || 'Không tìm thấy nội dung văn bản trong file.';
        this.showResult = true;


        // 🆕 Nếu có danh sách từ vi phạm
        if (data.violations && data.violations.length > 0) {
          this.showErrorMessage(
            `⚠️ Phát hiện ${data.violations.length} từ ngữ vi phạm: ${data.violations.join(', ')}`
          );
        } else {
          this.showSuccessMessage('Nội dung hợp lệ, không có từ vi phạm.');
          this.fileScanResult = data;
          this.scannedFile = this.selectedFile;
        }

      } else {
        this.showResult = false;
        this.showErrorMessage(data.message || 'Có lỗi xảy ra khi xử lý file.');
      }
    },
    error: (err) => {
      this.loading = false;
      this.showErrorMessage('Không thể kết nối đến server. Vui lòng thử lại sau.');
      console.error('Error:', err);
    }
  });
}

displayPolicy = false;

openPolicy() {
  this.displayPolicy = true;
}

scanDocumentF(file: File): Observable < ScanResponse > {
  this.loading = true;
  this.showError = false;
  this.showResult = false;
  this.showSuccess = false;

  return new Observable(observer => {
    this.documentScanService.scanDocument(file).subscribe({
      next: (data: ScanResponse) => {
        this.loading = false;

        if (data.success) {
          this.result = data.extractedText || 'Không tìm thấy nội dung văn bản trong file.';
          this.showResult = true;

          if (data.violations && data.violations.length > 0) {
            this.showErrorMessage(
              `⚠️ Phát hiện ${data.violations.length} từ ngữ vi phạm: ${data.violations.join(', ')}`
            );
            observer.error('File chứa từ vi phạm');
          } else {
            this.showSuccessMessage('Nội dung hợp lệ, không có từ vi phạm.');
            this.fileScanResult = data; // lưu trạng thái scan thành công
            observer.next(data);
            observer.complete();
          }
        } else {
          this.showResult = false;
          this.showErrorMessage(data.message || 'Có lỗi xảy ra khi xử lý file.');
          observer.error(data.message);
        }
      },
      error: err => {
        this.loading = false;
        this.showErrorMessage('Không thể kết nối đến server. Vui lòng thử lại sau.');
        console.error('Error:', err);
        observer.error(err);
      }
    });
  });
}


showErrorMessage(message: string): void {
  this.error = '❌ ' + message;
  this.showError = true;
}

showSuccessMessage(message: string): void {
  this.successMessage = '✅ ' + message;
  this.showSuccess = true;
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

}
