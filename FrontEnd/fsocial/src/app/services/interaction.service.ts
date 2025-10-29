import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const INTERAC_API = "http://localhost:8080/api/interaction/";
const httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
    providedIn: 'root'
})
export class InteractionService {

    constructor(private http: HttpClient) { }

    create(idP: Number, idA: Number,form:FormData): Observable<any> {

        return this.http.post(INTERAC_API + 'create/'+idA+'/'+idP, form);
      }

    delete(idA: Number,idP: Number): Observable<any> {
        return this.http.delete(INTERAC_API + 'delete/' + idA+'/'+ idP, httpOptions);
    }

}