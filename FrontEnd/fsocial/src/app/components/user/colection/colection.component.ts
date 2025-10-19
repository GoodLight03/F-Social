import { CollectionService } from './../../../services/collection.service';
import { Component, OnInit } from '@angular/core';
import { StorangeService } from '../../../services/storange.service';
import { NotificationService } from '../../../services/notification.service';
import { SearchService } from '../../../services/search.service';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { FolderService } from '../../../services/fodel.service';
import { ActivatedRoute, Router } from '@angular/router';
import { TransactionService } from '../../../services/transaction.service';

@Component({
  selector: 'app-colection',
  templateUrl: './colection.component.html',
  styleUrl: './colection.component.css'
})
export class ColectionComponent implements OnInit {


  displayForm: boolean = false;

  registerForm: any = {
    id: null,
    name: null,
    description: null,
  }

  listColect: any;

  listF: any;

  onUpdate: boolean = false;

  id: number = 0;

  select = "";


  constructor(private storageService: StorangeService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
    , private folderService: FolderService,
    private collectionService: CollectionService
    , private route: ActivatedRoute,
    private router: Router,
    private transactionService: TransactionService
  ) { }

  ngOnInit(): void {

    this.id = this.route.snapshot.params['id'];

    this.getListgetListFodel(this.id);

    this.searchService.keyword$.subscribe(keyword => {

      console.log('Search keyword for this child:', keyword);
    });

    this.searchService.submit$.subscribe(keyword => {

      console.log('Child component search submit:', keyword);
      this.getListFolderByKey(keyword);
    });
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
          this.getListgetListFodel(this.id);
        }, error: err => {
          if (err.status === 409) {
            this.getListgetListFodel(this.id);
            this.notificationService.success('Đăng ký thành công');
          } else {
            this.notificationService.error(err.error.message);
          }

        }
      })
  }

  getListgetListFodel(id: number) {
    this.collectionService.getByFolder(id).subscribe({
      next: res => {
        this.listColect = res;
        this.calculateTotal();
        console.log(res);
      }, error: err => {
        console.log(err);
      }
    })
  }

  totalAmount: number = 0;

  calculateTotal() {
    if (!Array.isArray(this.listColect) || this.listColect.length === 0) {
      this.totalAmount = 0;
      return;
    }

    this.totalAmount = this.listColect
      .filter(category => this.selectedIds.includes(category.id)) // chỉ lấy id được chọn
      .reduce((sum, category) => {
        const price = Number(category?.file?.price ?? 0);
        const qty = Number(category?.quantity ?? 0);

        const line = (isFinite(price) ? price : 0) * (isFinite(qty) ? qty : 0);
        return sum + line;
      }, 0);
  }

  validateQty(category: any) {
    const max = category.file.quantity;
    const min = 1;

    if (category.quantity > max) {
      category.quantity = max;
    } else if (category.quantity < min) {
      category.quantity = min;
    }

    // Gọi cập nhật tổng
    this.calculateTotal();
  }


  onSubmit(form: any) {
    if (form.invalid) {
      this.notificationService.error('Điền đầy đủ và đúng định dạng thông tin')
      console.log("Form không hợp lệ");
      return;
    }

    this.update(this.colectSelect);

    //this.register();

  }

  colectSelect: any;

  addFo() {
    console.log('Selcet' + this.select);
    this.colectSelect.folder.id = this.select;
    console.log('Selcet-F After' + this.colectSelect.folder.id);
  }


  updatedQuantities: { id: number, quantity: number }[] = [];

  onQuantityChange(category: any) {
    const maxQty = Number(category?.file?.quantity ?? 0);
    let current = Number(category?.quantity ?? 0);

    console.log("current" + current);

    // Nếu nhập âm hoặc không phải số, cho về 1
    if (!isFinite(current) || current <= 0) {
      current = 1;
    }

    // Nếu vượt quá số lượng tối đa
    if (current > maxQty) {
      alert(`Số lượng tối đa chỉ còn ${maxQty} sản phẩm!`);
      category.quantity = maxQty; // giữ ở mức tối đa
    } else {
      category.quantity = current;
    }

    const id = category.file.id;
    const quantity = category.quantity;

    // Kiểm tra xem id này đã có trong mảng chưa
    const existing = this.updatedQuantities.find(item => item.id === id);

    if (existing) {
      existing.quantity = quantity; // cập nhật lại
    } else {
      this.updatedQuantities.push({ id, quantity }); // thêm mới
    }

    console.log('Cập nhật quantity:', this.updatedQuantities);


    // Sau khi chỉnh, cập nhật tổng tiền
    this.calculateTotal();
  }

  checkUpdate: boolean = false;

  changeQty(category: any, delta: number) {
    const maxQty = Number(category?.file?.quantity ?? 0);
    let current = Number(category.quantity ?? 1) + delta;

    if (current < 1) current = 1;
    if (current > maxQty) current = maxQty;

    category.quantity = current;

    console.log('changeQty called, new quantity:', current);
    this.checkUpdate = true;

    this.onQuantityChange(category); // cập nhật mảng và log
    this.calculateTotal();
  }

  selectedIds: number[] = [];

  isAllSelected = false;

  isSelected(id: number): boolean {
    return this.selectedIds.includes(id);
    this.calculateTotal();
  }

  toggleSelectAll() {
    if (this.isAllSelected) {

      this.selectedIds = [];
      this.isAllSelected = false;
    } else {

      this.selectedIds = this.listColect.map((n: any) => n.id);
      this.isAllSelected = true;
    }
  }

  toggleSelection(id: number, event: any) {
    if (event.target.checked) {
      this.selectedIds.push(id);
    } else {
      this.selectedIds = this.selectedIds.filter((i) => i !== id);
    }
    console.log(this.selectedIds);
    this.calculateTotal();
  }

  getDefaultImage(stored: string): string {
    if (!stored) return 'assets/images/default.png';

    // --- Tách stored ra ---
    const parts = stored.split('::', 3);
    const fileName = parts[0] || '';
    const mimeType = parts[1] || '';

    // --- Nếu có MIME type, dùng map ---
    const mimeMap: Record<string, string> = {
      'application/pdf': 'assets/images/pdf.png',
      'application/msword': 'assets/images/doc.png',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'assets/images/doc.png',
      'application/vnd.ms-excel': 'assets/images/xls.png',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'assets/images/xls.png',
      'application/vnd.ms-powerpoint': 'assets/images/ppt.png',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'assets/images/ppt.png'
    };
    if (mimeType && mimeMap[mimeType]) return mimeMap[mimeType];

    // --- Nếu không có MIME, dùng extension từ fileName ---
    const extMatch = fileName.toLowerCase().match(/\.(pdf|docx?|xlsx?|pptx?)$/);
    if (extMatch) {
      const ext = extMatch[1];
      const extMap: Record<string, string> = {
        pdf: 'assets/images/pdf.png',
        doc: 'assets/images/doc.png',
        docx: 'assets/images/doc.png',
        xls: 'assets/images/xls.png',
        xlsx: 'assets/images/xls.png',
        ppt: 'assets/images/ppt.png',
        pptx: 'assets/images/ppt.png'
      };
      return extMap[ext] || 'assets/images/default.png';
    }

    // --- Fallback ---
    return 'assets/images/default.png';
  }


  getListgetListFodelId(id: number, idF: number) {
    this.folderService.getListFoldernotid(id, idF).subscribe({
      next: res => {
        this.listF = res;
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
          this.listColect = res;
          console.log(res);
        }, error: err => {
          console.log(err);
        }
      })
    }

  }
  update(category: any) {
    console.log('Hy guy:' + category.file.quantity + category.quantity);

    const found = this.updatedQuantities.find(item => item.id === category.file.id);
    const quantityToUpdate = found ? found.quantity : category.quantity;

    console.log('Update id:', category.file.id, 'với số lượng:', quantityToUpdate);

    if (quantityToUpdate < category.quantity) {
      this.notificationService.error('Số lượng không vượt quá:' + category.file.quantity);
    } else {
      this.collectionService.updateClassroom(category.id, category.folder.id, category.file.id, category.quantity, category.status).subscribe({
        next: res => {
          this.notificationService.success('Cập nhật thành công')
          this.displayForm = false;
          this.checkUpdate = false;
          this.getListgetListFodel(this.id);
          console.log(res);
        }, error: err => {
          this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!')
        }
      })
    }

  }

  delete(iddl: Number) {
    const { id } = this.registerForm.id;
    this.collectionService.deleteCollect(this.registerForm.id).subscribe({
      next: res => {

        this.notificationService.success('Xóa thành công')
        this.getListgetListFodel(this.id);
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
      message: `Bạn có chắc muốn xóa <b>${category.file.name}</b> khỏi bộ sưu tập?`,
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

  showForm(category: any) {
    this.onUpdate = false;
    this.registerForm = {
      id: null,
      name: null,
      description: null
    }
    this.getListgetListFodelId(this.storageService.getUser().id, category.folder.id)
    this.colectSelect = category;
    console.log("Co-Select:" + this.colectSelect);
    this.displayForm = true;
  }

  payment() {
    // Kiểm tra cờ "Update" trong storage
    const updateStatus = this.storageService.getItem("Update");

    // Nếu giá trị là "false" => chặn thanh toán
    if (updateStatus === "false") {
      this.notificationService.error("Vui lòng cập nhật thông tin ngân hàng và địa chỉ trước khi thanh toán!");
      return; 
    }

    const result: string = this.selectedIds.join('_');
    console.log(result);
    this.transactionService.payment(this.storageService.getUser().id, this.totalAmount, 'THANH TOÁN GIAO DỊCH', result).subscribe(
      vnpayUrl => {
        // Xử lý kết quả trả về từ phương thức Spring Boot
        window.location.href = vnpayUrl; // Chuyển hướng đến URL trả về từ phương thức Spring Boot
      },
      err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!')
      }
    );
  }

}
