import { selectCartTotalItems } from './cart/store/cart.selectors';
import { selectWishlistProducts } from './wishlist/store/wishlist.selectors';
import { selectOrdersByStatus } from './user/store/user.selectors';

describe('composed selectors', () => {
  it('selectCartTotalItems sums quantities', () => {
    const state: any = {
      cart: {
        items: [
          { product: { id: 1 }, quantity: 2 },
          { product: { id: 2 }, quantity: 3 },
        ],
      },
    };
    expect(selectCartTotalItems(state)).toBe(5);
  });

  it('selectWishlistProducts returns wishlist items list', () => {
    const wishlistItems = [{ id: 1 }, { id: 2 }];
    const state: any = { wishlist: { items: wishlistItems } };
    expect(selectWishlistProducts(state)).toEqual(wishlistItems);
  });

  it('selectOrdersByStatus filters by status', () => {
    const selector = selectOrdersByStatus('shipped');
    const state: any = {
      user: {
        ordersList: [
          { id: 1, status: 'pending' },
          { id: 2, status: 'shipped' },
          { id: 3, status: 'shipped' },
        ],
      },
    };
    const result = selector(state);
    expect(result.length).toBe(2);
    expect(result.map((o: any) => o.id)).toEqual([2, 3]);
  });
});
