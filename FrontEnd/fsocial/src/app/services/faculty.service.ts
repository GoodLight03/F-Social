import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const FACULTY_API = "http://localhost:8080/api/faculty/";
const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
  providedIn: 'root'
})
export class FacultyService {

  constructor(private http: HttpClient) { }

  createFaculty(name: string, description: string): Observable<any> {
   const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    console.log(name+description)

    return this.http.post(FACULTY_API + 'create', formData);
    //return this.http.post(FACULTY_API + 'create', { name, description}, httpOptions);
  }

  getListFaculty(): Observable<any> {
    return this.http.get(FACULTY_API + "all", httpOptions);
  }

  getListFacultyAllByKey(key: String): Observable<any> {
    console.log('Key' + key);
    return this.http.get(FACULTY_API +'search/'+ key, httpOptions);
  }

  updateFaculty(id: string,name: string,
    description: string): Observable<any> {
    const formData = new FormData();
    formData.append('id', id);
    formData.append('name', name);
    formData.append('description', description);

   return this.http.put(FACULTY_API + 'update/'+id, formData);
    //return this.http.put(FACULTY_API + 'update/'+id, {description}, httpOptions);

  }

  deleteFaculty(id: Number):Observable<any> {
    return this.http.delete(FACULTY_API + 'delete/' + id , httpOptions);
  }

  getFacultyId(id: number): Observable<any> {
    return this.http.get(FACULTY_API + id, httpOptions);
  }
}
