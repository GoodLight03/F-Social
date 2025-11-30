import { LecturerService } from './../../../../services/lecturer.service';
import { Component, OnInit } from '@angular/core';
import { StorangeService } from '../../../../services/storange.service';
import { NotificationService } from '../../../../services/notification.service';
import { SearchService } from '../../../../services/search.service';
import { ConfirmDialogService } from '../../../../services/dialog.service';
import { FacultyService } from '../../../../services/faculty.service';

@Component({
  selector: 'app-lecturer',
  templateUrl: './lecturer.component.html',
  styleUrl: './lecturer.component.css'
})
export class LecturerComponent implements OnInit {

  today: string = new Date().toISOString().split('T')[0];

  displayForm: boolean = false;

  listLecturer: any;

  lockForm: boolean = false;

  listFaculty: any;

  registerForm: any = {
    id: null,
    idfac: null,
    name: null,
    birth: null,       // yyyy-MM-dd (string)
    position: null,
    degree: null,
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
    this.getListgetListLecturer();
    this.getListgetListFaculty();

    this.searchService.keyword$.subscribe(keyword => {

      console.log('Search keyword for this child:', keyword);
    });

    this.searchService.submit$.subscribe(keyword => {

      console.log('Child component search submit:', keyword);
      this.getListgetListLecturerByKey(keyword);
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
    , private lecturerService: LecturerService
  ) { }

  onSubmit(form: any) {
    if (form.invalid || this.birthError) {
      this.notificationService.error('Điền đầy đủ và đúng định dạng thông tin')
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

    if (realAge < 18) {
      this.birthError = "Giảng viên phải đủ 18 tuổi trở lên";
      return;
    }

    this.birthError = ''; // hợp lệ
  }

  showForm() {
    this.onUpdate = false;
    this.registerForm = {
      name: null,
      description: null,
    }
    this.select = '';
    this.displayForm = true;
  }

  create(): void {
    const {
      idfac,
      name,
      birth,
      position,
      degree,
      email,
      phoneNumber
    } = this.registerForm;
    console.log(this.registerForm);
    this.lecturerService.createLecturer(
      idfac,
      name,
      birth,
      position,
      degree,
      email,
      phoneNumber).subscribe({
        next: res => {
          this.notificationService.success('Thêm giảng viên thành công')
          this.displayForm = false;
          this.getListgetListLecturer();
        }, error: err => {
          if (err.status === 409) {
            this.getListgetListLecturer();
            this.notificationService.success('Đăng ký thành công');
          } else {
            this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
          }

        }
      })
  }

  getListgetListLecturer() {
    this.lecturerService.getListLecturer().subscribe({
      next: res => {
        this.listLecturer = res;
        console.log(res);
      }, error: err => {
        console.log(err);
      }
    })
  }

  getListgetListLecturerByKey(key: String) {
    console.log('Keyhi:' + key);
    if (!key || key.trim() === '') {
      console.log('Nha:' + key);
      this.getListgetListLecturer();
    } else {
      this.lecturerService.getListLecturerAllByKey(key).subscribe({
        next: res => {
          this.listLecturer = res;
          console.log(res);
        }, error: err => {
          this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!')
        }
      })
    }

  }
  update() {
    // const {id,name} = this.categoryForm;
    const {
      id,
      idfac,
      name,
      birth,
      position,
      degree,
      email,
      phoneNumber
    } = this.registerForm;
    // console.log(this.categoryForm);
    this.lecturerService.updateLecturer(
      id,
      idfac,
      name,
      birth,
      position,
      degree,
      email,
      phoneNumber).subscribe({
        next: res => {
          this.getListgetListLecturer();
          this.notificationService.success('Cập nhật thành công')
          this.displayForm = false;
        }, error: err => {
          this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!')
        }
      })
  }

  delete(iddl: Number) {
    const { id } = this.registerForm.id;
    this.lecturerService.deleteLECTURER(this.registerForm.id).subscribe({
      next: res => {
        this.getListgetListLecturer();
        this.notificationService.success('Xóa giảng viên thành công')
        //this.deleteForm = false;
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!')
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
        console.log('với id:', category.id);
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
    this.registerForm.position = category.position;
    this.registerForm.degree = category.degree;
    this.registerForm.email = category.email;
    this.registerForm.phoneNumber = category.phoneNumber;
    this.select = category.faculty?.id;
  }

  onDelete(id: number, name: string) {
    //this.deleteForm = true;
    this.registerForm.id = id;
    this.registerForm.name = name;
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

  addFac() {

    console.log(this.select);
    //this.select=idRoom;

    if (this.select) {
      this.registerForm.idfac = this.select;
      console.log("Hello" + this.registerForm.idfac)
    }
  }

}
