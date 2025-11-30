import { Component, OnInit } from '@angular/core';
import { FacultyService } from '../../../../services/faculty.service';
import { NotificationService } from '../../../../services/notification.service';
import { SearchService } from '../../../../services/search.service';
import { ConfirmDialogService } from '../../../../services/dialog.service';
import { LecturerService } from '../../../../services/lecturer.service';
import { StorangeService } from '../../../../services/storange.service';
import { ClassroomService } from '../../../../services/classroom.service';

@Component({
  selector: 'app-class',
  templateUrl: './class.component.html',
  styleUrl: './class.component.css'
})
export class ClassComponent implements OnInit {
  displayForm: boolean = false;

  listLecturer: any;

  lockForm: boolean = false;

  listFaculty: any;

  registerForm: any = {
    id: null,
    idfac: null,
    idlec: null,
    name: null,
    major: null,
    course: null,
  }

  //listFac : any;

  onUpdate: boolean = false;

  selectF = "";

  selectL = "";

  key = null;

  lock = '';

  listClass: any;

  ngOnInit(): void {
    //this.getListgetListLecturer();
    this.getListgetListFaculty();
    this.getListgetLististgetListClass();

    this.searchService.keyword$.subscribe(keyword => {

      console.log('Search keyword for this child:', keyword);
    });

    this.searchService.submit$.subscribe(keyword => {

      console.log('Child component search submit:', keyword);
      this.getListgetListListClassByKey(keyword);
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
    , private classroomService: ClassroomService
  ) { }


  showForm() {
    this.onUpdate = false;
    this.registerForm = {
      name: null,
      major: null,
      course: null,
      // idfac:null,
      // idlec:null,
      
    }
    this.displayForm = true;
    this.selectF = "";

    this.selectL = "";
  }

  create(): void {
    const {
      idfac,
      idlec,
      name,
      major,
      course
    } = this.registerForm;
    console.log(this.registerForm);
    this.classroomService.createClassroom(
      idfac,
      idlec,
      name,
      major,
      course).subscribe({
        next: res => {
          this.notificationService.success('Đăng ký thành công')
          this.displayForm = false;
          this.getListgetLististgetListClass();
        }, error: err => {
           this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

        }
      })
  }

  getListgetLististgetListClass() {
    this.classroomService.getListClassroom().subscribe({
      next: res => {
        this.listClass = res;
        console.log(res);
      }, error: err => {
        console.log(err);
      }
    })
  }

  getListgetListListClassByKey(key: String) {
    console.log('Keyhi:' + key);
    if (!key || key.trim() === '') {
      console.log('Nha:' + key);
      this.getListgetLististgetListClass();
    } else {
      this.classroomService.getListClassroomAllByKey(key).subscribe({
        next: res => {
          this.listClass = res;
          console.log(res);
        }, error: err => {
          console.log(err);
        }
      })
    }

  }
  update() {
    // const {id,name} = this.categoryForm;
    const {
      id,
      idfac,
      idlec,
      name,
      major,
      course
    } = this.registerForm;
    console.log(this.registerForm);
    this.classroomService.updateClassroom(
      id,
      idfac,
      idlec,
      name,
      major,
      course).subscribe({
        next: res => {
          this.getListgetLististgetListClass();
          this.notificationService.success('Cập nhật thành công')
          this.displayForm = false;
        }, error: err => {
          this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
        }
      })
  }

  delete(iddl: Number) {
    const { id } = this.registerForm.id;
    this.classroomService.deleteClassroom(this.registerForm.id).subscribe({
      next: res => {
        this.getListgetLististgetListClass();
        this.notificationService.success('Xóa thành công')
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
      message: `Bạn có chắc muốn xóa<b> ${category.name}</b>?`,
      data: category.id
    }).subscribe(result => {
      if (result) {
        console.log(' id:', category.id);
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
    this.registerForm.major = category.major;
    this.registerForm.course = category.course;
    this.selectF = "";
    this.selectL = "";
     this.selectF = category.faculty?.id;
     this.addFac();
    this.selectL = category.lecturer?.id;
  }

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

  getListgetListLecturer(id:string) {
    this.lecturerService.getListLecturerAllByFac(id).subscribe({
      next: res => {
        this.listLecturer = res;
        // if(res.length>0){
        //   this.selectL=res[0].id;
        // }
        console.log(res);
      }, error: err => {
        console.log(err);
      }
    })
  }

  addFac() {

    console.log(this.selectF);
    //this.select=idRoom;

    if (this.selectF) {
      this.registerForm.idfac = this.selectF;
      this.getListgetListLecturer(this.selectF);
      console.log("Hello F" + this.registerForm.idfac)
    }

  }

  addLec() {

    console.log(this.selectL);
    //this.select=idRoom;

    if (this.selectL) {
      this.registerForm.idlec = this.selectL;
      console.log("Hello L" + this.registerForm.idlec)
    }

  }
}
