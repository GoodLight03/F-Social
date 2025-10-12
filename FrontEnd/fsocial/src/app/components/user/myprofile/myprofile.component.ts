import { RelationshipService } from './../../../services/relationship.service';
import { StorangeService } from './../../../services/storange.service';
import { Component, OnInit } from '@angular/core';
import { AcountService } from '../../../services/acount.service';
import { NotificationService } from '../../../services/notification.service';
import { PageService } from '../../../services/page.service';
import { SearchService } from '../../../services/search.service';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { ChatService } from '../../../services/chat.service';
import { NotificationCallApiService } from '../../../services/notificationcallapi.service';

@Component({
  selector: 'app-myprofile',
  templateUrl: './myprofile.component.html',
  styleUrl: './myprofile.component.css'
})
export class MyprofileComponent implements OnInit {

  listStudent: any;

  name = '';

  idpageacount = '';

  idaccountlogin = '';

  id: number = 0;

  idRe: number = 0;

  relationship = null;

  myself: boolean = false;

  follower: boolean = false;

  blocked: boolean = false;

  registerForm: any = {
    name: null
  }

  displayForm: boolean = false;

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
    this.id = this.route.snapshot.params['id'];
    this.getPageById();
    if (this.myself == false) {
      this.getRelationship();
    }
    console.log(this.myself);
  }

  getPageById() {
    this.pageservice.getPageById(this.id).subscribe({
      next: res => {
        console.log(res);
        console.log(res.acount.id);
        console.log(this.storageService.getUser().id);
        if (res.acount.id == this.storageService.getUser().id) {
          this.myself = true;
          console.log(this.myself);
        }
        this.name = res.name;
        this.idpageacount = res.acount.id;
        this.idaccountlogin = this.storageService.getUser().id;

        console.log("XinCheo:" + this.name);
      }, error: err => {
        console.log(err);
      }
    })
  }

  showForm() {
    this.displayForm = true;
    this.registerForm.username = '';

  }

  getRelationship() {
    this.relationshipService.get(this.storageService.getUser().id, this.id).subscribe({
      next: res => {
        console.log(res);
        this.relationship = (res as any).type;
        this.follower = (res as any).follow;
        this.idRe = (res as any).id;

        if (this.relationship == 'CHAN') {
          this.blocked = true;
          //this.notificationService.error('Bạn không thể truy cập!');
          setTimeout(() => {
            this.router.navigate(['/']);
          }, 2000);
        }
        console.log("XinCheo:" + this.follower);

        console.log("XinCheo:" + this.name);
      }, error: err => {
        console.log(err);
      }
    })
  }

  onSubmit(form: any) {
    if (form.invalid) {
      this.notificationService.error('Điền đầy đủ và đúng định dạng thông tin')
      return;
    }
  }

  report() {
    this.notificationCallApiService.createNotification(-1, this.name + '[' + this.storageService.getUser().username + ']' + '/bị báo cáo với nội dung:' + this.registerForm.name, this.id, 'BAO_CAO_TKHOAN').subscribe({
      next: res => {
        this.notificationService.success('Đã báo cáo tài khoản!')
         this.displayForm = false;
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    })
  }

  follow(follow: boolean) {
    this.relationshipService.follow(this.idRe, this.storageService.getUser().id, this.id, follow).subscribe({
      next: res => {
        console.log(res);
        this.relationship = (res as any).type;
        this.follower = (res as any).follow;

        if (follow) {
          this.notificationService.success('Đã theo dõi');
        } else {
          this.notificationService.success('Đã bỏ theo dõi');
        }
        this.getPageById();
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    })
  }

  addMem() {
    this.chatService.addMember(this.storageService.getUser().id, this.idpageacount).subscribe({
      next: res => {
        //localStorage.setItem('pageNameSelected',this.name );
        console.log(res);
        this.router.navigate(['/mychat']);
      }, error: err => {
        console.log(err);
      }
    })
  }
}
