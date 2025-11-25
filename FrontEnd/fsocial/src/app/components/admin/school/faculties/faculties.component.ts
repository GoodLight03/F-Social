import { Component, OnInit } from '@angular/core';
import { StorangeService } from '../../../../services/storange.service';
import { FacultyService } from '../../../../services/faculty.service';
import { NotificationService } from '../../../../services/notification.service';
import { SearchService } from '../../../../services/search.service';
import { ConfirmDialogService } from '../../../../services/dialog.service';

@Component({
  selector: 'app-faculties',
  templateUrl: './faculties.component.html',
  styleUrl: './faculties.component.css'
})
export class FacultiesComponent implements OnInit {
  displayForm: boolean = false;

  listFaculty: any;

  lockForm: boolean = false;

  registerForm: any = {
    id: null,
    name: null,
    description: null,
  }

  onUpdate: boolean = false;

  //selectedRole = "";

  key = null;

  lock = '';

  ngOnInit(): void {
    this.getListgetListFaculty();

    this.searchService.keyword$.subscribe(keyword => {

      console.log('Search keyword for this child:', keyword);
    });

    this.searchService.submit$.subscribe(keyword => {

      console.log('Child component search submit:', keyword);
      this.getListgetListFacultyByKey(keyword);
    });

  }


  constructor(private storageService: StorangeService,
    // private messageService: MessageService, 
    // private router: Router
    // ,private chatService: ChatfinalService
    private facultyService: FacultyService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
  ) { }


  onSubmit(form: any) {
    if (form.invalid ) {
      console.log("Form không hợp lệ");
      return;
    }

    if (this.onUpdate) {
      this.update();
    } else {
      this.create();
    }
  }

  showForm() {
    this.onUpdate = false;
    this.registerForm = {
      name: null,
      description: null,
    }
    this.displayForm = true;
  }

  create(): void {
    const { name, description } = this.registerForm;
    console.log(this.registerForm);
    this.facultyService.createFaculty(name, description).subscribe({
      next: res => {
        this.notificationService.success('Đăng ký thành công')
        this.displayForm = false;
        this.getListgetListFaculty();
      }, error: err => {

       this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    })
  }

  getListgetListFaculty() {
    this.facultyService.getListFaculty().subscribe({
      next: res => {
        this.listFaculty = res;
        console.log(res);
      }, error: err => {
        console.log(err);
      }
    })
  }

  getListgetListFacultyByKey(key: String) {
    console.log('Keyhi:'+key);
    if (!key || key.trim() === '') {
      console.log('Nha:'+key);
      this.getListgetListFaculty();
    } else {
      this.facultyService.getListFacultyAllByKey(key).subscribe({
        next: res => {
          this.listFaculty = res;
          console.log(res);
        }, error: err => {
          console.log(err);
        }
      })
    }

  }
  update() {
    // const {id,name} = this.categoryForm;
    const { id,name, description } = this.registerForm;
    // console.log(this.categoryForm);
    this.facultyService.updateFaculty(id,name, description).subscribe({
      next: res => {
        this.getListgetListFaculty();
        this.notificationService.success('Cập nhật thành công')
        this.displayForm = false;
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!')
      }
    })
  }

  delete(iddl: Number) {
    const { id } = this.registerForm.id;
    this.facultyService.deleteFaculty(this.registerForm.id).subscribe({
      next: res => {
        this.getListgetListFaculty();
        this.notificationService.success('Xóa thành công')
        //this.deleteForm = false;
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!')
      }
    })
  }

  deleteFac(category: any) {
    this.registerForm.id=category.id;
    this.dialogService.openDialog({
      title: 'Xác nhận',
      message: `Bạn có chắc muốn xóa<b> ${category.name}</b>?`,
      data: category.id
    }).subscribe(result => {
      if (result) {
        console.log('id:', category.id);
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

  onDelete(id: number, name: string) {
    //this.deleteForm = true;
    this.registerForm.id = id;
    this.registerForm.name = name;
  }
}
