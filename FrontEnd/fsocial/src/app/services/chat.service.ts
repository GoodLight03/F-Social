import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const MEMBER_API = "http://localhost:8080/api/member/";
const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
  providedIn: 'root'
})
export class ChatService {

  constructor(private http: HttpClient) { }

  addMember(u1: string, u2: string): Observable<any> {
    const formData = new FormData();
    formData.append('u1', u1);
    formData.append('u2', u2);
    return this.http.post(MEMBER_API + 'add', formData);
    //return this.http.post(USER_API + 'add', { username, address ,role}, httpOptions);
  }

  addMembeG(ac: string, gr: string): Observable<any> {
    const formData = new FormData();
    formData.append('ac', ac);
    formData.append('gr', gr);
    return this.http.post(MEMBER_API + 'addg', formData);
    //return this.http.post(USER_API + 'add', { username, address ,role}, httpOptions);
  }

  getMyChat(u1: string): Observable<any> {
    return this.http.get(MEMBER_API + 'getmychat/'+u1, httpOptions);
  }

  search(u1: string,name:string): Observable<any> {
    return this.http.get(MEMBER_API + 'search/'+u1+'/'+name, httpOptions);
  }

  removeChat(u1: number): Observable<any> {
    return this.http.put(MEMBER_API + 'removechat/'+u1, httpOptions);
  }
}