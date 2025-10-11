import { Component } from '@angular/core';

@Component({
  selector: 'app-fodel',
  templateUrl: './fodel.component.html',
  styleUrl: './fodel.component.css'
})
export class FodelComponent {
   displayForm: boolean = false;

   registerForm: any = {
    username: null,
    address: null,
    role: null,
  }

folders = [
    { name: 'Main', type: 'special', showMenu: false },
    { name: 'Transition', type: 'special', showMenu: false },
    { name: 'Img', showMenu: false },
    { name: 'Fonts', showMenu: false },
     { name: 'Img', showMenu: false },
    { name: 'Fonts', showMenu: false }
  ];

  files = [
    { name: 'main.php', type: 'PHP', showMenu: false },
    { name: 'preload.js', type: 'JS', showMenu: false }
  ];

  toggleFolderMenu(folder: any) {
    this.folders.forEach(f => f.showMenu = false);
    folder.showMenu = !folder.showMenu;
  }

  toggleFileMenu(file: any) {
    this.files.forEach(f => f.showMenu = false);
    file.showMenu = !file.showMenu;
  }

  renameItem(item: any) {
    const newName = prompt('Nhập tên mới:', item.name);
    if (newName) item.name = newName;
    item.showMenu = false;
  }

  deleteItem(list: any[], item: any) {
    if (confirm(`Bạn có chắc muốn xóa "${item.name}" không?`)) {
      const index = list.indexOf(item);
      if (index !== -1) list.splice(index, 1);
    }
  }

   showForm() {
    this.displayForm = true;
  }

  register(){}

   onSubmit(form: any) {
    if (form.invalid) {
      //this.notificationService.error('Điền đầy đủ và đúng định dạng thông tin')
      return;
    }
  }
}
