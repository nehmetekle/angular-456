import { cartReducer } from './cart.reducers';
import { CartAction } from './cart.actions';

describe('cartReducer basic', () => {
  beforeEach(() => {
    spyOn(localStorage, 'getItem').and.returnValue(null);
    spyOn(localStorage, 'setItem').and.stub();
    spyOn(localStorage, 'removeItem').and.stub();
  });
  it('add item increments count and total', () => {
    const product: any = { id: 999, name: 'Test', price: 10 };
    let state: any = cartReducer(undefined as any, { type: '[Init]' } as any);
    state = cartReducer(state, CartAction.addItem({ product, quantity: 2 }));
    expect(state.subtotal).toBeCloseTo(20);
    expect(state.count).toBe(2);
    expect(state.totalPrice).toBeCloseTo(20);
  });

  it('update quantity recalculates total', () => {
    const initial: any = {
      items: [{ product: { id: 1, price: 5 }, quantity: 1 }],
      subtotal: 5,
      discount: 0,
      totalPrice: 5,
      count: 1,
    };
    const state = cartReducer(initial, CartAction.updateQuantity({ productId: 1, quantity: 3 }));
    expect(state.subtotal).toBe(15);
    expect(state.totalPrice).toBe(15);
    expect(state.count).toBe(3);
  });

  it('remove item recalculates total', () => {
    const initial: any = {
      items: [
        { product: { id: 1, price: 5 }, quantity: 2 },
        { product: { id: 2, price: 3 }, quantity: 1 },
      ],
      subtotal: 13,
      totalPrice: 13,
      discount: 0,
      count: 3,
    };
    const state = cartReducer(initial, CartAction.removeItem({ productId: 1 }));
    expect(state.items!.length).toBe(1);
    expect(state.subtotal).toBeCloseTo(3);
    expect(state.totalPrice).toBeCloseTo(3);
    expect(state.count).toBe(1);
  });

  it('applies coupon and validate success updates totals', () => {
    const initial: any = {
      items: [{ product: { id: 1, price: 5 }, quantity: 1 }],
      subtotal: 5,
      discount: 0,
      totalPrice: 5,
    };
    const summary = {
      subtotal: 5,
      discounts: 1,
      total: 4,
      coupon: { code: 'SAVE20', percent: 20 },
    };
    const state = cartReducer(initial, CartAction.validateCartSuccess({ summary }));
    expect(state.discount).toBe(1);
    expect(state.totalPrice).toBe(4);
    expect(state.coupon!.code).toBe('SAVE20');
  });
});
