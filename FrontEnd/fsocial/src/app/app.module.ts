import { NgModule } from '@angular/core';
import { BrowserModule, provideClientHydration } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './components/user/login/login.component';
import { MenuComponent } from './components/user/menu/menu.component';
import { FeedComponent } from './components/user/feed/feed.component';
import { EventComponent } from './components/user/event/event.component';
import { FriendrequestComponent } from './components/user/friendrequest/friendrequest.component';
import { MygroupComponent } from './components/user/mygroup/mygroup.component';
import { HomeComponent } from './components/user/home/home.component';
import { MypageComponent } from './components/user/mypage/mypage.component';
import { AllpeopleComponent } from './components/user/allpeople/allpeople.component';
import { SidebarhomeComponent } from './components/user/sidebarhome/sidebarhome.component';
import { SidebarpageComponent } from './components/user/sidebarpage/sidebarpage.component';
import { DashboardComponent } from './components/admin/dashboard/dashboard.component';
import { ReportComponent } from './components/admin/school/report/report.component';
import { MychatComponent } from './components/user/mychat/mychat.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { PageComponent } from './components/user/page/page.component';
import { GroupComponent } from './components/user/group/group.component';
import { MarketComponent } from './components/user/market/market.component';
import { BlogComponent } from './components/user/blog/blog.component';
import { SaveComponent } from './components/user/save/save.component';
import { SettingComponent } from './components/user/setting/setting.component';
import { SuggestpeopleComponent } from './components/user/suggestpeople/suggestpeople.component';
import { BlockpeopleComponent } from './components/user/blockpeople/blockpeople.component';
import { MyprofileComponent } from './components/user/myprofile/myprofile.component';
import { NotificationComponent } from './components/user/notification/notification.component';
import { ClassComponent } from './components/admin/school/class/class.component';
import { HTTP_INTERCEPTORS, HttpClientModule, HttpClientXsrfModule } from '@angular/common/http';
import { AuthGuardService } from './services/auth-guard.service';
import { XhrInterceptor } from './interceptors/app.request.interceptor';
import { FormsModule } from '@angular/forms';
import { TabViewModule } from 'primeng/tabview';
import { ToolbarModule } from 'primeng/toolbar';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { ChartModule } from 'primeng/chart';
import { Ripple } from 'primeng/ripple';
import { MessageService } from 'primeng/api';
import { CommonModule } from '@angular/common';
import { NotifiComponent } from './components/notifi/notifi.component';
import { AcountComponent } from './components/admin/school/acount/acount.component';
import { DialogglobalComponent } from './components/dialogglobal/dialogglobal.component';
import { FacultiesComponent } from './components/admin/school/faculties/faculties.component';
import { LecturerComponent } from './components/admin/school/lecturer/lecturer.component';
import { StudentsComponent } from './components/admin/school/students/students.component';
import { MypostComponent } from './components/user/mypost/mypost.component';
import { MyeventComponent } from './components/user/myevent/myevent.component';
import { MyphotoComponent } from './components/user/myphoto/myphoto.component';
import { PagemanggerComponent } from './components/user/pagemangger/pagemangger.component';
import { OverviewComponent } from './components/user/overview/overview.component';
import { FodelComponent } from './components/user/fodel/fodel.component';
import { TopicComponent } from './components/admin/school/topic/topic.component';
import { FileComponent } from './components/user/file/file.component';
import { TransactionComponent } from './components/user/transaction/transaction.component';
import { ColectionComponent } from './components/user/colection/colection.component';
import { FilesComponent } from './components/admin/school/files/files.component';
import { FiledetailComponent } from './components/user/filedetail/filedetail.component';
import { TransactionsComponent } from './components/admin/school/transactions/transactions.component';
import { PagedetailComponent } from './components/user/pagedetail/pagedetail.component';
import { GroupdetailComponent } from './components/user/groupdetail/groupdetail.component';
import { EventdetailComponent } from './components/user/eventdetail/eventdetail.component';
import { MemberrequestComponent } from './components/user/memberrequest/memberrequest.component';
import { PendingapprovalComponent } from './components/user/pendingapproval/pendingapproval.component';
import { UpdatepageComponent } from './components/user/updatepage/updatepage.component';
import { PostComponent } from './components/admin/school/post/post.component';
import { PostdetailComponent } from './components/user/postdetail/postdetail.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    MenuComponent,
    FeedComponent,
    EventComponent,
    FriendrequestComponent,
    MygroupComponent,
    HomeComponent,
    MypageComponent,
    AllpeopleComponent,
    SidebarhomeComponent,
    SidebarpageComponent,
    DashboardComponent,
    ReportComponent,
    MychatComponent,
    PageComponent,
    GroupComponent,
    MarketComponent,
    BlogComponent,
    SaveComponent,
    SettingComponent,
    SuggestpeopleComponent,
    BlockpeopleComponent,
    MyprofileComponent,
    ClassComponent,
    NotifiComponent,
    AcountComponent,
    DialogglobalComponent,
    FacultiesComponent,
    LecturerComponent,
    StudentsComponent,
    MypostComponent,
    MyeventComponent,
    MyphotoComponent,
    PagemanggerComponent,
    OverviewComponent,
    NotificationComponent,
    FodelComponent,
    TopicComponent,
    FileComponent,
    TransactionComponent,
    ColectionComponent,
    FilesComponent,
    FiledetailComponent,
    TransactionsComponent,
    PagedetailComponent,
    GroupdetailComponent,
    EventdetailComponent,
    MemberrequestComponent,
    PendingapprovalComponent,
    UpdatepageComponent,
    PostComponent,
    PostdetailComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    TabViewModule,
    DialogModule,
    ToastModule,
    CardModule,
    ToolbarModule,
    TableModule,
    ButtonModule,
    FormsModule,
    BrowserAnimationsModule,
    HttpClientModule,
    InputTextModule,
    DropdownModule,
    ToastModule,
    CommonModule,
    // NgbModule,
    // NgxChartsModule,
    // IgxCategoryChartModule,
    // NgApexchartsModule,
    ChartModule,
    Ripple,
    HttpClientXsrfModule.withOptions({
        cookieName: 'XSRF-TOKEN',
        headerName: 'X-XSRF-TOKEN',
    }),
],
  providers: [
    //provideClientHydration(),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: XhrInterceptor,
      multi: true
    }, 
    AuthGuardService,
    MessageService
  ],
  bootstrap: [AppComponent],
})
export class AppModule { }
