import { Component, Input } from '@angular/core';

/**
 * A person's photo in a circle, or the first letter of their name without one.
 * Show the name next to it: the photo is only decoration to a screen reader.
 */
@Component({
  selector: 'app-avatar',
  host: { class: 'block shrink-0' },
  template: `
    @if (photoUrl && photoUrl !== failedUrl) {
      <img
        [src]="photoUrl"
        alt=""
        (error)="failedUrl = photoUrl"
        [class]="'rounded-full object-cover bg-blue-100 ' + sizes[size]"
      />
    } @else {
      <div
        aria-hidden="true"
        [class]="'rounded-full bg-blue-200 flex items-center justify-center text-blue-800 font-semibold ' + sizes[size]"
      >{{ name.trim().charAt(0) }}</div>
    }
  `,
})
export class AvatarComponent {
  @Input({ required: true }) name!: string;
  @Input({ required: true }) photoUrl!: string | null | undefined;
  @Input() size: 'small' | 'large' = 'small';

  readonly sizes = { small: 'h-10 w-10 text-sm', large: 'h-24 w-24 text-3xl' };
  /** Links expire, so a page that was left open can have one that no longer works. */
  failedUrl: string | null = null;
}
