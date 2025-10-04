import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-sidebarpage',
  templateUrl: './sidebarpage.component.html',
  styleUrl: './sidebarpage.component.css'
})
export class SidebarpageComponent implements OnInit{
  onPage = true;
  ngOnInit(): void {
    this.onPage=false;
  }
  
}
