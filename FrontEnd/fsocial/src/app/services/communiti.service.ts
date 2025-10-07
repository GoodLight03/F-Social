
import { Injectable } from '@angular/core';
import { Stomp } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

import { BehaviorSubject } from 'rxjs';
import { Observable, throwError } from 'rxjs';
import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http'
import { catchError } from 'rxjs/operators';

import { Router } from '@angular/router';

import { Conversation } from '../models/conversation';
import { Contact } from '../models/contact';
import { Message } from '../models/mesage';

@Injectable({
    providedIn: 'root'
})
export class CommunitiService {
    private stompClient: any;
    private messageSubject: BehaviorSubject<Message | null> = new BehaviorSubject<Message | null>(null);

    private apiURL = "http://localhost:8080/";
    private id!: string;
    private contacts: Contact[] = [];
    private conversations: Conversation[] = [];
    private chatConversation!: Conversation;
    private idLastMessgeUser!: string;


    constructor(private httpClient: HttpClient, private router: Router) {

    }

    login(id: string): Observable<any> {
        return new Observable((observer) => {
            // this.loadUser(telephone, password).subscribe((data: User) => {
            this.id = id;
            //   console.log(this.user);
            this.loadContacts(id).subscribe((data: Contact[]) => {
                this.contacts = data;
                console.log(data);
                if (this.contacts) {

                    this.contacts.forEach(contact => {

                        this.loadChat(contact.id).subscribe((data: Message[]) => {
                            const conversation: Conversation = {
                                contact: contact,
                                messages: data,
                                lastMessage: '',
                                viewed: true
                            };
                            this.conversations.push(conversation);
                        })

                    });
                }
                this.initConnectionSocket();
                this.joinRoom(id);
                this.receivedMessage();
                // this.router.navigate(['']);
                observer.next(true); // Emite um valor vazio para indicar sucesso
                observer.complete();
            }, (error) => {
                observer.error(error);
            });
        }
        );
    }

    logout() {
        this.contacts = [];
        this.conversations = [];
    }

    initConnectionSocket() {
        const url = '//localhost:8080/chat-socket'
        const socket = new SockJS(url);
        this.stompClient = Stomp.over(socket);
    }

    joinRoom(roomId: string) {
        this.stompClient.connect({}, () => {
            this.stompClient.subscribe(`/topic/${roomId}`, (messages: any) => {
                console.log(messages.body);
                const messageContent = JSON.parse(messages.body);
                this.messageSubject.next(messageContent);
            })
        })
    }

    sendMessage(roomId: string, text: string, id: number, idacount: number, chatId: number) {
        const message: Message = {
            id: id,
            time: new Date().toISOString(),
            message: text,
            user: this.id,
            iduser: idacount,
            idConver: chatId,
        }
        this.chatConversation.messages.push(message);
        this.chatConversation.lastMessage = message.message;
        this.stompClient.send(`/app/chat/${roomId}`, {}, JSON.stringify(message))
        if (roomId !== this.idLastMessgeUser) {
            const index = this.conversations.findIndex(conv => conv.contact.name === roomId);
            const conversation = this.conversations.splice(index, 1)[0];
            this.conversations.unshift(conversation);
            this.idLastMessgeUser = roomId;
        }
    }

    getMessageSubject() {
        return this.messageSubject.asObservable();
    }

