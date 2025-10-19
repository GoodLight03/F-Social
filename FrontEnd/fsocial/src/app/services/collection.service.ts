import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const COLLECTION_API = "http://localhost:8080/api/collection/";
const httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
    providedIn: 'root'
})
export class CollectionService {

    constructor(private http: HttpClient) { }

    create(idAC: number,
        idFodel: number,
        idF: number,
        quantity: number): Observable<any> {
        const formData = new FormData();
        formData.append('idAC', idAC.toString());
        formData.append('idFodel', idFodel.toString());
        formData.append('idF', idF.toString());
        formData.append('quantity', quantity.toString());
        console.log(idAC + idFodel + idF);

        return this.http.post(COLLECTION_API + 'create', formData);
        //return this.http.post(LECTURER_API + 'create', { name, description}, httpOptions);
    }

    getByFolder(idF: number): Observable<any> {
        return this.http.get(COLLECTION_API + "folder/" + idF, httpOptions);
    }

    updateClassroom(idColec: number, idFodel: number,
        idF: number, quantity: number,status:string): Observable<any> {
        const formData = new FormData();
        formData.append('idColec', idColec.toString());
        formData.append('idFodel', idFodel.toString());
        formData.append('idF', idF.toString());
        formData.append('quantity', quantity.toString());
        formData.append('status', status.toString());
        return this.http.put(COLLECTION_API + 'update', formData);
        //return this.http.put(LECTURER_API + 'update/'+id, {description}, httpOptions);

    }

    updateDone(idColec: number,status:string): Observable<any> {
        const formData = new FormData();
        formData.append('idColec', idColec.toString());
        formData.append('status', status.toString());
        return this.http.put(COLLECTION_API + 'updatedone', formData);
        //return this.http.put(LECTURER_API + 'update/'+id, {description}, httpOptions);

    }

    deleteCollect(id: Number): Observable<any> {
        return this.http.delete(COLLECTION_API + 'delete/' + id, httpOptions);
        //return this.http.get(LECTURER_API + 'delete/' + id, httpOptions);
    }

    getClassroomId(id: number): Observable<any> {
        return this.http.get(COLLECTION_API + id, httpOptions);
    }

    getTransactionACId(id: number): Observable<any> {
        return this.http.get(COLLECTION_API + "transaction/" + id, httpOptions);
    }

    getTransactionFileId(id: number): Observable<any> {
        return this.http.get(COLLECTION_API + "transactionorder/" + id, httpOptions);
    }
}
