import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { getErrorMessage } from '../../utils/api-error';
import { NO_PHOTO_CHANGE, PhotoChange } from '../../utils/photo';
import { PhotoFieldComponent } from '../photo-field/photo-field.component';

/** Lets every user change their own photo. */
@Component({
  selector: 'app-my-photo',
  imports: [RouterLink, PhotoFieldComponent],
  templateUrl: './my-photo.component.html',
})
export class MyPhotoComponent implements OnInit {
  authService = inject(AuthService);
  private notifications = inject(NotificationService);
  private router = inject(Router);

  change: PhotoChange = NO_PHOTO_CHANGE;
  saving = false;
  error = '';

  ngOnInit() {
    this.authService.refreshPhoto();
  }

  get hasChange(): boolean {
    return this.change.file !== null || this.change.removed;
  }

  save() {
    if (!this.hasChange) return;
    const { file } = this.change;
    this.error = '';
    this.saving = true;
    this.authService.changePhoto(file).subscribe({
      next: () => {
        this.saving = false;
        this.notifications.success(file ? 'Photo saved.' : 'Photo removed.');
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.saving = false;
        this.error = getErrorMessage(err, 'Could not save the photo. Please try again.');
      },
    });
  }
}
