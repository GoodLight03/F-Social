import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ScanResponse } from '../models/scan-response.interface';

@Injectable({
  providedIn: 'root'
})
export class DocumentScanService {
  private apiUrl = 'http://localhost:8080/api/document';
  constructor(private http: HttpClient) {}

  scanDocument(file: File): Observable<ScanResponse> {
    const formData = new FormData();
    formData.append('file', file);
    //return this.http.post<ScanResponse>('/api/document/scan', formData);
     return this.http.post<ScanResponse>(`${this.apiUrl}/scan`, formData, {
      responseType: 'json'
    });
  }

  checkHealth(): Observable<string> {
    //return this.http.get('/api/document/health', { responseType: 'text' });
     return this.http.get(`${this.apiUrl}/health`, { responseType: 'text' });
  }
}
