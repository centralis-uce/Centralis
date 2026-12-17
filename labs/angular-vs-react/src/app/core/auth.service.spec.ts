import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('stores the session after a successful login', () => {
    service.login('ana@uce.edu.ec', 'Password123').subscribe();
    const request = http.expectOne('/api/auth/login');
    expect(request.request.method).toBe('POST');
    request.flush({ email: 'ana@uce.edu.ec', fullName: 'Ana', message: 'Login successful', token: 'id.1.sig' });
    expect(service.isAuthenticated()).toBe(true);
    expect(service.userName()).toBe('Ana');
    expect(service.token()).toBe('id.1.sig');
  });

  it('clears the session on logout', () => {
    service.login('ana@uce.edu.ec', 'Password123').subscribe();
    http.expectOne('/api/auth/login').flush({ email: 'a', fullName: 'Ana', message: 'ok', token: 't' });
    service.logout();
    expect(service.isAuthenticated()).toBe(false);
  });
});
