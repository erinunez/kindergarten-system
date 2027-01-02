import { NgZone } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CameraComponent } from './camera.component';

describe('CameraComponent', () => {
  let fixture: ComponentFixture<CameraComponent>;
  let page: HTMLElement;
  let getUserMedia: jasmine.Spy;

  /** A moving picture in place of a real camera. */
  function fakeStream(): MediaStream {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 48;
    canvas.getContext('2d')!.fillRect(0, 0, 64, 48);
    return canvas.captureStream(10);
  }

  function open(cameras = 1) {
    spyOn(navigator.mediaDevices, 'enumerateDevices').and.resolveTo(
      Array(cameras).fill({ kind: 'videoinput' } as MediaDeviceInfo),
    );
    fixture = TestBed.createComponent(CameraComponent);
    page = fixture.nativeElement;
    fixture.detectChanges();
  }

  const button = (text: string) =>
    Array.from(page.querySelectorAll('button')).find((b) => b.textContent!.trim() === text);

  async function until(condition: () => boolean) {
    while (!condition()) {
      await new Promise((resolve) => setTimeout(resolve, 10));
      fixture.detectChanges();
    }
  }

  beforeEach(() => {
    getUserMedia = spyOn(navigator.mediaDevices, 'getUserMedia').and.callFake(async () => fakeStream());
  });

  it('takes a JPEG photo of what the camera shows', async () => {
    open();
    expect(button('Take photo')!.disabled).toBeTrue();
    await until(() => !button('Take photo')!.disabled);
    let updatesPage = false;
    const photo = new Promise<File>((resolve) =>
      fixture.componentInstance.taken.subscribe((taken) => {
        updatesPage = NgZone.isInAngularZone();
        resolve(taken);
      }),
    );
    button('Take photo')!.click();

    const file = await photo;
    expect(updatesPage).toBeTrue();
    expect(file.type).toBe('image/jpeg');
    const image = await createImageBitmap(file);
    expect([image.width, image.height]).toEqual([64, 48]);
  });

  it('turns the camera off when it is closed', async () => {
    open();
    await until(() => !!fixture.componentInstance.stream);
    const [track] = fixture.componentInstance.stream!.getTracks();
    fixture.destroy();
    expect(track.readyState).toBe('ended');
  });

  it('turns the camera off when it was closed before permission was given', async () => {
    let allow!: (stream: MediaStream) => void;
    getUserMedia.and.returnValue(new Promise((resolve) => (allow = resolve)));
    open();
    fixture.destroy();
    const stream = fakeStream();
    allow(stream);
    await new Promise((resolve) => setTimeout(resolve));
    expect(stream.getTracks()[0].readyState).toBe('ended');
  });

  it('starts with the back camera, and can switch when there is another', async () => {
    open(2);
    await until(() => !!button('Switch camera'));
    button('Switch camera')!.click();
    expect(getUserMedia.calls.allArgs().map(([constraints]) => constraints.video.facingMode)).toEqual([
      'environment',
      'user',
    ]);
  });

  it('leaves only one camera on when it is switched twice quickly', async () => {
    const streams: MediaStream[] = [];
    getUserMedia.and.callFake(async () => {
      streams.push(fakeStream());
      return streams[streams.length - 1];
    });
    open(2);
    await until(() => !!button('Switch camera'));
    button('Switch camera')!.click();
    button('Switch camera')!.click();
    await until(() => !!fixture.componentInstance.stream);
    expect(streams.map((stream) => stream.getTracks()[0].readyState)).toEqual(['ended', 'ended', 'live']);
  });

  it('explains a blocked camera, and can try again', async () => {
    getUserMedia.and.rejectWith(new DOMException('', 'NotAllowedError'));
    open();
    await until(() => !!page.querySelector('[role="alert"]'));
    expect(page.querySelector('[role="alert"]')!.textContent).toContain('The camera is blocked.');
    expect(button('Take photo')).toBeUndefined();

    getUserMedia.and.callFake(async () => fakeStream());
    button('Try again')!.click();
    await until(() => button('Take photo')?.disabled === false);
    expect(page.querySelector('[role="alert"]')).toBeNull();
  });
});
