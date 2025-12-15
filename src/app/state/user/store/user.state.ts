import { UserModel } from '../models/user.model';

export interface UserState extends Partial<UserModel> {
  loading?: boolean;
  error?: any;
  ordersList?: any[];
  selectedOrder?: any | null;
}

export const initialUserState: UserState = {
  loading: false,
  error: null,
  ordersList: [],
  selectedOrder: null,
};
