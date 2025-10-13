import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const FILES_API = "http://localhost:8080/api/files/";
const httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
    providedIn: 'root'
})
export class FilesService {

    constructor(private http: HttpClient) { }

    createFile(
        name: string,
        description: string,
        file: File,
        img: File,
        type: string,
        price: number,
        note: string,
        quantity: number,
        idAc: number
    ): Observable<any> {
        const formData = new FormData();
        formData.append('name', name);
        formData.append('description', description);
        formData.append('file', file);
        formData.append('img', img);
        formData.append('type', type);
        formData.append('price', price.toString());
        formData.append('note', note);
        formData.append('quantity', quantity.toString());
        formData.append('idAc', idAc.toString());

        console.log(
            '🧾 Sending:',
            formData.get('name'),
            formData.get('idAc')
        );

        return this.http.post(FILES_API + 'create', formData);
    }

    getListAllfile(): Observable<any> {
        return this.http.get(FILES_API + 'all', httpOptions);
    }

    getListAllfileStatus(status: string): Observable<any> {
        return this.http.get(FILES_API + 'allbystatus/' + status, httpOptions);
    }

    getListFgetListFileAllByKey(key: String): Observable<any> {
        console.log('Key' + key);
        return this.http.get(FILES_API + 'search/' + key, httpOptions);
    }

    updateFile(
        id: number,
        name: string,
        description: string,
        file: File,
        img: File,
        type: string,
        price: number,
        note: string,
        quantity: number,
        idAc: string
    ): Observable<any> {
        const formData = new FormData();
        formData.append('name', name);
        formData.append('description', description);
        formData.append('file', file);
        formData.append('img', img);
        formData.append('type', type);
        formData.append('price', price.toString());
        formData.append('note', note);
        formData.append('quantity', quantity.toString());
        formData.append('idAc', idAc);

        console.log(
            '🧾 Sending:',
            formData.get('name'),
            formData.get('idAc')
        );

        return this.http.put(FILES_API + 'update/' + id, formData);
    }

    deleteFile(id: Number): Observable<any> {
        return this.http.delete(FILES_API + 'delete/' + id, httpOptions);
    }

    getFileId(id: number): Observable<any> {
        return this.http.get(FILES_API + id, httpOptions);
    }

    getFileIdAcount(id: number): Observable<any> {
        return this.http.get(FILES_API + 'account/' + id, httpOptions);
    }

    getSearchAll(key: string): Observable<any> {
        return this.http.get(FILES_API + 'search/' + key, httpOptions);
    }

    getSearchMy(key: string, id: number): Observable<any> {
        return this.http.get(FILES_API + 'mysearch/' + key + '/' + id, httpOptions);
    }

    getSearchStatus(key: string, status: string): Observable<any> {
        return this.http.get(FILES_API + 'searchStatus/' + key + '/' + status, httpOptions);
    }
    updateStatus(id: number, status: string): Observable<any> {
        return this.http.put(FILES_API + 'updatestatus/' + id + '/' + status, httpOptions);
    }

}
