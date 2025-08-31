import { Component, OnInit } from '@angular/core';
import { StorangeserviceService } from '../../../services/storangeservice.service';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'app-community',
  templateUrl: './community.component.html',
  styleUrl: './community.component.css'
})
export class CommunityComponent implements OnInit {

  isMyPage: Boolean = false;
  isMyGroup: Boolean = false;

  constructor(
    private storange: StorangeserviceService,
    private router: Router
  ) {

  }

  ngOnInit() {
    // this.router.events
    //   .pipe(
    //     filter(event => event instanceof NavigationEnd)
    //   )
    //   .subscribe(event => {
    //     const nav = event as NavigationEnd; // ép kiểu
    //     this.isMyPage = nav.urlAfterRedirects.includes('/community/mypage');
    //     this.isMyPage = this.router.url.startsWith('/community/mypage');
    //     // if(this.isMyPage){
    //     //   this.isMyGroup=false;
    //     // }
    //     console.log('people' + this.isMyPage);



    //   });


    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd)
      )
      .subscribe((event) => {
        // event ở đây chắc chắn là NavigationEnd
        this.isMyPage = event.urlAfterRedirects.startsWith('/community/mypage');

        // Hoặc bạn có thể dùng router.url cũng được
        // this.isMyPage = this.router.url.startsWith('/community/mypage');

        console.log('people: ' + this.isMyPage);

        // Nếu cần reset biến khác khi ở MyPage
        // if (this.isMyPage) {
        //   this.isMyGroup = false;
        // }
      });
  }
}
