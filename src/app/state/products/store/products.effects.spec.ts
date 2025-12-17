import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, ReplaySubject, of, throwError } from 'rxjs';
import { ProductsEffects } from './products.effects';
import { ProductService } from '../service/product.service';
import { ProductsAction } from './products.actions';

describe('ProductsEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: ProductsEffects;
  let productService: jasmine.SpyObj<ProductService>;

  beforeEach(() => {
    const serviceSpy = jasmine.createSpyObj('ProductService', ['getProducts', 'getRating']);
    TestBed.configureTestingModule({
      providers: [
        ProductsEffects,
        provideMockActions(() => actions$ as unknown as Observable<any>),
        { provide: ProductService, useValue: serviceSpy },
      ],
    });

    effects = TestBed.inject(ProductsEffects);
    productService = TestBed.inject(ProductService) as jasmine.SpyObj<ProductService>;
    actions$ = new ReplaySubject<any>(1);
  });

  it('loadProducts → success', (done) => {
    const payload = { results: [{ id: 1, name: 'P1', price: 10 }], count: 1 };
    productService.getProducts.and.returnValue(of(payload));

    effects.loadProducts$.subscribe((action) => {
      expect(action).toEqual(
        ProductsAction.loadProductsSuccess({ data: payload.results, count: payload.count }),
      );
      done();
    });

    actions$.next(ProductsAction.loadProducts({ page: 1, pageSize: 5, minRating: 0, ordering: '' }));
  });

  it('loadProducts → failure', (done) => {
    const error = new Error('fail');
    productService.getProducts.and.returnValue(throwError(() => error));

    effects.loadProducts$.subscribe((action) => {
      expect(action).toEqual(ProductsAction.loadProductsFailure({ error }));
      done();
    });

    actions$.next(ProductsAction.loadProducts({ page: 1, pageSize: 5, minRating: 0, ordering: '' }));
  });
});
