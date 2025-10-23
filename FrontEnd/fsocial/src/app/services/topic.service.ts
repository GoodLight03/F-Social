import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const TOPIC_API = "http://localhost:8080/api/topic/";
const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
  providedIn: 'root'
})
export class TopicService {

  constructor(private http: HttpClient) { }

  create(name: string, description: string): Observable<any> {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    return this.http.post(TOPIC_API + 'create', formData);
  }

  update(id: string,
    name: string,
    description: string): Observable<any> {
    const formData = new FormData();
    formData.append('id', id);
    formData.append('name', name);
    formData.append('description', description);


   return this.http.put(TOPIC_API + 'update/'+id, formData);

  }

  delete(id: Number) {
    return this.http.delete(TOPIC_API + 'delete/' + id, httpOptions);
  }

  getListTopic(): Observable<any> {
    return this.http.get(TOPIC_API + "alltopic", httpOptions);
  }

  getListUserAllByKey(key: String): Observable<any> {
    console.log('Key' + key);
    return this.http.get(TOPIC_API + 'search/' + key, httpOptions);
  }


  getUserId(id: number): Observable<any> {
    return this.http.get(TOPIC_API + id, httpOptions);
  }



  getListUser(): Observable<any> {
    return this.http.get(TOPIC_API + "agent", httpOptions);
  }
  

  getUserName(username: string): Observable<any> {
    let params = new HttpParams();
    params = params.append('username', username);
    return this.http.get(TOPIC_API + "username", { params: params })
  }

  


}
