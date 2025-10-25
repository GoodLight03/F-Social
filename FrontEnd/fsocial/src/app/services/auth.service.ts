import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StorangeService } from './storange.service';
import { Users } from '../models/users';


const AUTH_API = "http://localhost:8080/api/auth/";
const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private http: HttpClient, private storang: StorangeService) { }


  login(username: string, password: string): Observable<any> {
    return this.http.post(AUTH_API + "login", { username, password }, httpOptions);
  }

  check(model: any): Observable<any> {
    return this.http.post(AUTH_API + "check/" + model.username+'/'+model.password, {},httpOptions);
  }

  reset(username: string): Observable<any> {
    return this.http.post(AUTH_API + "reset/" + username, {}, httpOptions);
  }

  logout(): Observable<any> {
    return this.http.post(AUTH_API + "logout", {}, httpOptions);
  }

  validateLoginDetails(user: Users) {
    window.sessionStorage.setItem("userdetails", JSON.stringify(user));
    //this.storang.saveUser(user);
    return this.http.get(AUTH_API + "login", { observe: 'response', withCredentials: true });
  }

}
