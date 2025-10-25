import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { StorangeService } from '../../../../services/storange.service';
import { FacultyService } from '../../../../services/faculty.service';
import { NotificationService } from '../../../../services/notification.service';
import { SearchService } from '../../../../services/search.service';
import { ConfirmDialogService } from '../../../../services/dialog.service';
import { TransactionService } from '../../../../services/transaction.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-transactions',
  templateUrl: './transactions.component.html',
  styleUrl: './transactions.component.css'
})
export class TransactionsComponent implements OnInit {

  listTran: any;

  constructor(private storageService: StorangeService,
    // private messageService: MessageService, 
    // private router: Router
    // ,private chatService: ChatfinalService
    private transaction: TransactionService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
  ) { }

  ngOnInit(): void {
    this.getListgetLististgetListClass();

    this.searchService.keyword$.subscribe(keyword => {

      console.log('Search keyword for this child:', keyword);
    });

    this.searchService.submit$.subscribe(keyword => {

      console.log('Child component search submit:', keyword);
      this.getListgetListListClassByKey(keyword);
    });
  }

  canDoisoat: boolean = false;
  getListgetLististgetListClass() {
    this.transaction.getListAllTran().subscribe({
      next: res => {
        this.listTran = res;

        const countUnstat = this.listTran.filter((t: any) => t.type === 'Chưa thống kê' && (t.status === 'HOÀN' || t.status === 'NHẬN')).length;

        console.log("Số giao dịch chưa thống kê:", countUnstat);
        this.canDoisoat = countUnstat > 0;

        console.log(res);
      }, error: err => {
        console.log(err);
      }
    })
  }

  selectedFile: File | null = null;
  message: string = '';
  messagev: string = '';

  @ViewChild('fileInput') fileInput!: ElementRef;
  
  onFileSelected(event: any) {
    const file = event.target.files[0];

    this.selectedFile = event.target.files[0];

    if (file) {
      this.selectedFile = file;
      this.messagev = `📄 Bạn đã chọn file: ${file.name}`;
      this.message = '';
    } else {
      this.selectedFile = null;
      this.messagev = '';
      this.message = '';
    }
  }

  viewUpdateF: boolean = false;
  viewUpdate() {
    this.viewUpdateF = true;
  }

  onUpload() {
    if (!this.selectedFile) {
      this.message = 'Vui lòng chọn một file Excel!';
      setTimeout(() => {
        this.message = '';
      }, 1000);

      return;
    }

    this.transaction.importExcel(this.selectedFile).subscribe({
      next: (res) => {
        //this.message = 'Tải file và cập nhật thành công!';
        this.viewUpdateF = false;
        this.selectedFile = null;
        this.notificationService.success('Tải file và cập nhật thành công!');
        this.getListgetLististgetListClass();

         this.fileInput.nativeElement.value = '';
      },
      error: err => {
        console.error(err);
        this.selectedFile = null;
        //this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
        this.notificationService.error(this.extractServerMessage(err));
        this.message = 'Đã xảy ra lỗi khi tải file.';
         this.messagev = '';

         this.fileInput.nativeElement.value = '';
      }
    });
  }

  private extractServerMessage(err: HttpErrorResponse): string {
    if (!err || !err.error) return 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!';
    if (typeof err.error === 'object') return err.error.message || JSON.stringify(err.error);
    try {
      const parsed = JSON.parse(err.error);
      return parsed.message || err.error;
    } catch {
      return err.error; // plain text
    }
  }

  getListgetListListClassByKey(key: String) {
    console.log('Keyhi:' + key);
    if (!key || key.trim() === '') {
      console.log('Nha:' + key);
      this.getListgetLististgetListClass();
    } else {
      this.transaction.getListClassroomAllByKey(key).subscribe({
        next: res => {
          this.listTran = res;
          console.log(res);
        }, error: err => {
          console.log(err);
        }
      })
    }

  }

  downloadExcel() {
    this.canDoisoat = false;
    this.isPdfGenerated = false;
    this.transaction.exportToExcel().subscribe({
      next: (data: Blob) => {
        const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Thong_Ke_Giao_Dich.xlsx`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    });
  }

  isPdfGenerated = false;

  viewReport(): void {
    this.isPdfGenerated = true;
    this.transaction.downloadReport().subscribe({
      next: (response: ArrayBuffer) => {
        const blob = new Blob([response], { type: 'application/pdf' });
        const fileURL = URL.createObjectURL(blob);

        // Xem online trực tiếp
        window.open(fileURL);

        // Hoặc nếu muốn tải về thì bỏ comment:
        // const a = document.createElement('a');
        // a.href = fileURL;
        // a.download = 'Thong_Ke_Giao_Dich.pdf';
        // a.click();
      },
      error: (err) => {
        console.error('Lỗi khi tải báo cáo:', err);
      }
    });
  }

  confim() {
    this.dialogService.openDialog({
      title: 'Xác nhận',
      message: `Bạn đã chắc chắn đã đối soát và kiểm chứng các thông tin chưa?`,
    }).subscribe(result => {
      if (result) {
        this.notificationService.info('Hệ thống đang xử lý, vui lòng chờ!');
        this.downloadExcel();
      } else {
        console.log('Cancel khóa');
      }
    });
  }

}