    // receivedMessage(){
    //   this.getMessageSubject().subscribe((message: any) => {
    //     console.log(message);
    //     if(this.chatConversation && message.user == this.chatConversation.contact.name){
    //       this.chatConversation.messages.push(message);
    //       this.chatConversation.lastMessage = message.message;
    //     }
    //     else{
    //     const index = this.conversations.findIndex(conv => conv.contact.name === message.user);
    //         if(index != -1) {
    //           const conversation = this.conversations.splice(index, 1)[0];
    //           conversation.messages.push(message);
    //           conversation.lastMessage = message.message;
    //           this.conversations.unshift(conversation);
    //           conversation.viewed = false;
    //         }
    //         else{
    //           this.anonymousContact(message.user).subscribe((data: Contact)=>{
    //             this.addContactInArray(data, true);
    //             const conversation: Conversation = {
    //               contact: data,
    //               messages: [message], 
    //               lastMessage: message.message,
    //               viewed: false
    //             }
    //             this.conversations.push(conversation);
    //             })
    //         }
    //       }
    //   });
    // }
    receivedMessage() {
        this.getMessageSubject().subscribe((message: any) => {

            // ✅ Nếu message null hoặc không có thuộc tính user => bỏ qua
            if (!message || !message.user) {
                console.warn('Nhận được message rỗng hoặc sai định dạng:', message);
                return;
            }

            console.log('Nhận được tin nhắn:', message);

            if (this.chatConversation && message.user === this.chatConversation.contact.name) {
                this.chatConversation.messages.push(message);
                this.chatConversation.lastMessage = message.message;
            } else {
                const index = this.conversations.findIndex(conv => conv.contact.name === message.user);
                if (index !== -1) {
                    const conversation = this.conversations.splice(index, 1)[0];
                    conversation.messages.push(message);
                    conversation.lastMessage = message.message;
                    this.conversations.unshift(conversation);
                    conversation.viewed = false;
                } else {
                    this.anonymousContact(message.user).subscribe((data: Contact) => {
                        this.addContactInArray(data, true);
                        const conversation: Conversation = {
                            contact: data,
                            messages: [message],
                            lastMessage: message.message,
                            viewed: false
                        };
                        this.conversations.push(conversation);
                    });
                }
            }
        });
    }



    httpOptions = {
        headers: new HttpHeaders({
            'Content-Type': 'application/json'
        })
    }


    loadContacts(id: String): Observable<any> {
        return this.httpClient.get<Contact[]>(this.apiURL + 'api/chats/loadcontact/' + id)
            .pipe(
                catchError(this.errorHandler)
            )
    }

    loadChat(id: number): Observable<any> {
        return this.httpClient.get<Message[]>(this.apiURL + 'api/chats/getChatMessage/' + id)
            .pipe(
                catchError(this.errorHandler)
            )
    }

    errorHandler(error: any) {
        let errorMessage = '';
        if (error.error instanceof ErrorEvent) {
            errorMessage = error.error.message;
        } else {
            errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
        }
        return throwError(errorMessage);
    }

    getContacts() {
        return this.contacts;
    }
    getContact(telephone: number): Contact | undefined {
        return this.contacts.find(contact => contact.telephone == telephone);
    }

    getConversations() {
        return this.conversations
    }


    addContactInArray(contact: Contact, anonymous: boolean) {
        if (!this.contacts) {
            this.contacts = [];
        }
        if (anonymous == false) {
            this.contacts.push(contact);
            const conversation: Conversation = {
                contact: contact,
                messages: [],
                lastMessage: '',
                viewed: true
            }
            this.conversations.push(conversation);
        }
        else {
            this.contacts.push(contact);
        }
    }

    deleteContactinArray(id: number) {
        const index = this.contacts.findIndex(contact => contact.id === id);

        if (index !== -1) {
            this.contacts.splice(index, 1);
        }

        const indexConversation = this.conversations.findIndex(conversation => conversation.contact.telephone === id);

        if (indexConversation !== -1) {
            this.contacts.splice(indexConversation, 1);
        }

    }

    anonymousContact(anonymousTelephone: string): Observable<any> {
        return this.httpClient.get<Contact>(this.apiURL + 'api/chats/anonymous/' + anonymousTelephone)
            .pipe(
                catchError(this.errorHandler)
            );
    }

    selectChatConversation(conversation: Conversation) {
        this.chatConversation = conversation;
        console.log(this.chatConversation);
    }
    getChatConversation() {
        return this.chatConversation;
    }

}