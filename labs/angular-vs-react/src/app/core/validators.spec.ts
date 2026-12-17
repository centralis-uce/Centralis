import { FormControl } from '@angular/forms';
import { institutionalEmail } from './validators';

describe('institutionalEmail', () => {
  it('accepts an institutional address ignoring case and spaces', () => {
    expect(institutionalEmail(new FormControl(' Ana@UCE.edu.ec '))).toBeNull();
  });

  it('rejects other domains', () => {
    expect(institutionalEmail(new FormControl('ana@gmail.com'))).toEqual({ institutionalEmail: true });
  });

  it('leaves empty values to the required validator', () => {
    expect(institutionalEmail(new FormControl(''))).toBeNull();
  });
});
