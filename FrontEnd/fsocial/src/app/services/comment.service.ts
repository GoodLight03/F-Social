import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const COMMENT_API = "http://localhost:8080/api/comment/";
const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
  providedIn: 'root'
})
export class CommentService {

  constructor(private http: HttpClient) {}

  // Tạo comment mới
  createComment(content: string, IdAccout: number, IdPost: number): Observable<any> {
    const params = { content, IdAccout, IdPost };
    return this.http.post(COMMENT_API+'create', null, { params });
  }

  // Cập nhật comment
  updateComment(id: number, data: string): Observable<any> {
    return this.http.put(COMMENT_API+'update/'+id+'/' +data,httpOptions);
  }

  // Lấy comment theo id
  getCommentById(id: number): Observable<any> {
    return this.http.get(COMMENT_API+'getCommentId/'+id);
  }

  //  Xóa comment
  deleteComment(id: number): Observable<any> {
    return this.http.delete(COMMENT_API+'delete/'+id);
  }

  //  Lấy danh sách comment theo post
  getCommentsByPost(idPost: number): Observable<any[]> {
    return this.http.get<any[]>(COMMENT_API+'post/'+idPost);
  }
}
