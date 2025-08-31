import { Component } from '@angular/core';

@Component({
  selector: 'app-school',
  templateUrl: './school.component.html',
  styleUrl: './school.component.css'
})
export class SchoolComponent {
 displayForm: boolean = false;

 showForm(){
    // this.onUpdate = false;
    // this.categoryForm ={
    //   name : null,
    //   price: null,
    //   address: null,
    //   description:null,
    //   stt:null,
    //   state:null,
    //   idAgent: null
    // }
    this.displayForm = true;
  }
}
