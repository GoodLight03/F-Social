export class Users {
    public id: number;
    public username: string;
    public address: string;
    public bankName: string;
    public bankNumber: string;
    public email : string;
    public password: string;
    public roles : string[];
    public role: string;
    public authorities: string;
    public statusMsg : string;
    public authStatus : string;
    public exp : number;
    
  
    constructor(id?: number,username?: string, bankName?: string,bankNumber?: string,address?: string, email?: string,  password?: string,roles?: [],role?: string, 
        authorities?:string,statusMsg?:string, authStatus?:string, exp? : number){
          this.id = id || 0;
          this.username = username || '';
          this.address = address || '';
          this.bankName = bankName || '';
          this.bankNumber = bankNumber || '';
          this.email = email || '';
          this.password = password || '';
          this.roles = roles || [];
          this.role=role||'';
          this.authorities = authorities || '';
          this.statusMsg = statusMsg || '';
          this.authStatus = authStatus || '';
          this.exp =exp || 0
    }
  
}
