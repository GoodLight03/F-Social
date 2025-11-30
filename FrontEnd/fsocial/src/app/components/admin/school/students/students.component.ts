import { StudentsService } from './../../../../services/student.service';
import { ClassroomService } from './../../../../services/classroom.service';
import { Component, OnInit } from '@angular/core';
import { StorangeService } from '../../../../services/storange.service';
import { NotificationService } from '../../../../services/notification.service';
import { SearchService } from '../../../../services/search.service';
import { ConfirmDialogService } from '../../../../services/dialog.service';

@Component({
  selector: 'app-students',
  templateUrl: './students.component.html',
  styleUrl: './students.component.css'
})
export class StudentsComponent implements OnInit {

  today: string = new Date().toISOString().split('T')[0];

  displayForm: boolean = false;

  listStudent: any;

  lockForm: boolean = false;

  listClass: any;

  registerForm: any = {
    id: null,
    idcl: null,
    name: null,
    birth: null,       // yyyy-MM-dd (string)
    email: null,
    phoneNumber: null
  }

  //listFac : any;

  onUpdate: boolean = false;

  select = "";

  key = null;

  lock = '';

  birthError: string = '';

  ngOnInit(): void {
    this.getListgetListStrudent();
    this.getListgetListClass();

    this.searchService.keyword$.subscribe(keyword => {

      console.log('Search keyword for this child:', keyword);
    });

    this.searchService.submit$.subscribe(keyword => {

      console.log('Child component search submit:', keyword);
      this.getListgetListStudentByKey(keyword);
    });

  }


  constructor(private storageService: StorangeService,
    // private messageService: MessageService, 
    // private router: Router
    // ,private chatService: ChatfinalService
    private classroomService: ClassroomService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
    , private studentsService: StudentsService
  ) { }

  onSubmit(form: any) {
    if (form.invalid || this.birthError) {
      console.log("Form không hợp lệ");
      return;
    }

    if (this.onUpdate) {
      this.update();
    } else {
      this.create();
    }
  }

  validateBirth(value: string) {
    if (!value) {
      this.birthError = "Ngày sinh không được để trống";
      return;
    }

    if (value > this.today) {
      this.birthError = "Ngày sinh không được lớn hơn ngày hiện tại";
      return;
    }

    const birthDate = new Date(value);
    const today = new Date();

    const age = today.getFullYear() - birthDate.getFullYear();
    const hasHadBirthdayThisYear =
      today.getMonth() > birthDate.getMonth() ||
      (today.getMonth() === birthDate.getMonth() && today.getDate() >= birthDate.getDate());
    const realAge = hasHadBirthdayThisYear ? age : age - 1;

    if (realAge < 17) {
      this.birthError = "Sinh viên phải đủ 17 tuổi trở lên";
      return;
    }

    this.birthError = ''; // hợp lệ
  }

  showForm() {
    this.onUpdate = false;
    this.registerForm = {
      id: null,
      idcl: null,
      name: null,
      birth: null,       // yyyy-MM-dd (string)
      email: null,
      phoneNumber: null
    }
    this.select = '';
    this.displayForm = true;
  }

  create(): void {
    const {
      idcl,
      id,
      name,
      birth,
      email,
      phoneNumber
    } = this.registerForm;
    console.log(this.registerForm);
    this.studentsService.createStudent(
      idcl,
      id,
      name,
      birth,
      email,
      phoneNumber).subscribe({
        next: res => {
          this.notificationService.success('Đăng ký thành công')
          this.displayForm = false;
          this.getListgetListStrudent();
        }, error: err => {
          if (err.status === 409) {
            this.getListgetListStrudent();
            this.notificationService.success('Đăng ký thành công');
          } else {
            this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
          }

        }
      })
  }

  getListgetListStrudent() {
    this.studentsService.getListStudent().subscribe({
      next: res => {
        this.listStudent = res;
        console.log(res);
      }, error: err => {
        console.log(err);
      }
    })
  }

  getListgetListStudentByKey(key: String) {
    console.log('Keyhi:' + key);
    if (!key || key.trim() === '') {
      console.log('Nha:' + key);
      this.getListgetListStrudent();
    } else {
      this.studentsService.getListStudentAllByKey(key).subscribe({
        next: res => {
          this.listStudent = res;
          console.log(res);
        }, error: err => {
          this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

        }
      })
    }

  }
  update() {
    const {
      id,
      idcl,
      name,
      birth,
      email,
      phoneNumber
    } = this.registerForm;
    this.studentsService.updateStudent(
      id,
      idcl,
      name,
      birth,
      email,
      phoneNumber).subscribe({
        next: res => {
          this.getListgetListStrudent();
          this.notificationService.success('Cập nhật thành công')
          this.displayForm = false;
        }, error: err => {
          this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

        }
      })
  }

  delete(iddl: Number) {
    const { id } = this.registerForm.id;
    this.studentsService.deleteStudent(this.registerForm.id).subscribe({
      next: res => {

        this.notificationService.success('Xóa thành công')
        this.getListgetListStrudent();
        //this.deleteForm = false;
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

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
        console.log(' với id:', category.id);
        this.delete(category.id);
      } else {
        console.log('Cancel khóa');
      }
    });
  }

  formatDate(date: any): string {
    const d = new Date(date);
    const month = ('0' + (d.getMonth() + 1)).slice(-2);
    const day = ('0' + d.getDate()).slice(-2);
    return `${d.getFullYear()}-${month}-${day}`;
  }

  onUpdateForm(category: any) {
    this.onUpdate = true;
    this.displayForm = true;
    this.registerForm.id = category.id;
    this.registerForm.name = category.name;
    this.registerForm.birth = this.formatDate(category.birth);
    this.registerForm.email = category.email;
    this.registerForm.phoneNumber = category.phoneNumber;
    this.select = category.classroom?.id;
  }

  onDelete(id: number, name: string) {
    //this.deleteForm = true;
    this.registerForm.id = id;
    this.registerForm.name = name;
  }

  getListgetListClass() {
    this.classroomService.getListClassroom().subscribe({
      next: res => {
        this.listClass = res;
        console.log(res);
      }, error: err => {
        console.log(err);
      }
    })
  }

  addClass() {

    console.log(this.select);

    if (this.select) {
      this.registerForm.idcl = this.select;
      console.log("Hello" + this.registerForm.idcl)
    }
  }

}
