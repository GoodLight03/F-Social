import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, Inject, OnDestroy, OnInit, PLATFORM_ID, Renderer2 } from '@angular/core';
import { Users } from '../../../models/users';
import { NgForm } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
import { StorangeService } from '../../../services/storange.service';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { getCookie } from 'typescript-cookie';
import { jwtDecode } from 'jwt-decode';
import { NotificationService } from '../../../services/notification.service';
import { error } from 'console';
import { AcountService } from '../../../services/acount.service';
import { PageService } from '../../../services/page.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  providers: [MessageService]
})
export class LoginComponent implements OnDestroy, OnInit {
  isSuccessful = false;
  isSignUpFailed = false;
  isLoggedIn = false;
  isLoginFailed = false;
  roles: string[] = [];
  errorMessage = '';

  enable = false;
  idAcountLogin = 0;

  model = new Users();

  loginForm: any = {
    username: null,
    password: null
  }

  registerForm: any = {
    username: null,
    email: null,
    password: null,
    role: [],
    img: null
  }

  selectedRole = "";

  private links: HTMLLinkElement[] = [];
  private scripts: HTMLScriptElement[] = [];

  // Lưu lại assets của main để khôi phục
  private mainLinks: HTMLLinkElement[] = [];
  private mainScripts: HTMLScriptElement[] = [];

  constructor(@Inject(PLATFORM_ID) private platformId: Object,
    private authService: AuthService,
    private storageService: StorangeService,
    private acountService: AcountService,
    private router: Router,
    private notificationService: NotificationService,
    private pageservice: PageService
    //,private chatService: ChatfinalServiceprivate,
  ) { }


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

  //   validateUserBeforeLogin() {
  //   if (!this.model.username || !this.model.password) {
  //     this.notificationService.error('Vui lòng nhập đủ thông tin!');
  //     return;
  //   }

  //   // 🔹 B1: Kiểm tra tài khoản
  //   this.authService.validateUser(this.model).subscribe({
  //     next: (response) => {
  //       const body = response.body as any;

  //       if (body.valid) {
  //         // Nếu hợp lệ, gọi tiếp hàm login để lấy JWT
  //         this.doLogin();
  //       }
  //     },
  //     error: (error) => {
  //       const msg = error.error?.error || 'Đăng nhập thất bại!';
  //       this.notificationService.error(msg);
  //     }
  //   });
  // }



  validateUser(loginForm: NgForm) {
    // const { username, password } = this.loginForm;
    if (this.model.username == '' || this.model.password == '') {
      this.notificationService.error('Nhập đủ thông tin!');
    }
    console.log('Hello:' + this.model);
    this.authService.validateLoginDetails(this.model).subscribe(
      responseData => {
        window.sessionStorage.setItem("Authorization", responseData.headers.get('Authorization')!);
        //window.localStorage.setItem("Authorization", responseData.headers.get('Authorization')!);

        console.log('jwt:' + responseData.headers.get('Authorization'));

        this.model = <any>responseData.body;
        console.log(this.model);
        const decodedToken: Users = jwtDecode(responseData.headers.get('Authorization')!);
        if (!this.model.roles) {
          this.model.roles = [];
        }
        console.log(decodedToken.exp);
        console.log(new Date(decodedToken.exp * 1000));


        this.model.roles.push(decodedToken.authorities);
        this.model.role = decodedToken.authorities;
        this.model.authStatus = 'AUTH';
        this.storageService.saveUser(this.model);
        window.sessionStorage.setItem("userdetails", JSON.stringify(this.model));
        //window.localStorage.setItem("userdetails", JSON.stringify(this.model));

        this.storageService.saveUser(this.model);
        let xsrf = getCookie('XSRF-TOKEN')!;
        window.sessionStorage.setItem("XSRF-TOKEN", xsrf);
        //window.localStorage.setItem("XSRF-TOKEN", xsrf);


        this.idAcountLogin = this.model.id;

        this.isLoggedIn = true;
        this.isLoginFailed = false;
        this.roles = this.storageService.getUser().roles;
        this.enable = this.storageService.getUser().enabled;

        if (
          (!this.storageService.getUser().bankName || this.storageService.getUser().bankName.trim() === '') &&
          (!this.storageService.getUser().bankNumber || this.storageService.getUser().bankNumber.trim() === '') &&
          (!this.storageService.getUser().address || this.storageService.getUser().address.trim() === '')) {
            this.storageService.saveItem("Update","false");
        }



        if (this.enable == true) {
          this.getPage();
          this.acountService.updatejoin(this.model.username, false).subscribe({
            next: (res) => {
              this.notificationService.success('Đăng nhập thành công!');
              if (this.roles[0] == "ROLE_FACULTY") {
                this.router.navigate(['/faculty/report']);
              } else if (this.roles[0] == "ROLE_SCHOOL") {
                this.router.navigate(['/school/report']);
              } else {
                this.router.navigate(['/']);
              }
            },
            error: (err) => {
              this.notificationService.error('"Đăng nhập thất bại!');
              this.forgotDialog = false;
            }
          });

        } else {
          this.storageService.clean();
          window.sessionStorage.setItem("userdetails", "");
          window.sessionStorage.setItem("XSRF-TOKEN", "");
          this.router.navigate(['/']);
          this.notificationService.error('Tài khoản đã bị khóa, không thể đăng nhập và người dùng không thể truy cập vào hệ thống!');
        }

      },
      error => {
        console.error(error.message);
        const msg = error.error?.error || 'Đăng nhập thất bại!';
        //this.notificationService.error("Sai tài khoản hoặc mật khẩu!");
        this.notificationService.error(msg);
        this.isLoginFailed = true;
      }
    );

  }

  onFileSelected(event: any): void {
    this.registerForm.img = event.target.files[0];
  }

  loginFormChange() {
    document.getElementById('container')?.classList.remove("right-panel-active");
  }
  registerFormChange() {
    document.getElementById('container')?.classList.add("right-panel-active");
  }

  forgotDialog: boolean = false;
  forgotId: string = '';

  // Mở popup
  openForgotPasswordDialog() {
    this.forgotId = '';
    this.forgotDialog = true;
  }

  // Submit form quên mật khẩu
  submitForgotPassword() {
    if (!this.forgotId) {
      this.notificationService.error('Vui lòng nhập tên đăng nhập');
      return;
    }

    this.notificationService.info('Hệ thống đang xử lý');

    this.authService.reset(this.forgotId).subscribe({
      next: (res) => {
        this.notificationService.success('Yêu cầu khôi phục mật khẩu đã được gửi. Vui lòng kiểm tra email.');
        this.forgotDialog = false;
      },
      error: (err) => {
        this.notificationService.error('Không tìm thấy tài khoản với tên đăng nhập này.');
        this.forgotDialog = false;
      }
    });
  }

  getPage() {
    this.pageservice.getPageByType(this.idAcountLogin, "PROFILE").subscribe({
      next: res => {
        console.log('Login:' + JSON.stringify(res));
        window.sessionStorage.setItem("inforpage", JSON.stringify(res));

      }, error: err => {
        console.log(err);
      }
    })
  }

}
