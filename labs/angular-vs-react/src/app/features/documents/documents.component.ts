import { AsyncPipe, DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { DocumentsService } from '../../core/documents.service';

@Component({
  selector: 'app-documents',
  imports: [AsyncPipe, DecimalPipe],
  template: `
    <h1>Library</h1>
    @if (view$ | async; as view) {
      @if (view.status === 'loading') {
        <p>Loading documents...</p>
      } @else if (view.status === 'error') {
        <p role="alert">{{ view.message }}</p>
      } @else {
        <p class="quota">
          Storage: {{ view.quota.usedBytes / 1048576 | number: '1.1-1' }} MB of
          {{ view.quota.maxBytes / 1048576 | number: '1.0-0' }} MB
          ({{ view.quota.usedDocuments }} / {{ view.quota.maxDocuments }} documents)
        </p>
        @for (doc of view.documents; track doc.id) {
          <article>
            <h2>{{ doc.title }}</h2>
            <p>{{ doc.sizeBytes / 1048576 | number: '1.1-1' }} MB · {{ doc.status }}</p>
          </article>
        } @empty {
          <p>No documents yet. Upload a PDF from the React app.</p>
        }
      }
    }
  `,
  styles: [
    `
      article { border: 1px solid #d9d4c7; border-radius: 12px; padding: 12px 16px; margin-bottom: 12px; }
      h2 { font-size: 16px; margin: 0 0 4px; }
      p[role='alert'] { color: #dc2626; }
      .quota { color: #6b665c; font-size: 14px; }
    `
  ]
})
export class DocumentsComponent {
  protected readonly view$ = inject(DocumentsService).loadView();
}
