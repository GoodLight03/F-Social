import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class StorangeserviceService {
  constructor() { }

  clean(): void {
    window.sessionStorage.clear();
  }

  saveItem(key: string, value: string): void {
    window.sessionStorage.removeItem(key);
    window.sessionStorage.setItem(key, value);
  }
  
  getItem(key: string): string {
    if (typeof window !== 'undefined') {
      const value = window.sessionStorage.getItem(key);
      if (value) {
        return value;
      }

    }

    return "";
  }

}
