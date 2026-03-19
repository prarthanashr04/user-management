import { Component, OnInit, ViewChild, ViewContainerRef, EnvironmentInjector, createNgModule } from '@angular/core';
import { Subscription } from 'rxjs';
import { UserService } from 'src/app/core/services/user.service';
import { User } from 'src/app/shared/models/user.model';

@Component({
  selector: 'app-user-dashboard',
  templateUrl: './user-dashboard.component.html',
  styleUrls: ['./user-dashboard.component.css']
})
export class UserDashboardComponent implements OnInit {

  users: User[] = [];
  showModal = false;
  chart: any;
  @ViewChild('formContainer', { read: ViewContainerRef, static: false })
  formContainer!: ViewContainerRef;
  subscription!: Subscription;
  currentPage: number = 1;
  itemsPerPage: number = 5;
  isLoading: Boolean = false;

  constructor(
    private userService: UserService,
    private injector: EnvironmentInjector
  ) { }

  ngOnInit(): void {
    this.subscription = this.userService.users$
      .subscribe(data => {
        this.users = data;
        this.updateChart(data);
      });
  }

  async openModal() {
    this.showModal = true;
    this.isLoading = true;
    setTimeout(async () => {
      if (!this.formContainer) return;

      this.formContainer.clear();
      const userFormModule = await import('../user-form/user-form.module');
      const moduleRef = createNgModule(userFormModule.UserFormModule, this.injector);
      const { UserFormComponent } = await import('../user-form/user-form.component');

      const componentRef = this.formContainer.createComponent(UserFormComponent, {
        ngModuleRef: moduleRef
      });
      componentRef.instance.userAdded.subscribe(user => {
        this.onUserAdded(user);
      });
      (this as any).currentModuleRef = moduleRef;
      (this as any).currentComponentRef = componentRef;
      this.isLoading = false;
    }, 300);
  }

  closeModal() {
    this.showModal = false;
    if ((this as any).currentComponentRef) {
      (this as any).currentComponentRef.destroy();
    }
    if ((this as any).currentModuleRef) {
      (this as any).currentModuleRef.destroy();
    }
    this.formContainer.clear();
  }

  onUserAdded(user: User) {
    this.userService.addUser(user);
    this.closeModal();
  }

  updateChart(users: User[]) {
    const roleCount = { Admin: 0, Editor: 0, Viewer: 0 };
    users.forEach(u => roleCount[u.role]++);
    const data = Object.values(roleCount);
    if (this.chart) {
      this.chart.data = this.getChartConfig(data); // 🔥 reuse
      this.chart.update();
    } else {
      this.createChart(data);
    }
  }

  getChartConfig(data: number[]) {
    return {
      labels: ['Admin', 'Editor', 'Viewer'],
      datasets: [{
        data: data,
        backgroundColor: ['#1c4980', '#4caf50', '#ff9800']
      }]
    };
  }

  async createChart(data: number[]) {
    const { Chart } = await import('chart.js/auto');
    this.chart = new Chart('roleChart', {
      type: 'pie',
      data: this.getChartConfig(data),
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  }

  get paginatedUsers(): User[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.users.slice(start, start + this.itemsPerPage);
  }

  get totalPages(): number {
    return Math.ceil(this.users.length / this.itemsPerPage);
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
}