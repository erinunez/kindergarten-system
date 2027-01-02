import { Component, EventEmitter, Input, Output } from '@angular/core';

/** Asks before something is deleted. Put the explanation between the tags. */
@Component({
  selector: 'app-confirm-delete',
  template: `
    <div class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" (click)="cancel()">
      <div
        class="bg-white rounded-xl shadow-xl max-w-md w-full max-h-full overflow-y-auto p-5 sm:p-6 border border-blue-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        (click)="$event.stopPropagation()"
      >
        <h3 id="delete-title" class="text-lg font-semibold text-indigo-900 mb-2">{{ heading }}</h3>
        <p class="text-indigo-700 text-sm mb-6 break-words"><ng-content /></p>
        @if (error) {
          <div class="bg-red-100 border border-red-300 text-red-800 px-4 py-3 rounded-lg mb-4 text-sm" role="alert">{{ error }}</div>
        }
        <div class="flex justify-end gap-3">
          <button
            type="button"
            (click)="cancel()"
            [disabled]="deleting"
            class="flex-1 sm:flex-none px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 font-medium"
          >
            Cancel
          </button>
          <button
            type="button"
            (click)="confirmed.emit()"
            [disabled]="deleting"
            class="flex-1 sm:flex-none px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium disabled:opacity-50"
          >
            {{ deleting ? 'Deleting...' : 'Delete' }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ConfirmDeleteComponent {
  @Input({ required: true }) heading!: string;
  @Input() deleting = false;
  @Input() error = '';
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  /** A deletion that has started can no longer be cancelled. */
  cancel() {
    if (!this.deleting) this.cancelled.emit();
  }
}
