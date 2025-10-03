import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const CLASS_API = "http://localhost:8080/api/classroom/";
const httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
    providedIn: 'root'
})
export class ClassroomService {

    constructor(private http: HttpClient) { }

    createClassroom(idfac: number,
        idlec: number,
        name: string,
        major: string,        
        course: string): Observable<any> {
        const formData = new FormData();
        formData.append('idfac', idfac.toString());
        formData.append('idlec', idlec.toString());
        formData.append('name', name);
        formData.append('major', major); 
        formData.append('course', course);

        return this.http.post(CLASS_API + 'create', formData);
        //return this.http.post(LECTURER_API + 'create', { name, description}, httpOptions);
    }

    getListClassroom(): Observable<any> {
        return this.http.get(CLASS_API + "all", httpOptions);
    }

    getListClassroomAllByKey(key: String): Observable<any> {
        console.log('Key' + key);
        return this.http.get(CLASS_API + 'search/' + key, httpOptions);
    }

    updateClassroom(id: number,idfac: number,
        idlec: number,
        name: string,
        major: string,        
        course: string): Observable<any> {
        const formData = new FormData();
        formData.append('idfac', idfac.toString());
        formData.append('idlec', idlec.toString());
        formData.append('name', name);
        formData.append('major', major); 
        formData.append('course', course);

        return this.http.put(CLASS_API + 'update/' + id, formData);
        //return this.http.put(LECTURER_API + 'update/'+id, {description}, httpOptions);

    }

    deleteClassroom(id: Number): Observable<any> {
        return this.http.delete(CLASS_API + 'delete/' + id , httpOptions);
        //return this.http.get(LECTURER_API + 'delete/' + id, httpOptions);
    }

    getClassroomId(id: number): Observable<any> {
        return this.http.get(CLASS_API + id, httpOptions);
    }
}
