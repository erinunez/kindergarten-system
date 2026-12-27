import { AfterViewInit, Component, ElementRef, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { Activity, ActivityImage } from '../../models/activity';
import { ActivitiesService } from '../../services/activities.service';
import { getCategoryStyle } from '../../utils/activity-category';
import { getErrorMessage } from '../../utils/api-error';
import { imageFileName, saveFile } from '../../utils/save-file';

/** Pop-up with everything about one activity. It opens as soon as it is rendered. */
@Component({
  selector: 'app-activity-details',
  imports: [DatePipe, TitleCasePipe],
  templateUrl: './activity-details.component.html',
})
export class ActivityDetailsComponent implements AfterViewInit {
  private activitiesService = inject(ActivitiesService);

  activity = input.required<Activity>();
  closed = output<void>();

  private dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  selectedIndex = signal(0);
  selectedImage = computed(() => this.activity().images[this.selectedIndex()]);
  category = computed(() => getCategoryStyle(this.activity().category));

  downloading = signal(false);
  downloadError = signal('');

  ngAfterViewInit() {
    // showModal() keeps keyboard focus inside, closes on Escape and returns
    // focus to the Details button afterwards.
    this.dialog().nativeElement.showModal();
  }

  download(images: ActivityImage[]) {
    const { id, title, images: allImages } = this.activity();
    this.downloading.set(true);
    this.downloadError.set('');
    this.activitiesService.getImageFiles(id, images).subscribe({
      next: (files) => {
        this.downloading.set(false);
        files.forEach((file, i) => {
          const photoNumber = allImages.indexOf(images[i]) + 1;
          saveFile(file, imageFileName(title, photoNumber, file.type));
        });
      },
      error: (err) => {
        this.downloading.set(false);
        this.downloadError.set(getErrorMessage(err, 'Could not download the photos. Please try again.'));
      },
    });
  }

  close() {
    this.dialog().nativeElement.close();
  }

  /** The content covers the whole dialog, so only the backdrop is outside it. */
  closeOnBackdrop(event: MouseEvent) {
    if (event.target === this.dialog().nativeElement) {
      this.close();
    }
  }
}
