import { Component, Input, OnChanges } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Child } from '../../models/attendance';

/** A field to find a child by typing part of the name, and choose it from a list. */
@Component({
  selector: 'app-child-search',
  templateUrl: './child-search.component.html',
})
export class ChildSearchComponent implements OnChanges {
  @Input({ required: true }) control!: FormControl<number | null>;
  @Input({ required: true }) children: Child[] = [];
  /** For the field's label. */
  @Input({ required: true }) inputId!: string;

  text = '';
  open = false;
  activeIndex = 0;

  /** Shows the chosen child, or nothing, when the page shows other children. */
  ngOnChanges() {
    const chosen = this.children.find((child) => child.id === this.control.value);
    this.text = chosen ? this.label(chosen) : '';
  }

  get matches(): Child[] {
    // With a child chosen, the text is that child, and the list offers the others.
    if (this.control.value !== null) return this.children;
    const term = this.text.trim().toLowerCase();
    return this.children.filter((child) => this.label(child).toLowerCase().includes(term));
  }

  label(child: Child): string {
    return child.parentName ? `${child.name} (${child.parentName})` : child.name;
  }

  show() {
    if (this.open) return;
    this.open = true;
    this.activeIndex = Math.max(0, this.matches.findIndex((child) => child.id === this.control.value));
  }

  /** Selects the chosen child's name, so that typing searches for another one. */
  onClick(event: Event) {
    this.show();
    if (this.control.value !== null) (event.target as HTMLInputElement).select();
  }

  search(event: Event) {
    this.text = (event.target as HTMLInputElement).value;
    // Changed text no longer stands for the chosen child.
    this.control.setValue(null);
    this.open = true;
    this.activeIndex = 0;
  }

  choose(child: Child) {
    this.control.setValue(child.id);
    this.text = this.label(child);
    this.open = false;
  }

  /** Text that was not used to choose a child is cleared, so it cannot look chosen. */
  leave() {
    this.open = false;
    if (this.control.value === null) this.text = '';
    this.control.markAsTouched();
  }

  onKeydown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!this.open) {
        this.show();
        return;
      }
      const last = this.matches.length - 1;
      const next = this.activeIndex + (event.key === 'ArrowDown' ? 1 : -1);
      this.activeIndex = Math.max(0, Math.min(last, next));
      document.getElementById(this.optionId(this.activeIndex))?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter' && this.open) {
      // Chooses the child instead of submitting the form.
      event.preventDefault();
      const child = this.matches[this.activeIndex];
      if (child) this.choose(child);
    } else if (event.key === 'Escape') {
      this.open = false;
    }
  }

  optionId(index: number): string {
    return `${this.inputId}-option-${index}`;
  }
}
