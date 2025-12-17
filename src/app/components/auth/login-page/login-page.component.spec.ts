import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { LoginPageComponent } from './login-page.component';
import { AuthAction } from '../../../state/auth/store/auth.actions';

describe('LoginPageComponent', () => {
  let fixture: ComponentFixture<LoginPageComponent>;
  let component: LoginPageComponent;
  let store: MockStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginPageComponent],
      providers: [
        provideMockStore({
          initialState: { auth: { loading: false, error: null } },
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    fixture = TestBed.createComponent(LoginPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    spyOn(store, 'dispatch');
  });

  it('does not submit when form is invalid', () => {
    component.form.setValue({ username: '', password: '' });
    component.submit();
    expect(store.dispatch).not.toHaveBeenCalled();
    expect(component.form.invalid).toBeTrue();
  });

  it('dispatches login payload when form is valid', () => {
    const user = { username: 'user@example.com', password: '123456' };
    component.form.setValue(user);
    component.submit();
    expect(store.dispatch).toHaveBeenCalledWith(AuthAction.login({ user } as any));
  });
});
