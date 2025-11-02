import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { StorangeService } from './services/storange.service';
import { PageService } from './services/page.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'fsocial';

  constructor(private router: Router,
    private storange: StorangeService,
    private pageservice: PageService,
    private storageService: StorangeService
  ) {
    let previousUrl: string | null = null;

    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        const url = event.urlAfterRedirects;

        if (url.includes('/login')) {
          sessionStorage.removeItem('hasReloaded'); // reset flag để sau này reload được lại
          previousUrl = url;
          return;
        }


        // Chặn reload vô hạn (chỉ reload 1 lần cho mỗi route)
        const hasReloaded = sessionStorage.getItem('hasReloaded');
        if (previousUrl !== url && !hasReloaded) {
          console.log('🔁 Reloading page for:', url);
          sessionStorage.setItem('hasReloaded', 'true');
          setTimeout(() => window.location.reload(), 100);
        } else {
          // Reset flag khi đi sang route khác
          sessionStorage.removeItem('hasReloaded');
        }

        previousUrl = url;
      }
    });
  }

  // constructor(private router: Router) {
  //   let previousUrl: string | null = null;

  //   this.router.events.subscribe(event => {
  //     if (event instanceof NavigationEnd) {
  //       const url = event.urlAfterRedirects;

  //       const reloadPatterns: (RegExp | string)[] = [
  //         /^\/myprofile\/\d+\/mypost$/,
  //         '/feed',
  //         '/mychat',
  //         '/post'
  //       ];

  //       const shouldReload = reloadPatterns.some(pattern => {
  //         if (pattern instanceof RegExp) return pattern.test(url);
  //         return url === pattern;
  //       });

  //       // ✅ Kiểm tra flag để tránh reload liên tục
  //       const hasReloaded = sessionStorage.getItem('hasReloaded');

  //       if (shouldReload && previousUrl !== url && !hasReloaded) {
  //         console.log('🔁 Reloading page for:', url);
  //         sessionStorage.setItem('hasReloaded', 'true');
  //         setTimeout(() => window.location.reload(), 100);
  //       } else {
  //         // Xóa flag nếu navigate đến URL khác
  //         sessionStorage.removeItem('hasReloaded');
  //       }

  //       previousUrl = url;
  //     }
  //   });
  // }

  userInfo: any;
  ngOnInit() {
    //this.getPage();
    const data = window.sessionStorage.getItem("inforpage");
    if (data) {
      this.userInfo = JSON.parse(data); // ✅ convert string → object
      console.log('UserInfo parsed:', this.userInfo);
    }

    console.log(this.userInfo);
    // this.router.events
    //   .pipe(
    //     filter(event => event instanceof NavigationEnd)
    //   )
    //   .subscribe(event => {
    //     const nav = event as NavigationEnd; // ép kiểu
    //     this.isHome = nav.urlAfterRedirects.includes('/feed') || nav.urlAfterRedirects.includes('/allpeople');
    //   });
  }

}
