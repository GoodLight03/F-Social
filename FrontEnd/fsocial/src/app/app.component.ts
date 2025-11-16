
import { Component, HostListener, OnInit } from '@angular/core';
import { Router, NavigationStart, NavigationEnd } from '@angular/router';
import { StorangeService } from './services/storange.service';
import { PageService } from './services/page.service';
import { AcountService } from './services/acount.service';
import { CommunitiService } from './services/communiti.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {

  title = 'fsocial';

  private isAngularNavigating = false;

  constructor(
    private router: Router,
    private storange: StorangeService,
    private pageservice: PageService,
    private storageService: StorangeService,
    private acountService: AcountService,
    private communitiService: CommunitiService
  ) {

    let previousUrl: string | null = null;

    // Khi Angular bắt đầu điều hướng → đánh dấu
    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        this.isAngularNavigating = true;
      }

      if (event instanceof NavigationEnd) {
        const url = event.urlAfterRedirects;

        if (url.includes('/login')) {
          sessionStorage.removeItem('hasReloaded');
          previousUrl = url;
          this.isAngularNavigating = false;
          return;
        }

        const hasReloaded = sessionStorage.getItem('hasReloaded');

        if (previousUrl !== url && !hasReloaded) {
          sessionStorage.setItem('hasReloaded', 'true');
          sessionStorage.setItem('internalReload', 'true');

          // reload an toàn
          window.stop();
          window.location.assign(window.location.href);
        } else {
          sessionStorage.removeItem('hasReloaded');
        }

        previousUrl = url;
        this.isAngularNavigating = false;
      }
    });
  }

  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: BeforeUnloadEvent) {

    
    // Nếu reload nội bộ → không confirm
    if (sessionStorage.getItem('internalReload') === 'true') {
      sessionStorage.removeItem('internalReload');
      return;
    }

    // Nếu Angular đang navigate → KHÔNG confirm
    if (this.isAngularNavigating) {
      return;
    }

    const user = this.storageService.getUser();
    if (user) {
      navigator.sendBeacon(
        'http://localhost:8080/api/acount/updatejoin/' + user.username + '/true'
      );
    }

  }

  userInfo: any;

  ngOnInit() {
    const data = window.sessionStorage.getItem("inforpage");
    if (data) {
      this.userInfo = JSON.parse(data);
    }

    const navEntries = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (navEntries.length && navEntries[0].type === 'reload') {
      sessionStorage.setItem('internalReload', 'true');
    }
  }
}

// import { Component, HostListener, OnInit } from '@angular/core';
// import { Router, NavigationEnd } from '@angular/router';
// import { StorangeService } from './services/storange.service';
// import { PageService } from './services/page.service';
// import { AcountService } from './services/acount.service';
// import { CommunitiService } from './services/communiti.service';

// @Component({
//   selector: 'app-root',
//   templateUrl: './app.component.html',
//   styleUrls: ['./app.component.css']
// })
// export class AppComponent implements OnInit {
//   title = 'fsocial';

//   constructor(private router: Router,
//     private storange: StorangeService,
//     private pageservice: PageService,
//     private storageService: StorangeService,
//     private acountService: AcountService,
//     private communitiService: CommunitiService
//   ) {
//     let previousUrl: string | null = null;

//     this.router.events.subscribe(event => {
//       if (event instanceof NavigationEnd) {
//         const url = event.urlAfterRedirects;

//         if (url.includes('/login')) {
//           sessionStorage.removeItem('hasReloaded'); // reset flag để sau này reload được lại
//           previousUrl = url;
//           return;
//         }


//         // Chặn reload vô hạn (chỉ reload 1 lần cho mỗi route)
//         const hasReloaded = sessionStorage.getItem('hasReloaded');
//         if (previousUrl !== url && !hasReloaded) {
//           console.log(' Reloading page for:', url);
//           sessionStorage.setItem('hasReloaded', 'true');

//           sessionStorage.setItem('internalReload', 'true');

//           //setTimeout(() => window.location.reload(), 100);
//           location.replace(location.href);
//         } else {
//           // Reset flag khi đi sang route khác
//           sessionStorage.removeItem('hasReloaded');
//         }

//         previousUrl = url;
//       }
//     });
//   }

//   @HostListener('window:beforeunload', ['$event'])
//   onBeforeUnload(event: BeforeUnloadEvent) {

//     // Nếu là reload nội bộ thì bỏ confirm
//     if (sessionStorage.getItem('internalReload') === 'true') {
//       sessionStorage.removeItem('internalReload');
//       return;
//     }

//     // Người dùng đóng tab thật → hiện confirm
//     const message = "Bạn có chắc chắn muốn thoát trang không?";
//     event.preventDefault();
//     event.returnValue = message;
//     return message;
//   }





//   userInfo: any;
//   ngOnInit() {
//     //this.getPage();
//     const data = window.sessionStorage.getItem("inforpage");
//     if (data) {
//       this.userInfo = JSON.parse(data); // convert string → object
//       console.log('UserInfo parsed:', this.userInfo);
//     }

//     console.log(this.userInfo);
//   }

// }