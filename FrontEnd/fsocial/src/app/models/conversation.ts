import { Contact } from "./contact";
import { Message } from "./mesage";


export interface Conversation{
    contact: Contact;
    messages: Message[];
    lastMessage:string;
    viewed:boolean;
}