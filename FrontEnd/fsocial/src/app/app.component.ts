import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'fsocial';

  // constructor(private router: Router) {
  //   this.router.events.subscribe(event => {
  //     if (event instanceof NavigationEnd) {

  //       // ✅ Danh sách các route cần reload
  //       const reloadPaths = ['/myprofile/', '/feed/', '/group/', '/post/'];

  //       // Kiểm tra xem URL hiện tại có chứa route nào trong danh sách không
  //       const shouldReload = reloadPaths.some(path => event.url.includes(path));

  //       if (shouldReload) {
  //         const hasReloaded = sessionStorage.getItem('hasReloaded');

  //         if (!hasReloaded) {
  //           sessionStorage.setItem('hasReloaded', 'true');
  //           console.log('🔁 Reloading page for:', event.url);
  //           setTimeout(() => window.location.reload(), 100);
  //         } else {
  //           sessionStorage.removeItem('hasReloaded');
  //         }
  //       }
  //     }
  //   });
  // }

  constructor(private router: Router) {
    let previousUrl: string | null = null;

    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        const url = event.urlAfterRedirects;

        const reloadPatterns: (RegExp | string)[] = [
          /^\/myprofile\/\d+\/mypost$/,
          '/feed',
          '/mychat',
          '/post'
        ];

        const shouldReload = reloadPatterns.some(pattern => {
          if (pattern instanceof RegExp) return pattern.test(url);
          return url === pattern;
        });

        // ✅ Kiểm tra flag để tránh reload liên tục
        const hasReloaded = sessionStorage.getItem('hasReloaded');

        if (shouldReload && previousUrl !== url && !hasReloaded) {
          console.log('🔁 Reloading page for:', url);
          sessionStorage.setItem('hasReloaded', 'true');
          setTimeout(() => window.location.reload(), 100);
        } else {
          // Xóa flag nếu navigate đến URL khác
          sessionStorage.removeItem('hasReloaded');
        }

        previousUrl = url;
      }
    });
  }


}
