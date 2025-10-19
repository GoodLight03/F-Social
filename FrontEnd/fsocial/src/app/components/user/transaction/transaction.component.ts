import { Component, OnInit } from '@angular/core';
import { StorangeService } from '../../../services/storange.service';
import { NotificationService } from '../../../services/notification.service';
import { SearchService } from '../../../services/search.service';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { FolderService } from '../../../services/fodel.service';
import { CollectionService } from '../../../services/collection.service';
import { ActivatedRoute, Router } from '@angular/router';
import { TransactionService } from '../../../services/transaction.service';

@Component({
  selector: 'app-transaction',
  templateUrl: './transaction.component.html',
  styleUrl: './transaction.component.css'
})
export class TransactionComponent implements OnInit {

  listColect: any;
  id: number = 0;
  selectF = '';

  constructor(private storageService: StorangeService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
    , private folderService: FolderService,
    private collectionService: CollectionService
    , private route: ActivatedRoute,
    private router: Router,
    private transactionService: TransactionService
  ) { }
  ngOnInit(): void {
    this.id = this.route.snapshot.params['id'];

    this.getListgetListFodel(this.id);

  }

  getListgetListFodel(id: number) {
    this.collectionService.getTransactionACId(id).subscribe({
      next: res => {
        this.listColect = res;
        console.log(res);
      }, error: err => {
        console.log(err);
      }
    })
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

  update(category: any) {


      this.collectionService.updateDone(category.id, this.selectF).subscribe({
        next: res => {
          this.notificationService.success('Cập nhật thành công')

          this.getListgetListFodel(this.id);
          console.log(res);
        }, error: err => {
          this.getListgetListFodel(this.id);
          this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!')
          
        }
      })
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

  }