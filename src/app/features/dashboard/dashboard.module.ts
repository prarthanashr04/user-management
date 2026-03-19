import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserDashboardComponent } from './user-dashboard/user-dashboard.component';
import { RouterModule } from '@angular/router';


@NgModule({
  declarations: [UserDashboardComponent],
  imports: [
    CommonModule,
    RouterModule.forChild([
      { path: '', component: UserDashboardComponent }
    ])
  ]
})
export class DashboardModule { }