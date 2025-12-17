import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { authReducer } from './state/auth/store/auth.reducers';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { environment } from '../environments/environment';
import { AuthEffects } from './state/auth/store/auth.effects';
import { WishlistEffects } from './state/wishlist/store/wishlist.effects';
import { authInterceptor } from './state/auth/interceptors/auth.interceptor';
import { ProductsEffects } from './state/products/store/products.effects';
import { productsReducer } from './state/products/store/products.reducers';
import { cartReducer } from './state/cart/store/cart.reducers';
import { wishlistReducer } from './state/wishlist/store/wishlist.reducers';
import { CartEffects } from './state/cart/store/cart.effects';
import { userReducer } from './state/user/store/user.reducers';
import { UserEffects } from './state/user/store/user.effects';
import { reviewsReducer } from './state/reviews/store/reviews.reducers';
import { ReviewsEffects } from './state/reviews/store/reviews.effects';
import { NotificationsEffects } from './state/notifications/notifications.effects';
import { adminReducer } from './state/admin/store/admin.reducer';
import { AdminEffects } from './state/admin/store/admin.effects';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideStore({
      auth: authReducer,
      products: productsReducer,
      cart: cartReducer,
      wishlist: wishlistReducer,
      reviews: reviewsReducer,
      admin: adminReducer,
      user: userReducer,
    }),
    provideEffects([
      AuthEffects,
      ProductsEffects,
      CartEffects,
      UserEffects,
      WishlistEffects,
      ReviewsEffects,
      AdminEffects,
      NotificationsEffects,
    ]),
    provideStoreDevtools({ maxAge: 25, logOnly: environment.production }),
  ],
};
