import { Component, OnInit } from '@angular/core';
import { ConfirmDialogData, ConfirmDialogService } from '../../services/dialog.service';

@Component({
  selector: 'app-dialogglobal',
  templateUrl: './dialogglobal.component.html',
  styleUrl: './dialogglobal.component.css'
})
export class DialogglobalComponent implements OnInit {
  visible = false;
  dialogData: ConfirmDialogData | null = null;
  inputValues: { [key: string]: any } = {};

  constructor(private confirmDialogService: ConfirmDialogService) { }

  ngOnInit(): void {
    this.confirmDialogService.onDialogRequest().subscribe(data => {
      this.dialogData = data;
      this.visible = true;
    });
  }

  onConfirm(result: boolean) {
    this.confirmDialogService.confirm(result);
    this.visible = false;
  }

}
