import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { WishlistButtonComponent } from './wishlist-button.component';
import { WishlistToggle } from '../../../state/wishlist/store/wishlist.actions';
import { selectWishlistHas } from '../../../state/wishlist/store/wishlist.selectors';

describe('WishlistButtonComponent', () => {
  let fixture: ComponentFixture<WishlistButtonComponent>;
  let component: WishlistButtonComponent;
  let store: MockStore;
  const product = { id: 42, name: 'Demo' };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WishlistButtonComponent],
      providers: [provideMockStore({ initialState: { wishlist: { items: [] } } })],
    }).compileComponents();

    store = TestBed.inject(MockStore);

    fixture = TestBed.createComponent(WishlistButtonComponent);
    component = fixture.componentInstance;
    component.product = product;
    spyOn(store, 'dispatch');
    fixture.detectChanges();
  });

  it('renders button and dispatches toggle on click', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(button).toBeTruthy();
    button.click();
    expect(store.dispatch).toHaveBeenCalledWith(WishlistToggle({ product }));
  });

  it('applies filled class when item is in wishlist', () => {
    store.setState({ wishlist: { items: [product] } });
    store.refreshState();
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(button.classList).toContain('filled');
  });
});
