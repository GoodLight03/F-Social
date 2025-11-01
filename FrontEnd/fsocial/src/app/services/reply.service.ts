import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const REPLY_API = 'http://localhost:8080/api/reply/';
const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
  providedIn: 'root'
})
export class ReplyService {

  constructor(private http: HttpClient) {}

  //  Tạo reply mới
  createReply(content: string, idAccout: number, idComment: number): Observable<any> {
    const params = { content, idAccout, idComment };
    return this.http.post(REPLY_API + 'create', null, { params });
  }

  // Cập nhật reply
  updateReply(id: number, data: string): Observable<any> {
    return this.http.put(REPLY_API + 'update/' + id+'/'+ data, httpOptions);
  }

  //  Lấy reply theo ID
  getReplyById(id: number): Observable<any> {
    return this.http.get(REPLY_API + 'getID/' + id);
  }

  //  Xóa reply
  deleteReply(id: number): Observable<any> {
    return this.http.delete(REPLY_API + 'delete/' + id);
  }

  // Lấy danh sách reply theo comment cha
  getRepliesByComment(idComment: number): Observable<any[]> {
    return this.http.get<any[]>(REPLY_API + 'getreply/' + idComment);
  }
}
