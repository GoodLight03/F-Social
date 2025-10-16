import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const LECTURER_API = "http://localhost:8080/api/lecturer/";
const httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
    providedIn: 'root'
})
export class LecturerService {

    constructor(private http: HttpClient) { }

    createLecturer(idfac: number,
        name: string,
        birth: string,        // yyyy-MM-dd
        position: string,
        degree: string,
        email: string,
        phoneNumber: string): Observable<any> {
        const formData = new FormData();
        formData.append('idfac', idfac.toString());
        formData.append('name', name);
        formData.append('birth', birth); // cần gửi dạng chuỗi yyyy-MM-dd
        formData.append('position', position);
        formData.append('degree', degree);
        formData.append('email', email);
        formData.append('phoneNumber', phoneNumber);

        return this.http.post(LECTURER_API + 'create', formData);
        //return this.http.post(LECTURER_API + 'create', { name, description}, httpOptions);
    }

    getListLecturer(): Observable<any> {
        return this.http.get(LECTURER_API + "all", httpOptions);
    }

    getListLecturerAllByKey(key: String): Observable<any> {
        console.log('Key' + key);
        return this.http.get(LECTURER_API + 'search/' + key, httpOptions);
    }

    getListLecturerAllByFac(id: string): Observable<any> {
        console.log('Key' + id);
        return this.http.get(LECTURER_API + 'allbyFac/' + id, httpOptions);
    }

    updateLecturer(id: number,idfaclty: number,
        name: string,
        birth: string,        // yyyy-MM-dd
        position: string,
        degree: string,
        email: string,
        phoneNumber: string): Observable<any> {
        const formData = new FormData();
        formData.append('idfaclty', idfaclty.toString());
        formData.append('name', name);
        formData.append('birth', birth); // cần gửi dạng chuỗi yyyy-MM-dd
        console.log(birth);
        formData.append('position', position);
        formData.append('degree', degree);
        formData.append('email', email);
        formData.append('phoneNumber', phoneNumber);

        return this.http.put(LECTURER_API + 'update/' + id, formData);
        //return this.http.put(LECTURER_API + 'update/'+id, {description}, httpOptions);

    }

    deleteLECTURER(id: Number): Observable<any> {
        return this.http.delete(LECTURER_API + 'delete/' + id , httpOptions);
    }

    getLECTURERId(id: number): Observable<any> {
        return this.http.get(LECTURER_API + id, httpOptions);
    }
}
