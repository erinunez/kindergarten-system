import { Component, OnInit, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { Teacher } from '../../models/user';
import { UserService } from '../../services/user.service';
import { getErrorMessage } from '../../utils/api-error';
import { AvatarComponent } from '../avatar/avatar.component';

@Component({
  selector: 'app-contacts',
  imports: [NgClass, AvatarComponent],
  templateUrl: './contacts.component.html',
})
export class ContactsComponent implements OnInit {
  private userService = inject(UserService);

  readonly avatarColors = [
    'from-blue-300 to-blue-400',
    'from-green-300 to-green-400',
    'from-indigo-300 to-indigo-400',
  ];

  teachers: Teacher[] = [];
  loading = true;
  loadError = '';

  ngOnInit() {
    this.userService.getTeachers().subscribe({
      next: (teachers) => {
        this.teachers = teachers;
        this.loading = false;
      },
      error: (err) => {
        this.loadError = getErrorMessage(err, 'Could not load our team.');
        this.loading = false;
      },
    });
  }
}
