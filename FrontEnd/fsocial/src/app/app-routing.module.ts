import { LoginComponent } from './components/user/login/login.component';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MenuComponent } from './components/user/menu/menu.component';
import { FeedComponent } from './components/user/feed/feed.component';
import { EventComponent } from './components/user/event/event.component';
import { FriendrequestComponent } from './components/user/friendrequest/friendrequest.component';
import { MygroupComponent } from './components/user/mygroup/mygroup.component';
import { HomeComponent } from './components/user/home/home.component';
import { MypageComponent } from './components/user/mypage/mypage.component';
import { AllpeopleComponent } from './components/user/allpeople/allpeople.component';
import { DashboardComponent } from './components/admin/dashboard/dashboard.component';
import { ReportComponent } from './components/admin/school/report/report.component';
import { MychatComponent } from './components/user/mychat/mychat.component';
import { GroupComponent } from './components/user/group/group.component';
import { PageComponent } from './components/user/page/page.component';
import { BlogComponent } from './components/user/blog/blog.component';
import { SaveComponent } from './components/user/save/save.component';
import { MarketComponent } from './components/user/market/market.component';
import { SettingComponent } from './components/user/setting/setting.component';
import { SuggestpeopleComponent } from './components/user/suggestpeople/suggestpeople.component';
import { BlockpeopleComponent } from './components/user/blockpeople/blockpeople.component';
import { MyprofileComponent } from './components/user/myprofile/myprofile.component';
import { NotificationComponent } from './components/user/notification/notification.component';
import { ClassComponent } from './components/admin/school/class/class.component';
import { RoleGuardService } from './services/role-guard.service';
import { AcountComponent } from './components/admin/school/acount/acount.component';
import { FacultiesComponent } from './components/admin/school/faculties/faculties.component';
import { StudentsComponent } from './components/admin/school/students/students.component';
import { LecturerComponent } from './components/admin/school/lecturer/lecturer.component';
import { MypostComponent } from './components/user/mypost/mypost.component';
import { MyeventComponent } from './components/user/myevent/myevent.component';
import { MyphotoComponent } from './components/user/myphoto/myphoto.component';
import { PagemanggerComponent } from './components/user/pagemangger/pagemangger.component';
import { OverviewComponent } from './components/user/overview/overview.component';
import { FodelComponent } from './components/user/fodel/fodel.component';
import { FileComponent } from './components/user/file/file.component';
import { ColectionComponent } from './components/user/colection/colection.component';
import { FilesComponent } from './components/admin/school/files/files.component';
import { FiledetailComponent } from './components/user/filedetail/filedetail.component';
import { TransactionComponent } from './components/user/transaction/transaction.component';
import { TransactionsComponent } from './components/admin/school/transactions/transactions.component';
import { PagedetailComponent } from './components/user/pagedetail/pagedetail.component';
import { GroupdetailComponent } from './components/user/groupdetail/groupdetail.component';
import { EventdetailComponent } from './components/user/eventdetail/eventdetail.component';
import { MemberrequestComponent } from './components/user/memberrequest/memberrequest.component';
import { PendingapprovalComponent } from './components/user/pendingapproval/pendingapproval.component';
import { UpdatepageComponent } from './components/user/updatepage/updatepage.component';
import { TopicComponent } from './components/admin/school/topic/topic.component';
import { PostComponent } from './components/admin/school/post/post.component';
import { PostdetailComponent } from './components/user/postdetail/postdetail.component';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '', component: HomeComponent, 
    //canActivate: [RoleGuardService], data: { expectedRole: ["ROLE_LECTURER", "ROLE_STUDENT", "ROLE_SCHOOL"] },
    children: [
      {
        path: '',
        redirectTo: 'feed',
        pathMatch: 'full'
      },
      {
        path: 'feed', component: FeedComponent,
        canActivate: [RoleGuardService],
        data: { expectedRole: ["ROLE_LECTURER", "ROLE_STUDENT", "ROLE_SCHOOL","ROLE_FACULTY"] }
      },
      {
        path: 'event', component: EventComponent,
      },
      {
        path: 'requestpeople', component: FriendrequestComponent,
      },
      {
        path: 'people', component: AllpeopleComponent,
      },
      {
        path: 'suggestpeople', component: SuggestpeopleComponent,
      },
      {
        path: 'blockpeople', component: BlockpeopleComponent,
      },
      {
        path: 'group', component: GroupComponent,
      },
      {
        path: 'page', component: PageComponent,
      },
      {
        path: 'blog', component: BlogComponent,
      },
      {
        path: 'save', component: SaveComponent,
      },
      {
        path: 'market', component: MarketComponent,
        canActivate: [RoleGuardService],
        data: { expectedRole: ['ROLE_STUDENT'] }
      },
      {
        path: 'setting', component: SettingComponent,
      },
      {
        path: 'fodel', component: FodelComponent,
        // canActivate: [RoleGuardService],
        // data: { expectedRole: ['ROLE_STUDENT'] }
      },
      {
        path: 'notification', component: NotificationComponent,
      },
      {
        path: 'file', component: FileComponent,
        canActivate: [RoleGuardService],
        data: { expectedRole: ['ROLE_STUDENT'] }
      },
      {
        path: 'filedetail/:id', component: FiledetailComponent,
        canActivate: [RoleGuardService],
        data: { expectedRole: ['ROLE_STUDENT'] }
      },
      {
        path: 'transaction/:id', component: TransactionComponent,
      },
      {
        path: 'collection/:id', component: ColectionComponent,
        canActivate: [RoleGuardService],
        data: { expectedRole: ['ROLE_STUDENT'] }
      },
      {
        path: 'pagedetail/:id', component: PagedetailComponent,
      },
      {
        path: 'groupdetail/:id', component: GroupdetailComponent,
      },
      {
        path: 'eventdetail/:id', component: EventdetailComponent,
      },
      {
        path: 'postdetail/:id', component: PostdetailComponent,
      },
    ]
  },
  {
    path: 'mychat', component: MychatComponent,
  },
  {
    path: 'school', component: DashboardComponent, canActivate: [RoleGuardService], data: { expectedRole: ["ROLE_SCHOOL", "ROLE_FACULTY"] },
    children: [
      {
        path: '',
        redirectTo: 'report',
        pathMatch: 'full'
      },
      {
        path: 'report', component: ReportComponent,
      },
      {
        path: 'class', component: ClassComponent,
      },
      {
        path: 'acount', component: AcountComponent,
      },
      {
        path: 'faculty', component: FacultiesComponent,
      },
      {
        path: 'student', component: StudentsComponent,
      },
      {
        path: 'lecturer', component: LecturerComponent,
      },
      {
        path: 'notification', component: NotificationComponent,
      },
      {
        path: 'files', component: FilesComponent,
      },
      {
        path: 'transactions', component: TransactionsComponent,
      },
      {
        path: 'topic', component: TopicComponent,
      },
      {
        path: 'post', component: PostComponent,
      },
      {
        path: 'groupdetail/:id', component: GroupdetailComponent,
      },
      {
        path: 'postdetail/:id', component: PostdetailComponent,
      },
    ]
  },
  {
    path: 'pagemanger', component: PagemanggerComponent, canActivate: [RoleGuardService], data: { expectedRole: ["ROLE_FACULTY", "ROLE_LECTURER", "ROLE_STUDENT", "ROLE_SCHOOL"] },
    children: [
      {
        path: '',
        redirectTo: 'over',
        pathMatch: 'full'
      },
      {
        path: 'over/:id', component: OverviewComponent,
      },
      {
        path: 'pagedetail/:id', component: PagedetailComponent,
      },
      {
        path: 'groupdetail/:id', component: GroupdetailComponent,
      },
      {
        path: 'eventdetail/:id', component: EventdetailComponent,
      },
      {
        path: 'memberrequest/:id', component: MemberrequestComponent,
      },
      {
        path: 'pendingapproval/:id', component: PendingapprovalComponent,
      },
      {
        path: 'updatepage/:id', component: UpdatepageComponent,
      },
    ]
  },
  {
    path: 'myprofile/:id', component: MyprofileComponent, canActivate: [RoleGuardService], data: { expectedRole: ["ROLE_LECTURER", "ROLE_STUDENT", "ROLE_FACULTY", "ROLE_SCHOOL"] },
    children: [
      {
        path: '',
        redirectTo: 'mypost',
        pathMatch: 'full'
      },
      {
        path: 'mypost', component: MypostComponent,
      },
      {
        path: 'myphoto', component: MyphotoComponent,
      },
      {
        path: 'mypage', component: MypageComponent,
      },
      {
        path: 'mygroup', component: MygroupComponent,
      },
      {
        path: 'myevent', component: MyeventComponent,
      },
    ]
  }

];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  //imports: [RouterModule.forRoot(routes, { onSameUrlNavigation: 'reload' })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
