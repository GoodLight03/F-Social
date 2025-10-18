import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const FOLDER_API = "http://localhost:8080/api/folder/";
const httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
    providedIn: 'root'
})
export class FolderService {

    constructor(private http: HttpClient) { }

    createFolder(idac: number,
        name: string,
        description: string): Observable<any> {
        const formData = new FormData();
        formData.append('name', name);
        formData.append('description', description);

        return this.http.post(FOLDER_API + 'create/'+idac, formData);
        //return this.http.post(LECTURER_API + 'create', { name, description}, httpOptions);
    }

    getListFolder(id: number): Observable<any> {
        return this.http.get(FOLDER_API + "all/"+id, httpOptions);
    }

    getListFoldernot(id: number): Observable<any> {
        return this.http.get(FOLDER_API + "foldersnot/"+id, httpOptions);
    }

    getListFoldernotid(id: number,idF:number): Observable<any> {
        return this.http.get(FOLDER_API + "foldersnotid/"+id+'/'+idF, httpOptions);
    }

    getListFolderAllByKey(key: String,id: number): Observable<any> {
        console.log('Key' + key);
        return this.http.get(FOLDER_API + 'search/' + key+'/'+id, httpOptions);
    }

    updateFolder(id: number,
        name: string,
        description: string): Observable<any> {
        const formData = new FormData();
        formData.append('name', name);
        formData.append('description', description);

        return this.http.put(FOLDER_API + 'update/' + id, formData);
        //return this.http.put(LECTURER_API + 'update/'+id, {description}, httpOptions);

    }

    deleteFolder(id: Number): Observable<any> {
        return this.http.delete(FOLDER_API + 'delete/' + id , httpOptions);
    }

    getFolderId(id: number): Observable<any> {
        return this.http.get(FOLDER_API + id, httpOptions);
    }
}
