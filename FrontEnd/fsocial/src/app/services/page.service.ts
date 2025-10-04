import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const PAGE_API = "http://localhost:8080/api/page/";
const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
  providedIn: 'root'
})
export class PageService {

  constructor(private http: HttpClient) { }

  createUser(username: string, address: string, role: string): Observable<any> {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('address', address);
    formData.append('role', role);
    return this.http.post(PAGE_API + 'add', formData);
    //return this.http.post(USER_API + 'add', { username, address ,role}, httpOptions);
  }

  getListUser(): Observable<any> {
    return this.http.get(PAGE_API + "agent", httpOptions);
  }

  getListUserAll(): Observable<any> {
    return this.http.get(PAGE_API + "all", httpOptions);
  }

  getListUserAllByKey(key: String): Observable<any> {
    console.log('Key' + key);
    return this.http.get(PAGE_API + key, httpOptions);
  }

  getUserName(username: string): Observable<any> {
    let params = new HttpParams();
    params = params.append('username', username);
    return this.http.get(PAGE_API + "username", { params: params })
  }

  getDetail(id: Number): Observable<any> {
    let params = new HttpParams();
    return this.http.get(PAGE_API + "detail", { params: params })
  }

  updateProfile(id: string,
    username: string,
    address: string,
    password?: string,
    passwordnew?: string,
    passwordrepeat?: string,
    enabled: boolean = true,
    role?: string,
    bankNumber?: string,
    bankName?: string): Observable<any> {
    const formData = new FormData();
    formData.append('id', id);
    formData.append('username', username);
    formData.append('address', address);

    if (password) formData.append('password', password);
    if (passwordnew) formData.append('passwordnew', passwordnew);
    if (passwordrepeat) formData.append('passwordrepeat', passwordrepeat);

    formData.append('enabled', String(enabled));

    if (role) formData.append('role', role);
    if (bankNumber) formData.append('bankNumber', bankNumber);
    if (bankName) formData.append('bankName', bankName);


   // return this.http.put(USER_API + 'update', formData);
    return this.http.put(PAGE_API + 'update/'+id, {username, address, password, passwordnew, passwordrepeat, enabled, role, bankNumber, bankName }, httpOptions);

  }

  lockPage(id: Number, enabled: Boolean) {
    return this.http.get(PAGE_API + 'lock/' + id + '/' + enabled, httpOptions);
  }

  updatejoin(username: String, log: Boolean) {
    return this.http.post(PAGE_API + 'updatejoin/' + username + '/' + log, httpOptions);
  }

  changePassword(username: string, oldPassword: string, newPassword: string, confilmPassword: string): Observable<any> {
    return this.http.put(PAGE_API + 'password', { username, oldPassword, newPassword, confilmPassword }, httpOptions);
  }

  getPageByType(id: number, type: String): Observable<any> {
    return this.http.get(PAGE_API +'getbyType/'+ id +'/' + type, httpOptions);
  }
}