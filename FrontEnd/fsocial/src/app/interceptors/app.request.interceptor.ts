import { NotificationService } from './../services/notification.service';
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, tap } from 'rxjs/operators';
import { Users } from '../models/users';
import { StorangeService } from '../services/storange.service';
import { throwError } from 'rxjs';
import { jwtDecode } from 'jwt-decode';



@Injectable()
export class XhrInterceptor implements HttpInterceptor {

  user = new Users();
  constructor(private router: Router, private storange: StorangeService, private notificationService: NotificationService) { }

  intercept(req: HttpRequest<any>, next: HttpHandler) {
    const url = req.url;

    if (url.includes('/auth/check') || url.includes('/auth/reset')) {
      return next.handle(req);
    }



    let httpHeaders = new HttpHeaders();
    if (sessionStorage.getItem('userdetails')) {
      this.user = JSON.parse(sessionStorage.getItem('userdetails')!);
      //console.log(this.user);
    }
    if (this.user && this.user.password && this.user.username) {
      httpHeaders = httpHeaders.append('Authorization', 'Basic ' + window.btoa(this.user.username + ':' + this.user.password));
      console.log('basic');
    } else {
      if (this.checkTokenExpiration()) {
        console.warn('Token đã hết hạn, redirect login!');
        setTimeout(() => {
          this.notificationService.error('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại!');
        }, 1000);
        this.storange.clean();
        this.router.navigate(['/login']);
        // Chặn request
        return throwError(() => new Error('Token hết hạn'));
      }

      let authorization = sessionStorage.getItem('Authorization');
      if (authorization) {
        httpHeaders = httpHeaders.append('Authorization', authorization);
        console.log('jwwt');
      }
    }
    let xsrf = sessionStorage.getItem('XSRF-TOKEN');
    if (xsrf) {
      httpHeaders = httpHeaders.append('X-XSRF-TOKEN', xsrf);
    }
    httpHeaders = httpHeaders.append('X-Requested-With', 'XMLHttpRequest');
    const xhr = req.clone({
      headers: httpHeaders
    });
    return next.handle(xhr).pipe(tap(
      (err: any) => {
        if (err instanceof HttpErrorResponse) {
          if (err.status !== 401) {
            return;
          }
          this.router.navigate(['/']);
        }
      }));
  }

  checkTokenExpiration(): boolean {
    const token = sessionStorage.getItem('Authorization');
    if (!token) return true; // không có token => coi như hết hạn

    try {
      const decoded: any = jwtDecode(token);
      const now = Date.now() / 1000; // đơn vị: giây

      if (decoded.exp && decoded.exp < now) {
        console.warn('Token hết hạn lúc:', new Date(decoded.exp * 1000));
        return true; // hết hạn
      }

      return false; // còn hạn
    } catch (e) {
      console.error('Không đọc được token:', e);
      return true; // lỗi => coi như hết hạn
    }
  }

}