import { Message } from './../models/mesage';

import { Injectable } from '@angular/core';
import { Stomp } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

import { BehaviorSubject } from 'rxjs';
import { Observable, throwError } from 'rxjs';
import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http'
import { catchError, tap } from 'rxjs/operators';

import { Router } from '@angular/router';

import { Conversation } from '../models/conversation';
import { Contact } from '../models/contact';

@Injectable({
    providedIn: 'root'
})
export class CommunitiService {
    private stompClient: any;
    private messageSubject: BehaviorSubject<Message | null> = new BehaviorSubject<Message | null>(null);

    private apiURL = "http://localhost:8080/";
    private id!: number;
    private contacts: Contact[] = [];
    private conversations: Conversation[] = [];

    private notifications: any[] = [];

    private conversationsSubject = new BehaviorSubject<Conversation[]>([]);
    private contactsSubject = new BehaviorSubject<Contact[]>([]);

    private chatConversation!: Conversation;
    private idLastMessgeUser!: number;
    userStatus: { [userId: number]: 'online' | 'offline' } = {};

    private totalUnreadSubject: BehaviorSubject<number> = new BehaviorSubject<number>(0);

    private notificationSubject: BehaviorSubject<any | null> = new BehaviorSubject<any | null>(null);

    constructor(private httpClient: HttpClient, private router: Router) {

    }

    login(id: number): Observable<any> {
        return new Observable((observer) => {
            // this.loadUser(telephone, password).subscribe((data: User) => {
            this.id = id;

            this.conversations = [];
            this.contacts = [];
            this.contactsSubject.next([]);
            this.conversationsSubject.next([]);

            console.log(this.id);
            this.loadContacts(id).subscribe((data: Contact[]) => {
                this.contacts = data;
                console.log(data);
                if (this.contacts) {

                    this.contacts.forEach(contact => {

                        this.loadChat(contact.idCon).subscribe((data: Message[]) => {
                            const conversation: Conversation = {
                                contact: contact,
                                messages: data,
                                lastMessage: '',
                                viewed: true
                            };
                            this.conversations.push(conversation);
                            this.conversationsSubject.next([...this.conversations]);
                            //this.joinRoom(contact.idCon);
                        })

                    });

                    console.log(this.conversations);
                    this.updateTotalUnread(this.conversations);
                }
                this.initConnectionSocket();
                // Gửi thông tin online
                //this.stompClient.send(`/app/status/${id}`, {}, JSON.stringify({ userId: this.id, status: 'online' }));
                this.joinRoom(id);
                this.receivedMessage();
                this.subscribeNotifications(id);

                // Subscribe các nhóm user thuộc về
                // const groupIds = this.user.groups.map(g => g.id);
                // this.subscribeGroups(groupIds);


                observer.next(true);
                observer.complete();
            }, (error) => {
                observer.error(error);
            });
        }
        );
    }

    logout() {
        console.log("Đã logout ")
        this.contactsSubject.next([]);
        this.conversationsSubject.next([]);
        this.contacts = [];
        this.conversations = [];
    }

    initConnectionSocket() {
        const url = '//localhost:8080/chat-socket'
        const socket = new SockJS(url);
        this.stompClient = Stomp.over(socket);
    }

    joinRoom(roomId: number) {
        console.log(roomId + "joint");
        this.stompClient.connect({}, () => {
            this.stompClient.subscribe(`/topic/${roomId}`, (messages: any) => {
                console.log(messages.body);
                const messageContent = JSON.parse(messages.body);
                this.messageSubject.next(messageContent);
            })
        })
    }

    sendMessage(roomId: number, text: string, id: number, idacount: number, chatId: number, name: string) {
        const message: Message = {
            id: id,
            time: new Date().toISOString(),
            message: text,
            user: name,
            iduser: idacount,
            idConver: chatId,
        }
        this.chatConversation.messages.push(message);
        this.chatConversation.lastMessage = message.message;
        this.stompClient.send(`/app/chat/${roomId}`, {}, JSON.stringify(message))
        if (roomId !== this.idLastMessgeUser) {
            const index = this.conversations.findIndex(conv => conv.contact.idCus === roomId);
            const conversation = this.conversations.splice(index, 1)[0];
            this.conversations.unshift(conversation);
            this.idLastMessgeUser = roomId;
        }
    }

    getMessageSubject() {
        return this.messageSubject.asObservable();
    }

    getTotalUnread(): Observable<number> {
        return this.totalUnreadSubject.asObservable();
    }

    private updateTotalUnread(conversations: Conversation[]) {
        const total = conversations.reduce((sum, conv) => {
            if (!conv.messages || conv.messages.length === 0) return sum;

            // Đếm tin cuối nếu là của người khác
            const lastMsg = conv.messages[conv.messages.length - 1];
            if (lastMsg.iduser !== this.id) {
                return sum + 1;
            }
            return sum;
        }, 0);

        console.log('🔸 Total unread:', total);
        this.totalUnreadSubject.next(total);
    }

