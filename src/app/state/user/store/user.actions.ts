import { createAction, props } from '@ngrx/store';
import { UserModel, OrderDetail, OrderSummary } from '../models/user.model';

export abstract class UserAction {
  static loadUser = createAction('[User] Load User');
  static loadUserSuccess = createAction('[User] Load User Success', props<{ user: UserModel }>());
  static loadUserFailure = createAction('[User] Load User Failure', props<{ error: any }>());

  static updateUser = createAction('[User] Update User', props<{ patch: Partial<UserModel> }>());
  static updateUserSuccess = createAction(
    '[User] Update User Success',
    props<{ user: UserModel }>(),
  );
  static updateUserFailure = createAction('[User] Update User Failure', props<{ error: any }>());

  static loadOrders = createAction('[User] Load Orders');
  static loadOrdersSuccess = createAction(
    '[User] Load Orders Success',
    props<{ orders: OrderSummary[] }>(),
  );
  static loadOrdersFailure = createAction('[User] Load Orders Failure', props<{ error: any }>());

  static loadOrder = createAction('[User] Load Order', props<{ id: string }>());
  static loadOrderSuccess = createAction(
    '[User] Load Order Success',
    props<{ order: OrderDetail }>(),
  );
  static loadOrderFailure = createAction('[User] Load Order Failure', props<{ error: any }>());
}
