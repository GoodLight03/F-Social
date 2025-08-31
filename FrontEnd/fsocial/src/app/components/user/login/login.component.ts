import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, Inject, OnDestroy, OnInit, PLATFORM_ID, Renderer2 } from '@angular/core';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnDestroy, OnInit {
  private links: HTMLLinkElement[] = [];
  private scripts: HTMLScriptElement[] = [];

  // Lưu lại assets của main để khôi phục
  private mainLinks: HTMLLinkElement[] = [];
  private mainScripts: HTMLScriptElement[] = [];

  constructor(@Inject(PLATFORM_ID) private platformId: Object) { }


  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      // Xoá CSS/JS của main trước khi load login
      this.removeMainAssets();

      // Thêm CSS login
      const cssFiles = [
        'assets/login/css/animate.css',
        'assets/login/css/bootstrap.min.css',
        'assets/login/css/line-awesome.css',
        'assets/login/css/line-awesome-font-awesome.min.css',
        'assets/login/vendor/fontawesome-free/css/all.min.css',
        'assets/login/css/font-awesome.min.css',
        'assets/login/lib/slick/slick.css',
        'assets/login/lib/slick/slick-theme.css',
        'assets/login/css/style.css',
        'assets/login/css/responsive.css'
      ];

      cssFiles.forEach(href => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        document.head.appendChild(link);
        this.links.push(link);
      });

      // Thêm JS login
      const jsFiles = [
        'assets/login/js/jquery.min.js',
        'assets/login/js/popper.js',
        'assets/login/js/bootstrap.min.js',
        'assets/login/lib/slick/slick.min.js',
        'assets/login/js/script.js'
      ];

      jsFiles.forEach(src => {
        const script = document.createElement('script');
        script.src = src;
        script.defer = true;
        document.body.appendChild(script);
        this.scripts.push(script);
      });
    }
  }

  ngOnDestroy() {
    if (isPlatformBrowser(this.platformId)) {
      // Xoá assets login
      this.links.forEach(link => link.remove());
      this.scripts.forEach(script => script.remove());

      // Restore lại main assets
      this.restoreMainAssets();
    }
  }

  private removeMainAssets() {
    const mainCss = Array.from(document.querySelectorAll<HTMLLinkElement>(
      'link[href^="assets/css"], link[href^="assets/images/fav"]'
      //,link[href$="styles.css"]'
    ));
    const mainJs = Array.from(document.querySelectorAll<HTMLScriptElement>(
      'script[src^="assets/js"]'
    ));

    this.mainLinks = mainCss;
    this.mainScripts = mainJs;

    this.mainLinks.forEach(link => link.remove());
    this.mainScripts.forEach(script => script.remove());
  }

  private restoreMainAssets() {
    // CSS chính
    const styles = [
      'assets/images/fav.png',
      'assets/css/style.css'
    ];
    styles.forEach(href => {
      let el: any;
      if (href.endsWith('.png') || href.endsWith('.ico')) {
        el = document.createElement('link');
        el.rel = 'shortcut icon';
        el.type = 'image/x-icon';
        el.href = href;
      } else {
        el = document.createElement('link');
        el.rel = 'stylesheet';
        el.href = href;
      }
      document.head.appendChild(el);
    });

    // JS chính
    const scripts = [
      'assets/js/plugins/jquery.min.js',
      'assets/js/bootstrap.bundle.min.js',
      'assets/js/plugins/slick.js',
      'assets/js/plugins/jquery.nice-select.min.js',
      'assets/js/plugins/plyr.js',
      'assets/js/plugins/apexcharts.js',
      'assets/js/plugins/wow.min.js',
      'assets/js/plugins/plugin.js',
      'assets/js/main.js'
    ];
    scripts.forEach(src => {
      const script = document.createElement('script');
      script.src = src;
      script.defer = true;
      document.body.appendChild(script);
    });
  }

  // ngAfterViewInit() {
  //   const els = document.querySelectorAll('.nice-select');
  //   els.forEach(el => (el as HTMLElement).style.display = 'none');
  // }
}