    receivedMessage() {
        this.getMessageSubject().subscribe((message: any) => {
            console.log(message);
            if (this.chatConversation && message.iduser == this.chatConversation.contact.idCus) {
                this.chatConversation.messages.push(message);
                this.chatConversation.lastMessage = message.message;
            }
            else {
                const index = this.conversations.findIndex(conv => conv.contact.idCus === message.iduser);
                if (index != -1) {
                    const conversation = this.conversations.splice(index, 1)[0];
                    conversation.messages.push(message);
                    conversation.lastMessage = message.message;
                    this.conversations.unshift(conversation);
                    conversation.viewed = false;

                    this.conversationsSubject.next([...this.conversations]);

                    const currentTotal = this.totalUnreadSubject.value;
                    this.totalUnreadSubject.next(currentTotal + 1);
                }
                else {
                    this.anonymousContact(message.idConver, this.id).subscribe((data: Contact) => {
                        if (data && data.id && data.name) {
                            console.log(data);
                            this.addContactInArray(data, true);
                            const conversation: Conversation = {
                                contact: data,
                                messages: [message],
                                lastMessage: message.message,
                                viewed: false
                            }
                            this.conversations.push(conversation);
                            this.conversationsSubject.next([...this.conversations]);


                            const currentTotal = this.totalUnreadSubject.value;
                            this.totalUnreadSubject.next(currentTotal + 1);
                        }
                    })
                }
            }
        });
    }



    httpOptions = {
        headers: new HttpHeaders({
            'Content-Type': 'application/json'
        })
    }

    updateUserStatus(userId: number, status: 'online' | 'offline') {
        this.userStatus[userId] = status;
    }

    getConversationS() {
        return this.conversationsSubject.asObservable();
    }

    getContactS() {
        return this.contactsSubject.asObservable();
    }


    loadContacts(id: number): Observable<any> {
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

    anonymousContact(idCorv: number, id: number): Observable<any> {
        return this.httpClient.get<Contact>(this.apiURL + 'api/chats/anonymous/' + idCorv + '/' + id)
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


    // NOTIFY


    getNotificationSubject(): Observable<any> {
        return this.notificationSubject.asObservable();
    }

    getNotifications(): Observable<any[]> {
        return this.notificationSubject.asObservable();
    }

    loadNotifications(userId: number): Observable<any[]> {
        return this.httpClient.get<any[]>(`${this.apiURL}api/notifications/${userId}`).pipe(
            tap((data) => {
                this.notifications = data;
                this.notificationSubject.next([...this.notifications]);
            }),
            catchError(this.errorHandler)
        );
    }

    subscribeNotifications(userId: number) {
        // Mỗi user sẽ có 1 kênh riêng nhận thông báo
        console.log(`🛰️ Đăng ký nhận thông báo cho userId: ${userId}`);

        this.stompClient.connect({}, () => {
            this.stompClient.subscribe(`/topic/notify/${userId}`, (msg: any) => {
                const notification = JSON.parse(msg.body);
                console.log(' Nhận thông báo:', notification);
                this.notificationSubject.next(notification);
            });

            // Ngoài ra, nếu muốn nhận thông báo chung cho toàn hệ thống
            this.stompClient.subscribe(`/topic/notify/all`, (msg: any) => {
                const notification = JSON.parse(msg.body);
                console.log(' Nhận thông báo toàn hệ thống:', notification);
                this.notificationSubject.next(notification);
            });
        });
    }

    sendNotificationToUser(userId: number, title: string, content: string) {
        const notification = {
            title: title,
            content: content,
            time: new Date().toISOString(),
            toUser: userId
        };
        this.stompClient.send(`/app/notify/${userId}`, {}, JSON.stringify(notification));
    }

    sendNotificationToAll(title: string, content: string) {
        const notification = {
            title: title,
            content: content,
            time: new Date().toISOString(),
            toUser: 'ALL'
        };
        this.stompClient.send(`/app/notify/all`, {}, JSON.stringify(notification));
    }

    saveNotificationToServer(notification: any): Observable<any> {
        return this.httpClient.post(this.apiURL + 'api/notifications/save', notification)
            .pipe(
                catchError(this.errorHandler)
            );
    }

    //Nhóm??? 

    // this.user.groups.forEach(group => {
    //     this.subscribeGroupNotifications(group.id);
    // });

    subscribeGroups(groupIds: number[]) {
        if (!this.stompClient || !this.stompClient.connected) {
            console.warn(" Socket chưa sẵn sàng, chưa thể subscribe nhóm.");
            return;
        }

        groupIds.forEach(groupId => {
            console.log(`Đăng ký nhóm ${groupId}`);
            this.stompClient.subscribe(`/topic/notify/group/${groupId}`, (msg: any) => {
                const notification = JSON.parse(msg.body);
                console.log(` Nhận thông báo từ nhóm ${groupId}:`, notification);
                this.notificationSubject.next(notification);
            });
        });
    }

    sendNotificationToGroup(groupId: number, title: string, content: string) {
        const notification = {
            title: title,
            content: content,
            time: new Date().toISOString(),
            toGroup: groupId
        };
        this.stompClient.send(`/app/notify/group/${groupId}`, {}, JSON.stringify(notification));
    }

    //Rời nhóm
    // unsubscribeGroup(groupId: number) {
    //     if (this.stompClient) {
    //         const subscription = this.groupSubscriptions[groupId];
    //         if (subscription) {
    //             subscription.unsubscribe();
    //             delete this.groupSubscriptions[groupId];
    //             console.log(` Hủy đăng ký nhóm ${groupId}`);
    //         }
    //     }
    // }

}