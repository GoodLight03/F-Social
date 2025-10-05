import { Component, EventEmitter, OnInit, Output } from '@angular/core';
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

  keyword = '';
  @Output() search = new EventEmitter<string>();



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

    this.name = this.storageService.getItem('displayname');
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
