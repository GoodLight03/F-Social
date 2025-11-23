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

    getListAllTran(): Observable<any> {
        return this.http.get(TRANSACTION_API + "all", httpOptions);
    }

    getListClassroomAllByKey(key: String): Observable<any> {
        console.log('Key' + key);
        return this.http.get(TRANSACTION_API + 'search/' + key, httpOptions);
    }

    exportToExcel() {
        return this.http.get(TRANSACTION_API + 'export', {
            responseType: 'blob'
        });
    }

    downloadReport(): Observable<ArrayBuffer> {
        return this.http.get(TRANSACTION_API + 'download', { responseType: 'arraybuffer' });
    }

    importExcel(file: File) {
        const formData = new FormData();
        formData.append('file', file);
        return this.http.post(TRANSACTION_API + 'importexcel', formData, { responseType: 'text' });
    }

    report(): Observable<any> {
        return this.http.get(TRANSACTION_API + "report", httpOptions);
    }

    reportPage(id:Number): Observable<any> {
        return this.http.get(TRANSACTION_API + "reportpage/"+id, httpOptions);
    }
}



