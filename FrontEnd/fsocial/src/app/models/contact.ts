export interface Contact{
    id:number;
    telephone: number;
    nickname: string;
    name: string;
    photo: string;
    status: string;
    idCon:number;
    idCus:number;
    idPg:number;
    type: 'PRIVATE' | 'GROUP';
    time:Date
}