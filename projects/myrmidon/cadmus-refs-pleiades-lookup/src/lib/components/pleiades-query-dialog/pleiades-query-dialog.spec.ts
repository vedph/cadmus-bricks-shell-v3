import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  MAT_DIALOG_DATA,
  MatDialogClose,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';

import { PleiadesSearchResult } from '../../models';
import { PleiadesQueryComponent } from '../pleiades-query/pleiades-query';
import {
  PleiadesQueryDialogComponent,
  PleiadesQueryDialogData,
} from './pleiades-query-dialog';

const PLACE: PleiadesSearchResult = {
  id: '570406',
  uriPrefix: 'https://pleiades.stoa.org/places/',
  name: 'Epidauros',
  type: 'settlement',
  types: ['settlement'],
  lat: 37.6,
  lng: 23.1,
  distance: null,
};

/** A stand-in for the query component, with its selected place. */
@Component({
  selector: 'cadmus-pleiades-query',
  template: '',
  providers: [
    { provide: PleiadesQueryComponent, useExisting: FakeQueryComponent },
  ],
})
class FakeQueryComponent {
  readonly selectedPlace = signal<PleiadesSearchResult | undefined>(undefined);
}

describe('PleiadesQueryDialogComponent', () => {
  function create(data?: PleiadesQueryDialogData) {
    TestBed.configureTestingModule({
      imports: [PleiadesQueryDialogComponent],
      providers: [
        { provide: MatDialogRef, useValue: { close: vi.fn() } },
        { provide: MAT_DIALOG_DATA, useValue: data },
      ],
    });
    // the query component (with its map) is not needed to test the data
    TestBed.overrideComponent(PleiadesQueryDialogComponent, {
      set: { imports: [], template: '' },
    });
    return TestBed.createComponent(PleiadesQueryDialogComponent)
      .componentInstance;
  }

  it('should have no request without data', () => {
    const dialog = create(undefined);
    expect(dialog.request).toBeUndefined();
    expect(dialog.autoSearch).toBe(false);
  });

  it('should search the toponyms of the item name', () => {
    const dialog = create({ item: PLACE });
    expect(dialog.request).toEqual({
      text: 'Epidauros',
      scopes: ['plttl', 'nmrmz', 'nmatt'],
    });
    expect(dialog.autoSearch).toBe(true);
  });

  it('should prefer the request to the item', () => {
    const request = { text: 'Athens', scopes: ['plttl' as const] };
    const dialog = create({ item: PLACE, request });
    expect(dialog.request).toBe(request);
    expect(dialog.autoSearch).toBe(false);
  });

  it('should honor an explicit autoSearch', () => {
    const dialog = create({ item: PLACE, autoSearch: false });
    expect(dialog.autoSearch).toBe(false);
  });

  it('should close with the picked place', () => {
    const dialog = create({ item: PLACE });
    const ref = TestBed.inject(MatDialogRef);
    dialog.pick(PLACE);
    expect(ref.close).toHaveBeenCalledWith(PLACE);
  });

  describe('accept bar', () => {
    function createWithBar() {
      const close = vi.fn();
      TestBed.configureTestingModule({
        imports: [PleiadesQueryDialogComponent],
        providers: [
          { provide: MatDialogRef, useValue: { close } },
          { provide: MAT_DIALOG_DATA, useValue: undefined },
        ],
      });
      // keep the template, only replacing the query component
      TestBed.overrideComponent(PleiadesQueryDialogComponent, {
        remove: { imports: [PleiadesQueryComponent, MatDialogModule] },
        add: {
          imports: [FakeQueryComponent, MatDialogClose],
          schemas: [NO_ERRORS_SCHEMA],
        },
      });
      const fixture = TestBed.createComponent(PleiadesQueryDialogComponent);
      fixture.detectChanges();
      const host: HTMLElement = fixture.nativeElement;
      return {
        fixture,
        close,
        query: fixture.componentInstance.query() as unknown as FakeQueryComponent,
        accept: host.querySelector<HTMLButtonElement>('button.accept')!,
        selection: host.querySelector<HTMLElement>('.selection')!,
      };
    }

    for (const name of ['cancel', 'close']) {
      it(`should close with undefined on ${name}`, () => {
        const { fixture, query } = createWithBar();
        query.selectedPlace.set(PLACE);
        fixture.detectChanges();
        const button = fixture.debugElement
          .queryAll(By.directive(MatDialogClose))
          .find((b) => b.nativeElement.classList.contains(name))!;
        // not an empty string, which the lookup would take as an item
        expect(button.injector.get(MatDialogClose).dialogResult).toBeUndefined();
      });
    }

    it('should disable accept without a selected place', () => {
      const { fixture, accept, close } = createWithBar();
      expect(accept.disabled).toBe(true);
      fixture.componentInstance.accept();
      expect(close).not.toHaveBeenCalled();
    });

    it('should show and accept the selected place', () => {
      const { fixture, accept, close, query, selection } = createWithBar();
      query.selectedPlace.set(PLACE);
      fixture.detectChanges();
      expect(selection.textContent).toContain('Epidauros');
      expect(selection.textContent).toContain('570406');
      expect(accept.disabled).toBe(false);
      accept.click();
      expect(close).toHaveBeenCalledWith(PLACE);
    });
  });
});
