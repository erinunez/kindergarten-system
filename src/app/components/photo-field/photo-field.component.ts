import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { ACCEPTED_IMAGE_TYPES, getImageError } from '../../utils/image-file';
import { PhotoChange } from '../../utils/photo';
import { AvatarComponent } from '../avatar/avatar.component';
import { CameraComponent, canShowCamera } from '../camera/camera.component';

/** A form field to add, replace or remove a person's photo. Saving is up to the form. */
@Component({
  selector: 'app-photo-field',
  imports: [AvatarComponent, CameraComponent],
  templateUrl: './photo-field.component.html',
})
export class PhotoFieldComponent implements OnDestroy {
  /** For the field's label. */
  @Input({ required: true }) inputId!: string;
  @Input({ required: true }) name!: string;
  /** The saved photo, if there is one. */
  @Input({ required: true }) currentUrl!: string | null | undefined;
  @Input() disabled = false;
  @Output() changed = new EventEmitter<PhotoChange>();

  readonly acceptedTypes = ACCEPTED_IMAGE_TYPES;
  chosen: { file: File; previewUrl: string } | null = null;
  removed = false;
  error = '';
  cameraOpen = false;

  get shownUrl(): string | null {
    return this.chosen?.previewUrl ?? (this.removed ? null : (this.currentUrl ?? null));
  }

  ngOnDestroy() {
    this.forgetChosen();
  }

  /** Without a camera on the page, a phone can still open its own camera app. */
  openCamera(cameraApp: HTMLInputElement) {
    this.error = '';
    if (canShowCamera()) {
      this.cameraOpen = true;
    } else {
      cameraApp.click();
    }
  }

  choose(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    // Lets the same file be chosen again after it was removed.
    input.value = '';
    if (file) this.setPhoto(file);
  }

  setPhoto(file: File) {
    this.cameraOpen = false;
    this.error = getImageError(file);
    if (this.error) return;
    this.forgetChosen();
    this.chosen = { file, previewUrl: URL.createObjectURL(file) };
    this.removed = false;
    this.emit();
  }

  /** Goes back to the saved photo. */
  undo() {
    this.error = '';
    this.forgetChosen();
    this.removed = false;
    this.emit();
  }

  remove() {
    this.error = '';
    this.removed = true;
    this.emit();
  }

  private emit() {
    this.changed.emit({ file: this.chosen?.file ?? null, removed: this.removed });
  }

  private forgetChosen() {
    if (this.chosen) URL.revokeObjectURL(this.chosen.previewUrl);
    this.chosen = null;
  }
}
