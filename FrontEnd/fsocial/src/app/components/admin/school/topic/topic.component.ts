import { Component, OnInit } from '@angular/core';
import { StorangeService } from '../../../../services/storange.service';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import { NotificationService } from '../../../../services/notification.service';
import { SearchService } from '../../../../services/search.service';
import { ConfirmDialogService } from '../../../../services/dialog.service';
import { TopicService } from '../../../../services/topic.service';


@Component({
  selector: 'app-topic',
  templateUrl: './topic.component.html',
  styleUrl: './topic.component.css'
})
export class TopicComponent implements OnInit {
  displayForm: boolean = false;

  listTopic: any;

  lockForm: boolean = false;

  registerForm: any = {
    id: null,
    name: null,
    description: null,
  }

  selectedRole = "";

  key = null;

  lock = '';

  categoryForm: any = {
    iduser: null,
    idroom: null,
    description: null
  }

  onUpdate: boolean = false;

  ngOnInit(): void {
    this.getListTopic();

    this.searchService.keyword$.subscribe(keyword => {

      console.log('Search keyword for this child:', keyword);
    });

    this.searchService.submit$.subscribe(keyword => {

      console.log('Child component search submit:', keyword);
      this.getListgetListAcountByKey(keyword);
    });

  }

  onSubmit(form: any) {
    if (form.invalid) {
      console.log("Form không hợp lệ");
      return;
    }

    if (this.onUpdate) {
      this.update();
    } else {
      this.create();
    }
  }

  update() {
 const {id, name, description } = this.registerForm;
    console.log(this.registerForm);
    this.topicService.update(id,name, description).subscribe({
      next: res => {
        this.notificationService.success('Đăng ký thành công')
        this.displayForm = false;
        this.getListTopic();
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

      }
    })
  }

  constructor(private storageService: StorangeService, private messageService: MessageService, private router: Router
    // ,private chatService: ChatfinalService
    , private topicService: TopicService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
  ) { }


  showForm() {
    this.displayForm = true;
    this.registerForm.name = '';
    this.registerForm.description = '';
    this.selectedRole = '';
  }

  create(): void {
    const { name, description } = this.registerForm;
    console.log(this.registerForm);
    this.topicService.create(name, description).subscribe({
      next: res => {
        this.notificationService.success('Đăng ký thành công')
        this.displayForm = false;
        this.getListTopic();
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

      }
    })
  }

  onUpdateForm(category: any) {
    this.onUpdate = true;
    this.displayForm = true;
    this.registerForm.id = category.id;
    this.registerForm.name = category.name;
    this.registerForm.description = category.description;
  }

  getListTopic() {
    this.topicService.getListTopic().subscribe({
      next: res => {
        this.listTopic = res;
        console.log(res);
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    })
  }

  getListgetListAcountByKey(key: String) {
    console.log('Keyhi:' + key);
    if (!key || key.trim() === '') {
      console.log('Nha:' + key);
      this.getListTopic();
    } else {
      this.topicService.getListUserAllByKey(key).subscribe({
        next: res => {
          this.listTopic = res;
          console.log(res);
        }, error: err => {
          this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
        }
      })
    }
  }

  delete(id: Number) {
    this.topicService.delete(id).subscribe({
      next: res => {
        this.getListTopic();
        this.notificationService.success(`${this.lock} thành công`)
        this.lockForm = false;
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    })
  }

  deleteConfim(category: any) {
    this.dialogService.openDialog({
      title: 'Xác nhận',
      message: `Bạn có chắc muốn xóa chủ đề <b> ${category.name}</b>?`,
      data: category.id
    }).subscribe(result => {
      if (result) {

        this.delete(category.id);
      } else {
        console.log('Cancel khóa');
      }
    });
  }

}
