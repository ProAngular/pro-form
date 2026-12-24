import { ComponentFixture } from '@angular/core/testing';

/** Runs change detection, lets pending work finish, then runs it once more. */
export async function settle(
  fixture: ComponentFixture<unknown>,
): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}
