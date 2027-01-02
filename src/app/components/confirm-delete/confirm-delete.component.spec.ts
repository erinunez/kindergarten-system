import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmDeleteComponent } from './confirm-delete.component';

describe('ConfirmDeleteComponent', () => {
  let fixture: ComponentFixture<ConfirmDeleteComponent>;
  let events: string[];

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfirmDeleteComponent);
    fixture.componentRef.setInput('heading', 'Delete user?');
    events = [];
    fixture.componentInstance.confirmed.subscribe(() => events.push('confirmed'));
    fixture.componentInstance.cancelled.subscribe(() => events.push('cancelled'));
    fixture.detectChanges();
  });

  const page = () => fixture.nativeElement as HTMLElement;
  const buttons = () => Array.from(page().querySelectorAll('button'));

  it('reports which button was clicked', () => {
    buttons()[0].click();
    buttons()[1].click();
    expect(events).toEqual(['cancelled', 'confirmed']);
  });

  it('is cancelled by a click outside the dialog, but not inside it', () => {
    page().querySelector<HTMLElement>('[role="dialog"]')!.click();
    expect(events).toEqual([]);
    (page().firstElementChild as HTMLElement).click();
    expect(events).toEqual(['cancelled']);
  });

  it('cannot be closed while deleting', () => {
    fixture.componentRef.setInput('deleting', true);
    fixture.detectChanges();
    expect(buttons().every((button) => button.disabled)).toBeTrue();
    (page().firstElementChild as HTMLElement).click();
    expect(events).toEqual([]);
  });

  it('shows why deleting failed', () => {
    fixture.componentRef.setInput('error', 'Could not delete the user.');
    fixture.detectChanges();
    expect(page().querySelector('[role="alert"]')!.textContent).toContain('Could not delete the user.');
  });
});
