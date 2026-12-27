import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ACTIVITY_CATEGORIES, ActivityCategory, ActivityImage } from '../../models/activity';
import { ActivitiesService } from '../../services/activities.service';
import { NotificationService } from '../../services/notification.service';
import { applyFieldErrors, getErrorMessage } from '../../utils/api-error';
import { toDateInputValue } from '../../utils/date-input';
import { FieldErrorComponent } from '../field-error/field-error.component';

interface NewImage {
  file: File;
  previewUrl: string;
}

// The same limits as the API.
const MAX_IMAGES = 10;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Creates an activity, or edits one when the route has an id. */
@Component({
  selector: 'app-create-activity',
  imports: [TitleCasePipe, ReactiveFormsModule, RouterLink, FieldErrorComponent],
  templateUrl: './create-activity.component.html',
  styleUrl: './create-activity.component.css'
})
export class CreateActivityComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder).nonNullable;
  private activitiesService = inject(ActivitiesService);
  private notifications = inject(NotificationService);
  private router = inject(Router);
  private idParam = inject(ActivatedRoute).snapshot.paramMap.get('id');

  readonly categories = ACTIVITY_CATEGORIES;
  readonly maxImages = MAX_IMAGES;
  readonly acceptedTypes = IMAGE_TYPES.join(',');

  /** The activity being edited, or null for a new one. */
  readonly editId = this.idParam === null ? null : Number(this.idParam);
  loading = this.editId !== null;
  loadError = '';
  saving = false;
  error = '';

  savedImages: ActivityImage[] = [];
  newImages: NewImage[] = [];
  removedImageIds: number[] = [];
  imageError = '';

  form = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(255)]],
    description: ['', [Validators.required, Validators.maxLength(5000)]],
    activity_date: [toDateInputValue(new Date()), Validators.required],
    category: this.fb.control<ActivityCategory>('art', Validators.required),
  });

  ngOnInit() {
    this.loadActivity();
  }

  ngOnDestroy() {
    this.newImages.forEach((image) => URL.revokeObjectURL(image.previewUrl));
  }

  loadActivity() {
    if (this.editId === null) {
      return;
    }
    this.loading = true;
    this.loadError = '';
    this.activitiesService.getActivity(this.editId).subscribe({
      next: (activity) => {
        this.loading = false;
        if (!activity.can_manage) {
          this.notifications.error('You can only edit activities you created.');
          this.router.navigate(['/activities']);
          return;
        }
        const { title, description, activity_date, category, images } = activity;
        this.form.reset({ title, description, activity_date, category });
        this.savedImages = images;
      },
      error: (err) => {
        this.loading = false;
        this.loadError = getErrorMessage(err, 'Could not load the activity.');
      },
    });
  }

  get imageCount(): number {
    return this.savedImages.length + this.newImages.length;
  }

  addImages(event: Event) {
    const input = event.target as HTMLInputElement;
    this.imageError = '';
    for (const file of Array.from(input.files ?? [])) {
      if (!IMAGE_TYPES.includes(file.type)) {
        this.imageError = `${file.name} is not a JPG, PNG or WebP image.`;
      } else if (file.size > MAX_IMAGE_BYTES) {
        this.imageError = `${file.name} is larger than 5 MB.`;
      } else if (this.imageCount >= MAX_IMAGES) {
        this.imageError = `An activity can have at most ${MAX_IMAGES} images.`;
        break;
      } else {
        this.newImages.push({ file, previewUrl: URL.createObjectURL(file) });
      }
    }
    // Lets the same file be chosen again after it was removed.
    input.value = '';
  }

  removeNewImage(image: NewImage) {
    this.imageError = '';
    URL.revokeObjectURL(image.previewUrl);
    this.newImages = this.newImages.filter((other) => other !== image);
  }

  /** The image is only deleted when the form is saved. */
  removeSavedImage(image: ActivityImage) {
    this.imageError = '';
    this.removedImageIds.push(image.id);
    this.savedImages = this.savedImages.filter((other) => other !== image);
  }

  save() {
    this.error = '';
    // The API trims text, so a value of only spaces would be rejected there.
    const { title, description } = this.form.getRawValue();
    this.form.patchValue({ title: title.trim(), description: description.trim() });
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const files = this.newImages.map((image) => image.file);
    const save$ =
      this.editId === null
        ? this.activitiesService.addActivity(value, files)
        : this.activitiesService.updateActivity(this.editId, value, files, this.removedImageIds);

    this.saving = true;
    save$.subscribe({
      next: () => {
        this.saving = false;
        this.notifications.success(this.editId === null ? 'Activity created.' : 'Activity updated.');
        this.router.navigate(['/activities']);
      },
      error: (err) => {
        this.saving = false;
        if (!applyFieldErrors(this.form, err)) {
          this.error = getErrorMessage(err, 'Could not save the activity. Please try again.');
        }
      },
    });
  }
}
