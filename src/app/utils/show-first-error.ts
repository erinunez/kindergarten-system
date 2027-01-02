import { Injector, afterNextRender } from '@angular/core';

/** Scrolls to the first message on a page that may be longer than the screen. */
export function showFirstError(page: HTMLElement, injector: Injector): void {
  // The message is only on the page after it has been updated.
  afterNextRender(
    () => page.querySelector('[role="alert"]')?.scrollIntoView({ block: 'center' }),
    { injector },
  );
}
