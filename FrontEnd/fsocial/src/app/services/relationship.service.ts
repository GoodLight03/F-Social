import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const RELATIONSHIP_API = "http://localhost:8080/api/relationship/";
const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
  providedIn: 'root'
})
export class RelationshipService {

  constructor(private http: HttpClient) { }

  create(idAc: number, idPag: number, status: string): Observable<any> {
    const formData = new FormData();
    formData.append('idAc', idAc.toString());
    formData.append('idPag', idPag.toString());
    formData.append('status', status);
    return this.http.post(RELATIONSHIP_API + 'create', formData);
  }


  update(idAc: string, idPag: string, status: string): Observable<any> {
    const formData = new FormData();
    formData.append('idAc', idAc);
    formData.append('idPag', idPag);
    formData.append('status', status);
    return this.http.put(RELATIONSHIP_API + 'update', formData);
  }

  delete(idAc: string, idPag: string) {
    return this.http.delete(RELATIONSHIP_API + 'delete/'+idAc+'/'+idPag,httpOptions);
  }

  createv(idAc: number, idPag: number, status: string): Observable<any> {
    const formData = new FormData();
    formData.append('idAc', idAc.toString());
    formData.append('idPag', idPag.toString());
    formData.append('status', status);
    return this.http.post(RELATIONSHIP_API + 'createv', formData);
  }


  updatev(id: string, status: string): Observable<any> {
    const formData = new FormData();
    formData.append('id', id);
    formData.append('status', status);
    return this.http.put(RELATIONSHIP_API + 'updatev', formData);
  }

  deletev(id: string) {
    return this.http.delete(RELATIONSHIP_API + 'deletev/'+id,httpOptions);
  }

  get(idAc: string, idPag: number) {
    return this.http.get(RELATIONSHIP_API + 'get/'+idAc+'/'+idPag,httpOptions);
  }

  getv(idAc: string, idPag: number) {
    return this.http.get(RELATIONSHIP_API + 'getv/'+idAc+'/'+idPag,httpOptions);
  }

  follow(idRe: number, idAc: string, idPag: number,follow: boolean) {
    return this.http.post(RELATIONSHIP_API + 'follow/'+idAc+'/'+idPag+'/'+idRe+'/'+follow,httpOptions);
  }

  getMemberStats(pageId: number, days: number) {
    return this.http.get<any[]>(RELATIONSHIP_API+'members/'+pageId+'/'+days,httpOptions);
  }

  // getPostStats(pageId: number, days: number) {
  //   return this.http.get<any[]>(`${this.baseUrl}/posts/${pageId}?days=${days}`);
  // }

}
