import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const STUDENT_API = "http://localhost:8080/api/student/";
const httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
    providedIn: 'root'
})
export class StudentsService {

    constructor(private http: HttpClient) { }

    createStudent(idcl: number,id: string,
        name: string,
        birth: string,        // yyyy-MM-dd
        email: string,
        phoneNumber: string): Observable<any> {
        const formData = new FormData();
        formData.append('idcl', idcl.toString());
        formData.append('id', id);
        formData.append('name', name);
        formData.append('birth', birth); // cần gửi dạng chuỗi yyyy-MM-dd
        formData.append('email', email);
        formData.append('phoneNumber', phoneNumber);

        return this.http.post(STUDENT_API + 'create', formData);
        //return this.http.post(LECTURER_API + 'create', { name, description}, httpOptions);
    }

    getListStudent(): Observable<any> {
        return this.http.get(STUDENT_API + "all", httpOptions);
    }

    getListStudentAllByKey(key: String): Observable<any> {
        console.log('Key' + key);
        return this.http.get(STUDENT_API + 'search/' + key, httpOptions);
    }

    updateStudent(id: string,
        idcl: number,
        name: string,
        birth: string,    
        email: string,
        phoneNumber: string): Observable<any> {
        const formData = new FormData();
        formData.append('idcl', idcl.toString());
        formData.append('name', name);
        formData.append('birth', birth); // cần gửi dạng chuỗi yyyy-MM-dd
        console.log(birth);
        formData.append('id', id);
        formData.append('email', email);
        formData.append('phoneNumber', phoneNumber);

        return this.http.put(STUDENT_API + 'update/' + id, formData);
        //return this.http.put(LECTURER_API + 'update/'+id, {description}, httpOptions);

    }

    deleteStudent(id: Number): Observable<any> {
        return this.http.delete(STUDENT_API + 'delete/' + id , httpOptions);
    }

    getStudentId(id: number): Observable<any> {
        return this.http.get(STUDENT_API + id, httpOptions);
    }
}
