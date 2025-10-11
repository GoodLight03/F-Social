import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const NOTIFICATION_API = "http://localhost:8080/api/notification/";
const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
  providedIn: 'root'
})
export class NotificationCallApiService {

  constructor(private http: HttpClient) { }

  createNotification(id: number, content: string, targetId: number, type: string): Observable<any> {
    const formData = new FormData();
    formData.append('content', content);
    formData.append('targetId', targetId.toString());
    formData.append('type', type);
    return this.http.post(NOTIFICATION_API + 'create/' + id, formData);
    //return this.http.post(NOTIFICATION_API + 'create'+ id, { content, targetId ,type}, httpOptions);
  }

  getListNotification(id: number): Observable<any> {
    return this.http.get(NOTIFICATION_API + "allnotification/" + id, httpOptions);
  }

  getListNotificationUnseen(id: number): Observable<any> {
    return this.http.get(NOTIFICATION_API + "allunseen/" + id, httpOptions);
  }

  deleteNotification(id: number): Observable<any> {
    return this.http.delete(NOTIFICATION_API + "delete/" + id, httpOptions);
  }

  deleteNotificationsList(ids: number[]): Observable<any> {
    return this.http.post(NOTIFICATION_API + "delete-multi", ids, httpOptions);
  }

  updateNotificationsList(ids: number[],status:string): Observable<any> {
    return this.http.post(NOTIFICATION_API + "update-status-multi/"+status, ids, httpOptions);
  }

  getListgetListNOAllByKey(key: string,id: number): Observable<any> {
    return this.http.get(NOTIFICATION_API + "search/" + key+'/'+id, httpOptions);
  }
  
}
