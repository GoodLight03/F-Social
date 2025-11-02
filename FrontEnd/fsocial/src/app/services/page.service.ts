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

  createPage(Pagename: string, address: string, role: string): Observable<any> {
    const formData = new FormData();
    formData.append('Pagename', Pagename);
    formData.append('address', address);
    formData.append('role', role);
    return this.http.post(PAGE_API + 'add', formData);
    //return this.http.post(Page_API + 'add', { Pagename, address ,role}, httpOptions);
  }

  getListPage(): Observable<any> {
    return this.http.get(PAGE_API + "agent", httpOptions);
  }

  getListPageAll(): Observable<any> {
    return this.http.get(PAGE_API + "all", httpOptions);
  }

  getListPageAllByKey(id: number, key: String): Observable<any> {
    console.log('Key' + key);
    return this.http.get(PAGE_API + 'search/' + id + '/' + key, httpOptions);
  }

  getPageName(Pagename: string): Observable<any> {
    let params = new HttpParams();
    params = params.append('Pagename', Pagename);
    return this.http.get(PAGE_API + "Pagename", { params: params })
  }

  getDetail(id: Number): Observable<any> {
    let params = new HttpParams();
    return this.http.get(PAGE_API + "detail", { params: params })
  }

  updateProfile(id: string,
    Pagename: string,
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
    formData.append('Pagename', Pagename);
    formData.append('address', address);

    if (password) formData.append('password', password);
    if (passwordnew) formData.append('passwordnew', passwordnew);
    if (passwordrepeat) formData.append('passwordrepeat', passwordrepeat);

    formData.append('enabled', String(enabled));

    if (role) formData.append('role', role);
    if (bankNumber) formData.append('bankNumber', bankNumber);
    if (bankName) formData.append('bankName', bankName);


    // return this.http.put(Page_API + 'update', formData);
    return this.http.put(PAGE_API + 'update/' + id, { Pagename, address, password, passwordnew, passwordrepeat, enabled, role, bankNumber, bankName }, httpOptions);

  }

  updatejoin(Pagename: String, log: Boolean) {
    return this.http.post(PAGE_API + 'updatejoin/' + Pagename + '/' + log, httpOptions);
  }

  changePassword(Pagename: string, oldPassword: string, newPassword: string, confilmPassword: string): Observable<any> {
    return this.http.put(PAGE_API + 'password', { Pagename, oldPassword, newPassword, confilmPassword }, httpOptions);
  }

  getPageByType(id: number, type: String): Observable<any> {
    return this.http.get(PAGE_API + 'getbyType/' + id + '/' + type, httpOptions);
  }

  getPageById(id: number): Observable<any> {
    return this.http.get(PAGE_API + 'get/' + id, httpOptions);
  }

  getPageSuggest(id: number): Observable<any> {
    return this.http.get(PAGE_API + 'suggest/' + id, httpOptions);
  }

  getPagesByAccountType(idAc: string, type: string): Observable<any> {
    return this.http.get(PAGE_API + 'pages?idAc=' + idAc + '&type=' + type, httpOptions);
  }

  getPagesByAccountTypeRequest(idAc: string, type: string): Observable<any> {
    return this.http.get(PAGE_API + 'request?idAc=' + idAc + '&type=' + type, httpOptions);
  }

  getPagesByAccountTypeccountTypeBlocck(idAc: string, type: string): Observable<any> {
    return this.http.get(PAGE_API + 'block?idAc=' + idAc + '&type=' + type, httpOptions);
  }

  createPages(id:number,formData: FormData): Observable<any> {
    // Không cần set Content-Type vì HttpClient sẽ tự đặt boundary khi là FormData
    return this.http.post(PAGE_API + 'create/'+id, formData);
  }


  updatePages( formData: FormData): Observable<any> {
    return this.http.put(PAGE_API + 'update', formData);
  }

  getPageByTypeV(id: number, type: String): Observable<any> {
    return this.http.get(PAGE_API + 'alltype/' + id + '/' + type, httpOptions);
  }

  getPageByTypeForMe(id: number, type: String): Observable<any> {
    return this.http.get(PAGE_API + 'allforme/' + id + '/' + type, httpOptions);
  }

  searchtPageByTypeForMe(id: number, type: String, key: String): Observable<any> {
    return this.http.get(PAGE_API + 'searchallforme/' + id + '/' + type+ '/' + key, httpOptions);
  }

  findProfilePagesByPageIdAndTypeAndName(id: number, type: String, key: String): Observable<any> {
    return this.http.get(PAGE_API + 'searchmember/' + id + '/' + type+ '/' + key, httpOptions);
  }

  lockPage(id: Number, enabled: String) {
    return this.http.get(PAGE_API + 'lock/' + id + '/' + enabled, httpOptions);
  }

  findProfilePagesByPageIdAndType(id: number, type: String): Observable<any> {
    return this.http.get(PAGE_API + 'member/' + id + '/' + type, httpOptions);
  }

   profile(id: number): Observable<any> {
    return this.http.get(PAGE_API + 'profile/' + id, httpOptions);
  }

  deleteP(id: number): Observable<any> {
      return this.http.delete(PAGE_API+'delete/' + id,httpOptions);
    }

}