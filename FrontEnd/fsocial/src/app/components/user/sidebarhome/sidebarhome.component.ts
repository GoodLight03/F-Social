import { Component, Input, OnInit, Output } from '@angular/core';
import { StorangeService } from '../../../services/storange.service';
import { AcountService } from '../../../services/acount.service';
import { Router } from '@angular/router';
import { NotificationService } from '../../../services/notification.service';
import { PageService } from '../../../services/page.service';

@Component({
  selector: 'app-sidebarhome',
  templateUrl: './sidebarhome.component.html',
  styleUrl: './sidebarhome.component.css'
})
export class SidebarhomeComponent implements OnInit {

  name = '';
  @Input() user: any;

  authModal: boolean = true;
    isLoggedIn = false;

    displayname = "";
    role = "";
  
    idMyPage = 0;
  
    keyword = '';
  

  constructor(
    private storageService: StorangeService,
    private acountService: AcountService,
    private router: Router,
    private notificationService: NotificationService
    , private pageservice: PageService,
  ) { }
  ngOnInit(): void {
    this.role = this.storageService.getUser().roles[0];
    this.getInForPage();
    console.log(this.name);

    this.getProfile();
  }

  getInForPage() {
    if (this.user && Array.isArray(this.user) && this.user.length > 0) {
      this.displayname = this.user[0].name;
      this.idMyPage = this.user[0].id;

    } else {
      const data = window.sessionStorage.getItem("inforpage");

      if (data) {
        try {
          const parsed = JSON.parse(data);
          if (Array.isArray(parsed) && parsed.length > 0) {
            console.log(parsed);

            this.displayname = parsed[0].name;
            this.idMyPage = parsed[0].id;
            console.log(this.displayname + this.idMyPage);

          } else {
            console.warn('Dữ liệu inforpage rỗng hoặc không hợp lệ:', parsed);
          }
        } catch (error) {
          console.error('Lỗi parse inforpage:', error);
        }
      } else {
        console.warn(' Không có dữ liệu inforpage trong sessionStorage');
      }
    }
  }

  avt = '';
  getProfile() {
    this.pageservice.profile(this.storageService.getUser().id).subscribe({
      next: res => {
        console.log(res);
        this.avt = res.avatar;
        this.displayname=res.name;
        this.idMyPage=res.id;
      }, error: err => {
        console.log(err);
      }
    })
  }
}
