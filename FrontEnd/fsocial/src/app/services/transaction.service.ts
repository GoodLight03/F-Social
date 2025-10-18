import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const TRANSACTION_API = "http://localhost:8080/api/transaction/";
const httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
    providedIn: 'root'
})
export class TransactionService {

    constructor(private http: HttpClient) { }

    payment(id: number, money: number, infor: string, user: string) {
        return this.http.get(TRANSACTION_API + "payment/" + id + "/" + money + "/" + infor + "/" + user, { responseType: 'text' });
    }
}



