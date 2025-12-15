import { Injectable } from '@angular/core';
import { createEffect, ofType, Actions } from '@ngrx/effects';
import * as AdminAction from './admin.actions';
import { catchError, map, mergeMap, of } from 'rxjs';
import { AdminService } from '../service/admin.service';

@Injectable()
export class AdminEffects {
  loadStats$: any;

  constructor(
    private actions$: Actions,
    private adminService: AdminService,
  ) {
    try {
      console.log('[AdminEffects] initialized');
    } catch (e) {}
    this.loadStats$ = createEffect(() =>
      this.actions$.pipe(
        ofType(AdminAction.loadAdminStats),
        mergeMap(() =>
          this.adminService.getStats().pipe(
            map((stats) => {
              try {
                console.log('[AdminEffects] stats received, totalOrders=', stats.totalOrders);
              } catch (e) {}
              return AdminAction.loadAdminStatsSuccess({ stats });
            }),
            catchError((error) => of(AdminAction.loadAdminStatsFailure({ error }))),
          ),
        ),
      ),
    );
  }
}
