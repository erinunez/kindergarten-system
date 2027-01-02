import { Component, ElementRef, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';

/** Whether the browser can show the camera on the page. It only can on HTTPS or localhost. */
export function canShowCamera(): boolean {
  return !!navigator.mediaDevices?.getUserMedia;
}

/** Shows the camera on the page, and takes one photo with it. */
@Component({
  selector: 'app-camera',
  templateUrl: './camera.component.html',
})
export class CameraComponent implements OnInit, OnDestroy {
  @Output() taken = new EventEmitter<File>();
  @Output() cancelled = new EventEmitter<void>();

  @ViewChild('video') private video?: ElementRef<HTMLVideoElement>;

  stream: MediaStream | null = null;
  ready = false;
  error = '';
  canSwitch = false;
  /** On a phone, the back camera faces the child. */
  private facingMode: 'environment' | 'user' = 'environment';
  /** Only the latest request for a camera may turn it on. */
  private request = 0;

  ngOnInit() {
    this.start();
  }

  ngOnDestroy() {
    this.stop();
  }

  async start() {
    this.stop();
    this.error = '';
    const request = this.request;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: this.facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      // The user may have closed or switched the camera while this one started.
      if (request !== this.request) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      this.stream = stream;
      // Which cameras there are is only known after permission was given.
      const devices = await navigator.mediaDevices.enumerateDevices();
      this.canSwitch = devices.filter((device) => device.kind === 'videoinput').length > 1;
    } catch (error) {
      if (request === this.request) this.error = cameraErrorMessage(error);
    }
  }

  switchCamera() {
    this.facingMode = this.facingMode === 'environment' ? 'user' : 'environment';
    this.start();
  }

  async takePhoto() {
    const video = this.video?.nativeElement;
    if (!video?.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')!.drawImage(video, 0, 0);
    // Angular does not notice toBlob's callback, but it does notice a promise,
    // so without one the page would keep showing the camera.
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));
    if (blob) {
      this.taken.emit(new File([blob], 'camera-photo.jpg', { type: 'image/jpeg' }));
    } else {
      this.error = 'Could not take the photo. Please try again.';
    }
  }

  /** Also turns off the camera's light. */
  private stop() {
    this.request++;
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    this.ready = false;
  }
}

function cameraErrorMessage(error: unknown): string {
  switch (error instanceof DOMException ? error.name : '') {
    case 'NotAllowedError':
      return 'The camera is blocked. Allow it for this site in your browser settings, or choose a photo instead.';
    case 'NotFoundError':
      return 'No camera was found. Please choose a photo instead.';
    case 'NotReadableError':
      return 'The camera is being used by another app. Close that app and try again.';
    default:
      return 'Could not start the camera. Please try again, or choose a photo instead.';
  }
}
