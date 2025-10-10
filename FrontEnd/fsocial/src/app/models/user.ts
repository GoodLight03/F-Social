import { Contact } from "./contact";


export interface User{
    id:number;
    telephone:number;
    username: string;
    password: string;
    photo: string;
    status: string;
    contacts: Contact[];
}