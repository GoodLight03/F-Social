import { Component, OnInit } from '@angular/core';
import { StorangeService } from '../../../services/storange.service';
import { ChatService } from '../../../services/chat.service';
import { NotificationService } from '../../../services/notification.service';
import { SearchService } from '../../../services/search.service';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { PageService } from '../../../services/page.service';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { NotificationCallApiService } from '../../../services/notificationcallapi.service';
import { RelationshipService } from '../../../services/relationship.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-pagemangger',
  templateUrl: './pagemangger.component.html',
  styleUrl: './pagemangger.component.css'
})
export class PagemanggerComponent implements OnInit {

  constructor(private storageService: StorangeService,
    private chatService: ChatService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
    , private storangeService: StorangeService
    , private pageservice: PageService
    , private router: Router,
    private route: ActivatedRoute,
    private relationshipService: RelationshipService,
    private notificationCallApiService: NotificationCallApiService
  ) {

  }

  ngOnInit(): void {
    // Lắng nghe khi route thay đổi (ví dụ từ page này sang page khác)
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.loadPageType();
      });

    const datax = window.sessionStorage.getItem("inforpage");
    if (datax) {
      this.userInfo = JSON.parse(datax); // convert string → object
      console.log('UserInfo parsed:', this.userInfo);
    }

    // Gọi lần đầu
    this.loadPageType();
  }

  pageId!: number;
  pageType: 'PAGE' | 'GROUP' | 'EVENT' | null = null;

  private loadPageType(): void {
    // Lấy id từ route con (ví dụ /pagemanager/over/5)
    const id = this.route.firstChild?.snapshot.params['id'];
    if (!id) return;

    this.pageId = +id;

    this.pageservice.getPageById(this.pageId).subscribe({
      next: res => {
        this.pageType = res.type;
      }, error: err => {
        console.log(err);
      }
    })
  }

  userInfo: any;

}
