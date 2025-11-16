import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const POST_API = "http://localhost:8080/api/post/";
const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
  providedIn: 'root'
})
export class PostService {

  constructor(private http: HttpClient) { }

   //  Tạo bài đăng mới
  createPost(formData: FormData): Observable<any> {
    return this.http.post(POST_API + 'create', formData);
  }

  //  Cập nhật bài đăng
  updatePost(id: number, formData: FormData): Observable<any> {
    return this.http.put(POST_API + 'update/' + id, formData);
  }

  //  Xóa bài đăng
  deletePost(id: number): Observable<any> {
    return this.http.delete(POST_API+'delete/' + id,httpOptions);
  }

  //  Tìm kiếm bài đăng theo keyword
  searchPost(keyword: string): Observable<any> {
    return this.http.get(POST_API + 'search?keyword=' + encodeURIComponent(keyword));
  }

  //  Duyệt bài đăng
  approvePost(id: number): Observable<any> {
    return this.http.put(POST_API + 'approvev/' + id, {}, httpOptions);
  }

  //  Lấy danh sách bài đang chờ duyệt
  getPendingPosts(): Observable<any> {
    return this.http.get(POST_API + 'pending');
  }

  //  Lấy bài đăng theo pageId và accountId
  getPostsByPageAndAccount(pageId: number, accountId: number): Observable<any> {
    return this.http.get(POST_API + `page/${pageId}/account/${accountId}`);
  }

  //  Lấy các bài đăng hiển thị trên Feed của account
  getFeedPosts(accountId: number): Observable<any> {
    return this.http.get(POST_API + `feed/${accountId}`);
  }

  getPostId(idP: number,idA:number): Observable<any> {
    return this.http.get(POST_API + `get/${idP}/${idA}`);
  }

   pendingforum(): Observable<any> {
    return this.http.get(POST_API + 'pending/forum' );
  }

   pendinggroup(id: number): Observable<any> {
    return this.http.get(POST_API + 'pending/group/' + id);
  }

  approvePostBlog(id: number): Observable<any> {
    return this.http.get(POST_API + 'approved/' + id);
  }

  savedPostBlog(id: number): Observable<any> {
    return this.http.get(POST_API + 'saved/' + id);
  }

  searchPostBlog(id: number, key:string): Observable<any> {
    return this.http.get(POST_API + 'saved/search/' + id+'/'+key);
  }

  getPosts(page:number,size:number): Observable<any> {
    return this.http.get(POST_API + 'posts?page=' + page+'&size='+size);
  }

}