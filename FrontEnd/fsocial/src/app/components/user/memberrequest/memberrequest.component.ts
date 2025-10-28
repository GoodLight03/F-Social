import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { StorangeService } from '../../../services/storange.service';
import { ChatService } from '../../../services/chat.service';
import { NotificationService } from '../../../services/notification.service';
import { SearchService } from '../../../services/search.service';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { PageService } from '../../../services/page.service';
import { ActivatedRoute, Router } from '@angular/router';
import { RelationshipService } from '../../../services/relationship.service';
import { NotificationCallApiService } from '../../../services/notificationcallapi.service';
import { NotificationSSEService } from '../../../services/notificationsse.service';

@Component({
  selector: 'app-memberrequest',
  templateUrl: './memberrequest.component.html',
  styleUrl: './memberrequest.component.css'
})
export class MemberrequestComponent implements OnInit {
  constructor(private storageService: StorangeService,
    private chatService: ChatService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
    , private pageservice: PageService
    , private router: Router,
    private route: ActivatedRoute,
    private notificationServicesse: NotificationSSEService,
  private cd : ChangeDetectorRef
    , private relationshipService: RelationshipService,
    private notificationCallApiService: NotificationCallApiService
  ) {

  }
  id: number = 0;

  change = '';

  ngOnInit(): void {
    this.id = this.route.snapshot.params['id'];

    this.getPageById();


    this.getListgetListPage(this.change);
    this.searchService.keyword$.subscribe(keyword => {

      console.log('Search keyword for this child:', keyword);
    });

    this.searchService.submit$.subscribe(keyword => {

      console.log('Child component search submit:', keyword);
      this.getListgetListFriendByKey(keyword);
    });
  }

  listPage: any;

  getListgetListPage(type: string) {
    this.change = type;
    this.updateTitleLabel();
    this.pageservice.findProfilePagesByPageIdAndType(this.id, type).subscribe({
      next: res => {
        this.listPage = res;
        console.log(res);
      }, error: err => {
        console.log(err);
      }
    })
  }

  titleLabel = '';
  updateTitleLabel() {
    console.log('updateTitleLabel:', this.type, this.change);
    if (this.type === 'GROUP') {
      // Nếu là nhóm thì phân biệt theo trạng thái
      if (this.change === 'THANH_VIEN_NHOM') {
        this.titleLabel = 'Thành viên nhóm';
      } else if (this.change === 'CHO_DUYET_NHOM') {
        this.titleLabel = 'Chờ phê duyệt';
      } else {
        this.titleLabel = 'Danh sách nhóm';
      }
    } else if (this.type === 'EVENT') {
      this.titleLabel = 'Người tham gia sự kiện';
    } else if (this.type === 'PAGE') {
      this.titleLabel = 'Danh sách người theo dõi';
    } else {
      this.titleLabel = 'Danh sách';
    }
  }

  type = '';
  regime = '';
  name='';
  getPageById() {
    this.pageservice.getPageById(this.id).subscribe({
      next: res => {
        console.log(res);
        this.type = res.type;
        this.regime = res.regime;
        this.name=res.name;

        if (this.type === 'GROUP') {
          if (this.regime === 'PRIVATE') {
            this.change = 'CHO_DUYET_NHOM';
          } else {
            this.change = 'THANH_VIEN_NHOM';
          }
        } else if (this.type === 'EVENT') {
          this.change = 'THAM_GIA_EVENT';
        } else if (this.type === 'PAGE') {
          this.change = 'THEO_DOI_PAGE';
        } else {
          this.change = '';
        }

        this.updateTitleLabel();

        this.getListgetListPage(this.change);

        console.log("XinCheo:" + this.type + this.regime);
      }, error: err => {
        console.log(err);
      }
    })
  }

  getListgetListFriendByKey(keyword: string) {
    if (!keyword || keyword.trim() === '') {
      console.log('Nha:' + keyword);
      this.getListgetListPage(this.change);
    } else {
      this.pageservice.findProfilePagesByPageIdAndTypeAndName(this.id, this.change, keyword).subscribe({
        next: res => {
          console.log(res);
          this.listPage = res;
        }, error: err => {
          this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

        }
      })
    }
  }

  approve(item: any) {
    this.relationshipService.updatev(item.relationship.id, 'THANH_VIEN_NHOM').subscribe({
      next: res => {
        this.notificationService.success('Gửi kết bạn thành công!');
        this.notificationCallApiService.createNotification(item.acount.id, 'Yêu cầu được duyệt' + '/Bạn đã là thành viên của nhóm: '+this.name, this.id, 'THANH_VIEN_NHOM').subscribe({
          next: res => {
            this.notificationService.success('Đã chấp nhận');
            console.log(res);
            this.getListgetListPage(this.change);
          }
        })
        this.tellingFuture(this.name, item.acount.id);

      }, error: err => {
        console.log(err);
      }
    })
  }

  waitText = '';
  tellingFuture(name: string, id: number) {

    this.notificationServicesse.requestFortuneTeller('name', id).subscribe({
      next: waitText => {
        this.waitText = waitText.content;
        //this.getPage();
        this.cd.detectChanges();
      }
    })
  }

  decline(item: any) {
    this.relationshipService.deletev(item.relationship.id).subscribe({
      next: res => {
        const message = this.change === 'CHO_DUYET_NHOM' ? 'Đã từ chối' : 'Đã xóa';
        this.notificationService.success(message);
        console.log(res);
        this.getListgetListPage(this.change);
      }, error: err => {
        console.log(err);
      }
    })
  }

}
