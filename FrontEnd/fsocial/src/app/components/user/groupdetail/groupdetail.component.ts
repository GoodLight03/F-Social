import { Component, Input, OnInit } from '@angular/core';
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
  selector: 'app-groupdetail',
  templateUrl: './groupdetail.component.html',
  styleUrl: './groupdetail.component.css'
})
export class GroupdetailComponent implements OnInit {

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

  displayFormF: boolean = false;

  id: number = 0;

  role = ''

  ngOnInit(): void {
    this.id = this.route.snapshot.params['id'];
    this.getPageById();

    this.role = this.storageService.getUser().roles[0];

  }

  registerFormF: any
   blocked: boolean = false;

  getPageById() {
    this.pageservice.getPageById(this.id).subscribe({
      next: res => {
        console.log(res);
        console.log(res.acount.id);
        console.log(this.storageService.getUser().id);

        this.registerFormF = res;

        if (res.status === 'LOCK') {
          if (this.role !== 'ROLE_SCHOOL') {
            this.blocked = true;
          //this.notificationService.error('Bạn không thể truy cập!');
          setTimeout(() => {
            this.router.navigate(['/']);
          }, 2000);
          }
        }

      }, error: err => {
        console.log(err);
      }
    })
  }

  report() {
    this.notificationCallApiService.createNotification(-1, 'Nhóm' + '[' + this.registerFormF.name + ']' + '/bị báo cáo với nội dung:' + this.registerForm.name, this.registerFormF.id, 'BAO_CAO_NHOM').subscribe({
      next: res => {
        this.notificationService.success('Đã báo cáo trang!')
        this.displayFormF = false;
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    })
  }

  registerForm: any = {
    name: null
  }

  showFormF() {
    this.displayFormF = true;
    this.registerForm.name = '';

  }

  onSubmitF(form: any) {
    if (form.invalid) {
      this.notificationService.error('Điền đầy đủ và đúng định dạng thông tin')
      return;
    }
  }

  lockPage(id: number, status: string) {
    // Nếu đang ACTIVE → ta sẽ khóa, ngược lại thì mở
    const isLockAction = status === 'ACTIVE';
    const action = isLockAction ?'Mở': 'Khóa';

    this.pageservice.lockPage(id, status).subscribe({
      next: res => {
        this.getPageById();
        this.notificationService.success(`${action} thành công`);
        //this.lockForm = false;
      },
      error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    });
  }


  lockconfirm(category: any) {
    const isActive = category.status === 'ACTIVE';
    const action = isActive ? 'Khóa' : 'Mở';
    const newStatus = isActive ? 'LOCK' : 'ACTIVE';

    this.dialogService.openDialog({
      title: 'Xác nhận',
      message: `Bạn có chắc muốn <b>${action} nhóm ${category.name}</b>?`,
      data: category.id
    }).subscribe(result => {
      if (result) {
        console.log(`${action} account với id:`, category.id);
        this.lockPage(category.id, newStatus);
      } else {
        console.log('Hủy thao tác');
      }
    });
  }


}
