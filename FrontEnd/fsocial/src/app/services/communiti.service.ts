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
import { Notification } from '../models/notification';
import { NotificationService } from './notification.service';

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

    private notificationSubject: BehaviorSubject<Notification | null> = new BehaviorSubject<Notification | null>(null);

    constructor(private httpClient: HttpClient, private router: Router, private notificationService: NotificationService) {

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

                this.joinRoom(id);
                this.receivedMessage();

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

    // initConnectionSocket() {
    //     const url = 'http://localhost:8080/chat-socket'
    //     const socket = new SockJS(url);
    //     this.stompClient = Stomp.over(socket);

    //     // this.stompClient.reconnectDelay = 5000;
    //     // this.stompClient.heartbeatIncoming = 10000;
    //     // this.stompClient.heartbeatOutgoing = 10000;

    //     // this.stompClient.debug = () => { };
    // }

    initConnectionSocket() {
        const url = 'http://localhost:8080/chat-socket';

        // Truyền factory trả về SockJS mới mỗi lần reconnect
        this.stompClient = Stomp.over(() => new SockJS(url));

        // Bật reconnect + heartbeat nếu cần
        this.stompClient.reconnectDelay = 5000;
        this.stompClient.heartbeatIncoming = 10000;
        this.stompClient.heartbeatOutgoing = 10000;

        this.stompClient.debug = () => { };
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

    sendMessageV(roomId: number, text: string, id: number, idacount: number, chatId: number, name: string, photo: string) {
        const message: Message = {
            id: id,
            time: new Date().toISOString(),
            message: text,
            user: name,
            iduser: idacount,
            idConver: chatId,
            photo: photo,
        }
        this.chatConversation.messages.push(message);
        this.chatConversation.lastMessage = message.message;

        const sendData = { ...message, photo: "" };

        this.stompClient.send(`/app/chat/${roomId}`, {}, JSON.stringify(sendData))
        if (roomId !== this.idLastMessgeUser) {
            const index = this.conversations.findIndex(conv => conv.contact.idCus === roomId);
            const conversation = this.conversations.splice(index, 1)[0];
            this.conversations.unshift(conversation);
            this.idLastMessgeUser = roomId;
        }
    }


    sendMessage(roomId: number, text: string, id: number, idacount: number, chatId: number, name: string, photo: string) {
        const message: Message = {
            id: id,
            time: new Date().toISOString(),
            message: text,
            user: name,
            iduser: idacount,
            idConver: chatId,
            photo: photo,
        }

        const sendData = { ...message, photo: "" };

        try {
            this.stompClient.send(
                `/app/chat/${roomId}`,
                {},
                JSON.stringify(sendData)
            );

            // Gửi thành công → thêm vào giao diện
            this.chatConversation.messages.push(message);
            this.chatConversation.lastMessage = message.message;

        } catch (e) {
            this.notificationService.error("Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!");
        }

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
        console.log(conversations);

        const total = conversations.reduce((sum, conv) => {
            if (!conv.messages || conv.messages.length === 0) return sum;

            // Đếm số tin chưa đọc trong mỗi conversation
            const unreadCount = conv.messages.filter(
                (msg) => msg.iduser !== this.id
            ).length;

            return sum + unreadCount;
        }, 0);

        console.log('🔸 Total unread:', total);
        this.totalUnreadSubject.next(total);
    }

    receivedMessage() {
        this.getMessageSubject().subscribe((message: any) => {
            if (!message) return;

            if (
                this.hiddenConversationIds.has(message.iduser) ||
                this.hiddenConversationIds.has(message.idConver)
            ) {
                console.log('Bỏ qua tin nhắn từ cuộc trò chuyện bị ẩn');
                return;
            }

            // Nếu đang trong cuộc hội thoại này
            if (this.chatConversation && message.idConver === this.chatConversation.contact.idCon) {
                //  Không thêm nếu là tin do chính mình gửi
                if (message.iduser !== this.id) {
                    this.chatConversation.messages.push(message);
                    this.chatConversation.lastMessage = message.message;
                }
                this.conversationsSubject.next([...this.conversations]);
                return;
            }

            // Nếu chưa có conversation => load ẩn danh
            let index = this.conversations.findIndex(conv => conv.contact.idCon === message.idConver);
            if (index !== -1) {
                const conversation = this.conversations.splice(index, 1)[0];
                conversation.messages.push(message);
                conversation.lastMessage = message.message;
                conversation.viewed = false;
                this.conversations.unshift(conversation);
                this.conversationsSubject.next([...this.conversations]);
            } else {
                this.anonymousContact(message.idConver, this.id).subscribe((data: Contact) => {
                    if (data && data.idCon) {
                        const conversation: Conversation = {
                            contact: data,
                            messages: [message],
                            lastMessage: message.message,
                            viewed: false
                        };
                        this.conversations.push(conversation);
                        this.conversationsSubject.next([...this.conversations]);
                    }
                });
            }
        });
    }

    receivedMessageV() {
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

    private hiddenConversationIds: Set<number> = new Set<number>();
    hideConversation(idmem: number): void {
        // Xoá khỏi danh sách đang hiển thị
        this.conversations = this.conversations.filter(
            conv => conv.contact.id !== idmem
        );

        // Cập nhật lại BehaviorSubject để component tự update
        this.conversationsSubject.next([...this.conversations]);

        // Lưu vào danh sách ẩn
        this.hiddenConversationIds.add(idmem);

        console.log('Đã ẩn cuộc trò chuyện ID:', idmem);
    }
}