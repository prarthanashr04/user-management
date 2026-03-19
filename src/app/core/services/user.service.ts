import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { User } from 'src/app/shared/models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private usersSubject = new BehaviorSubject<User[]>([]);
  users$ = this.usersSubject.asObservable();

  constructor() {
    this.usersSubject.next([
      { name: 'Preeti', email: 'preeti@gmail.com', role: 'Admin' },
      { name: 'Shruti', email: 'shruti@gmail.com', role: 'Editor' }
    ]);
  }

  addUser(user: User) {
    const current = this.usersSubject.value;
    this.usersSubject.next([...current, user]);
  }
}