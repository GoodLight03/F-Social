import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from "@angular/router";
import { filter } from 'rxjs';
import { AuthService } from '../../../services/auth.service';
import { StorangeService } from '../../../services/storange.service';
import { MessageService } from 'primeng/api';
import { NotificationService } from '../../../services/notification.service';
import { AcountService } from '../../../services/acount.service';
import { PageService } from '../../../services/page.service';
import { SearchService } from '../../../services/search.service';


@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css',

})
export class MenuComponent
  implements OnInit {
  authModal: boolean = true;
  isLoggedIn = false;
  name = "";
  displayname = "";
  role = "";

  idMyPage = 0;

  keyword = '';
  @Output() search = new EventEmitter<string>();

  @Input() user: any;

  constructor(
    private acountService: AcountService,
    private storageService: StorangeService,
    private messageService: MessageService,
    private router: Router,
    private notificationService: NotificationService,
    private pageservice: PageService,
    private searchService: SearchService
  ) {
  }


  ngOnInit(): void {

    this.getInForPage();

    this.name = this.storageService.getUser().username;
    console.log(this.name);
    this.role = this.storageService.getUser().roles[0];
    console.log(this.role);


  }

  onSubmit() {
    this.searchService.submitKeyword(this.keyword);
  }

  logout(): void {
    this.acountService.updatejoin(this.name, true).subscribe({
      next: (res) => {
        this.notificationService.success('Đăng xuất thành công!');
        this.storageService.clean();
        window.sessionStorage.setItem("userdetails", "");
        window.sessionStorage.setItem("XSRF-TOKEN", "");
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.notificationService.error('Đăng xuất thất bại ');
      }
    });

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


  // isFriend: Boolean = false;
  // isMyPage: Boolean = false;
  // isMyGroup: Boolean = false;

  // constructor(
  //   private storange: StorangeserviceService,
  //   private router: Router
  // ) {

  // }

  // ngOnInit() {
  //   this.router.events
  //     .pipe(
  //       filter(event => event instanceof NavigationEnd)
  //     )
  //     .subscribe(event => {
  //       const nav = event as NavigationEnd; // ép kiểu
  //       this.isFriend = nav.urlAfterRedirects.includes('/people');
  //       if(this.isFriend){
  //         this.isMyGroup=false;
  //       }
  //       // console.log('people'+this.isFriend);
  //       // this.isHome = ['/feed', '/', '/event'].some(path =>
  //       //   nav.urlAfterRedirects.includes(path)
  //       // );
  //       this.isMyGroup=nav.urlAfterRedirects.includes('/mygroup');
  //       if(this.isMyGroup){
  //         this.isFriend=false;
  //       }


  //     });
  // }



}
