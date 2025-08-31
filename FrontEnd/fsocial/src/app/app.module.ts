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
import { CommunityComponent } from './components/user/community/community.component';
import { MypageComponent } from './components/user/mypage/mypage.component';
import { AllpeopleComponent } from './components/user/allpeople/allpeople.component';
import { SidebarhomeComponent } from './components/user/sidebarhome/sidebarhome.component';
import { SidebarpeopleComponent } from './components/user/sidebarpeople/sidebarpeople.component';
import { SidebarpageComponent } from './components/user/sidebarpage/sidebarpage.component';
import { SidebargroupComponent } from './components/user/sidebargroup/sidebargroup.component';
import { DashboardComponent } from './components/admin/dashboard/dashboard.component';
import { ReportComponent } from './components/admin/report/report.component';
import { SchoolComponent } from './components/admin/school/school.component';
import { MychatComponent } from './components/user/mychat/mychat.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { DialogModule } from 'primeng/dialog';
import { PageComponent } from './components/user/page/page.component';
import { GroupComponent } from './components/user/group/group.component';
import { MarketComponent } from './components/user/market/market.component';
import { BlogComponent } from './components/user/blog/blog.component';
import { SaveComponent } from './components/user/save/save.component';
import { SettingComponent } from './components/user/setting/setting.component';
import { SuggestpeopleComponent } from './components/user/suggestpeople/suggestpeople.component';
import { BlockpeopleComponent } from './components/user/blockpeople/blockpeople.component';
import { CartComponent } from './components/user/cart/cart.component';
import { MyprofileComponent } from './components/user/myprofile/myprofile.component';
import { NotificationComponent } from './components/user/notification/notification.component';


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
    CommunityComponent,
    MypageComponent,
    AllpeopleComponent,
    SidebarhomeComponent,
    SidebarpeopleComponent,
    SidebarpageComponent,
    SidebargroupComponent,
    DashboardComponent,
    ReportComponent,
    SchoolComponent,
    MychatComponent,
    PageComponent,
    GroupComponent,
    MarketComponent,
    BlogComponent,
    SaveComponent,
    SettingComponent,
    SuggestpeopleComponent,
    BlockpeopleComponent,
    CartComponent,
    MyprofileComponent,
    NotificationComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    DialogModule,
    BrowserAnimationsModule,
  ],
  providers: [
    provideClientHydration()
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
