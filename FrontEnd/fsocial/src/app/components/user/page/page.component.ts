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

@Component({
  selector: 'app-page',
  templateUrl: './page.component.html',
  styleUrl: './page.component.css'
})
export class PageComponent implements OnInit {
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
    this.searchService.keyword$.subscribe(keyword => {

      console.log('Search keyword for this child:', keyword);
    });

    this.searchService.submit$.subscribe(keyword => {

      console.log('Child component search submit:', keyword);
      this.getListgetListFriendByKey(this.storageService.getUser().id, 'PAGE', keyword);
    });
  }

  listPage: any;

  getListgetListPage() {
    this.pageservice.getPageByTypeForMe(this.storageService.getUser().id, 'PAGE').subscribe({
      next: res => {
        this.listPage = res;
        console.log(res);
      }, error: err => {
        console.log(err);
      }
    })
  }

  getListgetListFriendByKey(id: number, idP: string, keyword: string) {
    if (!keyword || keyword.trim() === '') {
      console.log('Nha:' + keyword);
      this.getListgetListPage();
    } else {
      this.pageservice.searchtPageByTypeForMe(id, idP, keyword).subscribe({
        next: res => {
          console.log(res);
          this.listPage = res;
        }, error: err => {
          this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

        }
      })
    }
  }

  followPage(item: any) {
    this.relationshipService.createv(this.storageService.getUser().id,item.id,'THEO_DOI_PAGE').subscribe({
      next: res => {
        this.notificationService.success('Đã theo dõi');
        console.log(res);
        this.getListgetListPage();
      }, error: err => {
        console.log(err);
      }
    })
  }

  unfollowPage(item: any) {
     this.relationshipService.deletev(item.relationship.id).subscribe({
      next: res => {
        this.notificationService.success('Đã bỏ theo dõi');
        console.log(res);
        this.getListgetListPage();
      }, error: err => {
        console.log(err);
      }
    })
  }
}
