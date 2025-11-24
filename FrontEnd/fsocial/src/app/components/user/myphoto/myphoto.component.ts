import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { PageService } from '../../../services/page.service';
import { StorangeService } from '../../../services/storange.service';
import { RelationshipService } from '../../../services/relationship.service';
import { NotificationService } from '../../../services/notification.service';
import { CommunitiService } from '../../../services/communiti.service';
import { Conversation } from '../../../models/conversation';
import { ShareDataService } from '../../../services/share-data.service';
import { User } from '../../../models/user';
import { PostService } from '../../../services/post.service';
import { Users } from '../../../models/users';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { ReactionService } from '../../../services/reaction.service';
import { NotificationCallApiService } from '../../../services/notificationcallapi.service';


@Component({
  selector: 'app-myphoto',
  templateUrl: './myphoto.component.html',
  styleUrl: './myphoto.component.css'
})
export class MyphotoComponent implements OnInit {

  posts: any[] = [];

  constructor(private router: Router,
    private pageservice: PageService,
    private storageService: StorangeService,
    private relationshipService: RelationshipService,
    private notificationService: NotificationService,
    private communitiService: CommunitiService,
    private shareData: ShareDataService,
    private postService: PostService,
    private route: ActivatedRoute,
    private notificationCallApiService: NotificationCallApiService,
    private dialogService: ConfirmDialogService,
    private reactionService: ReactionService
  ) { }

  user!: Users;
  id!: number;

  ngOnInit(): void {

    this.user = this.storageService.getUser();

    this.route.parent?.paramMap.subscribe(params => {
      const idParam = params.get('id');
      if (idParam) {
        this.id = +idParam; // ép string -> number
        console.log('ID từ URL:', this.id);
      } else {
        console.warn('Không tìm thấy ID trong URL!');
      }
    });

        this.getPostsByPageAndAccount(this.id, this.user.id);

  }

  getPostsByPageAndAccount(pageId: number, accountId: number) {
    this.postService.getPostsByPageAndAccount(pageId, accountId).subscribe({
      next: (res) => {
        this.posts = res;
        console.log(res);
      },
      error: (err) => {
        console.log(err)
      }
    });
  }
}
