import { Component, OnInit } from '@angular/core';
import { StorangeService } from '../../../services/storange.service';
import { NotificationService } from '../../../services/notification.service';
import { ChatService } from '../../../services/chat.service';
import { SearchService } from '../../../services/search.service';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { PageService } from '../../../services/page.service';
import { ActivatedRoute, Router } from '@angular/router';
import { RelationshipService } from '../../../services/relationship.service';
import { NotificationCallApiService } from '../../../services/notificationcallapi.service';

@Component({
  selector: 'app-myevent',
  templateUrl: './myevent.component.html',
  styleUrl: './myevent.component.css'
})
export class MyeventComponent implements OnInit {
  constructor(private storageService: StorangeService,
    private chatService: ChatService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
    , private pageservice: PageService
    , private router: Router,
    private route: ActivatedRoute,
    private relationshipService: RelationshipService,
    private notificationCallApiService: NotificationCallApiService
  ) {

  }
  ngOnInit(): void {
    this.getListgetListPage();
    this.route.queryParams.subscribe(params => {
      if (params['reload']) {
        this.getListgetListPage();
      }
    });
  }

  listPage: any;

  getListgetListPage() {
    this.pageservice.getPageByTypeV(this.storageService.getUser().id, 'EVENT').subscribe({
      next: res => {
        this.listPage = res;
        console.log(res);
      }, error: err => {
        console.log(err);
      }
    })
  }

  deleteFac(category: any) {
    this.dialogService.openDialog({
      title: 'Xác nhận',
      message: `Bạn có chắc muốn xóa <b>${category.name}</b>?`,
      data: category.id
    }).subscribe(result => {
      if (result) {
        console.log(' id:', category.id);
        this.deletePost(category.id);
      } else {
        console.log('Cancel khóa');
      }
    });
  }

  deletePost(id: number) {

    this.pageservice.deleteP(id).subscribe({
      next: (res) => {
        this.notificationService.success('Xóa thành công')
        this.getListgetListPage();
      },
      error: (err) => {
        console.error(err);
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

      }
    });

  }

}
