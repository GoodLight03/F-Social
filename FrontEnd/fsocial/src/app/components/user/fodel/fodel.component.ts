import { Component, OnInit } from '@angular/core';
import { NotificationService } from '../../../services/notification.service';
import { StorangeService } from '../../../services/storange.service';
import { SearchService } from '../../../services/search.service';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { FolderService } from '../../../services/fodel.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-fodel',
  templateUrl: './fodel.component.html',
  styleUrl: './fodel.component.css'
})
export class FodelComponent implements OnInit {


  displayForm: boolean = false;

  registerForm: any = {
    id: null,
    name: null,
    description: null,
  }

  listfolders: any;

  onUpdate: boolean = false;

  idAC=0;

  linktrans=''


  constructor(private storageService: StorangeService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
    , private folderService: FolderService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.idAC=this.storageService.getUser().id;

    console.log("ID-AC"+this.idAC);

    this.linktrans='/transaction/' + this.idAC;

    this.getListgetListFodel(this.storageService.getUser().id);

    this.searchService.keyword$.subscribe(keyword => {

      console.log('Search keyword for this child:', keyword);
    });

    this.searchService.submit$.subscribe(keyword => {

      console.log('Child component search submit:', keyword);
      this.getListFolderByKey(keyword);
    });
  }

  openFolder(folder: any) {
    // Nếu tên là "Main" thì chuyển trang
    if (folder.name === 'Main' || folder.name === 'Transaction') {
      console.log('Không phải folder Main:', folder.name);
      
    } else {
      this.router.navigate(['/collection', folder.id]);
    }
  }

  onSubmit(form: any) {

    if (form.invalid) {
      return;
    }

    if (this.onUpdate) {
      this.update();
    } else {
      this.create();
    }
  }

  create(): void {
    const {
      name,
      description,
    } = this.registerForm;
    console.log(this.registerForm);
    this.folderService.createFolder(
      this.storageService.getUser().id,
      name,
      description).subscribe({
        next: res => {
          this.notificationService.success('Đăng ký thành công')
          this.displayForm = false;
          this.getListgetListFodel(this.storageService.getUser().id);
        }, error: err => {
          if (err.status === 409) {
            this.getListgetListFodel(this.storageService.getUser().id);
            this.notificationService.success('Đăng ký thành công');
          } else {
            this.notificationService.error(err.error.message);
          }

        }
      })
  }

  getListgetListFodel(id: number) {
    this.folderService.getListFolder(id).subscribe({
      next: res => {
        this.listfolders = res;
        console.log(res);
      }, error: err => {
        console.log(err);
      }
    })
  }

  getListFolderByKey(key: String) {
    console.log('Keyhi:' + key);
    if (!key || key.trim() === '') {
      console.log('Nha:' + key);
      this.getListgetListFodel(this.storageService.getUser().id);
    } else {
      this.folderService.getListFolderAllByKey(key, this.storageService.getUser().id).subscribe({
        next: res => {
          this.listfolders = res;
          console.log(res);
        }, error: err => {
          console.log(err);
        }
      })
    }

  }
  update() {
    const {
      id,
      name,
      description,
    } = this.registerForm;
    this.folderService.updateFolder(
      id,
      name,
      description).subscribe({
        next: res => {
          this.getListgetListFodel(this.storageService.getUser().id);
          this.notificationService.success('Cập nhật thành công')
          this.displayForm = false;
        }, error: err => {
          this.notificationService.error(err.error.message);
        }
      })
  }

  delete(iddl: Number) {
    const { id } = this.registerForm.id;
    this.folderService.deleteFolder(this.registerForm.id).subscribe({
      next: res => {

        this.notificationService.success('Xóa thành công')
        this.getListgetListFodel(this.storageService.getUser().id);
        //this.deleteForm = false;
      }, error: err => {
        this.notificationService.error('Xóa thất bại')
      }
    })
  }

  deleteFac(category: any) {
    this.registerForm.id = category.id;
    this.dialogService.openDialog({
      title: 'Xác nhận',
      message: `Bạn có chắc muốn xóa <b>${category.name}</b>?`,
      data: category.id
    }).subscribe(result => {
      if (result) {
        console.log('Xóa Folder với id:', category.id);
        this.delete(category.id);
      } else {
        console.log('Cancel khóa');
      }
    });
  }



  onUpdateForm(category: any) {
    this.onUpdate = true;
    this.displayForm = true;
    this.registerForm.id = category.id;
    this.registerForm.name = category.name;
    this.registerForm.description = category.description;

  }

  showForm() {
    this.onUpdate = false;
    this.registerForm = {
      id: null,
      name: null,
      description: null
    }

    this.displayForm = true;
  }
}
