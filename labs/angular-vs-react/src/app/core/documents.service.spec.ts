import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DocumentsService } from './documents.service';
import { ViewState } from './models';

const quota = { maxDocuments: 20, usedDocuments: 0, maxBytes: 104857600, usedBytes: 0 };

describe('DocumentsService', () => {
  let service: DocumentsService;
  let http: HttpTestingController;
  let states: ViewState[];

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(DocumentsService);
    http = TestBed.inject(HttpTestingController);
    states = [];
    service.loadView().subscribe((state) => states.push(state));
  });

  afterEach(() => http.verify());

  it('emits loading and then the documents with the quota', () => {
    http.expectOne('/api/documents').flush([]);
    http.expectOne('/api/documents/quota').flush(quota);
    expect(states.map((state) => state.status)).toEqual(['loading', 'ready']);
  });

  it('emits an error state when the server fails', () => {
    http.expectOne('/api/documents/quota').flush(quota);
    http.expectOne('/api/documents').flush({ message: 'boom' }, { status: 500, statusText: 'Server Error' });
    expect(states.map((state) => state.status)).toEqual(['loading', 'error']);
  });
});
