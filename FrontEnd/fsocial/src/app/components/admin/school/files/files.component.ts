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
    private dialogService: ConfirmDialogService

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
}
