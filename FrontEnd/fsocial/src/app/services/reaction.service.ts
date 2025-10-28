import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const REAC_API = "http://localhost:8080/api/reaction/";
const httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
    providedIn: 'root'
})
export class ReactionService {

    constructor(private http: HttpClient) { }

    create(idP: Number, idA: Number): Observable<any> {

        return this.http.post(REAC_API + 'create/'+idA+'/'+idP, {});
      }

    delete(id: Number): Observable<any> {
        return this.http.delete(REAC_API + 'delete/' + id , httpOptions);
    }

}