/* eslint-disable @typescript-eslint/no-explicit-any */
import { http, HttpResponse } from 'msw';
import { products } from './data';
import { paginate, avgRating } from './utils';

const API = '/api';
// in-memory mock user and orders (shared by handlers below)
const mockUser = {
  id: 'user-1',
  username: 'jdoe',
  email: 'jdoe@example.com',
  fullName: 'John Doe',
  defaultAddress: { line1: '123 Main St', city: 'Paris', postal: '75001', country: 'France' },
  preferences: { newsletter: true, defaultMinRating: 3 },
} as any;

// simple wishlist mock: store product ids
const wishlist = products.slice(1, 3).map((p) => p.id);

// mock reviews per product id
const reviewsMap: Record<number, Array<any>> = {};
// seed reviews for first few products
products.slice(0, 6).forEach((p, idx) => {
  reviewsMap[p.id] = [
    {
      user: { username: 'jdoe' },
      rating: Math.max(1, Math.min(5, Math.round(avgRating(p.ratings) || 4))),
      comment: `Great ${p.name} — really enjoyed it.`,
      createdAt: new Date(Date.now() - (idx + 2) * 86400000).toISOString(),
    },
  ];
});

// create two mock orders
const orders = [
  {
    id: 'ORD-1001',
    created_at: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    status: 'processing',
    subtotal: 29.7,
    tax: 5.94,
    shipping: 4.9,
    discounts: 0,
    total: 40.54,
    items: [
      {
        product_id: 1,
        name: products[0].name,
        unit_price: products[0].price,
        quantity: 2,
        line_total: +(products[0].price * 2).toFixed(2),
      },
      {
        product_id: 3,
        name: products[2].name,
        unit_price: products[2].price,
        quantity: 1,
        line_total: +(products[2].price * 1).toFixed(2),
      },
    ],
    address: { line1: '123 Main St', city: 'Paris', postal: '75001', country: 'France' },
  },
  {
    id: 'ORD-1002',
    created_at: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString(),
    status: 'delivered',
    subtotal: 12.0,
    tax: 2.4,
    shipping: 0,
    discounts: 0,
    total: 14.4,
    items: [
      {
        product_id: 5,
        name: products[4].name,
        unit_price: products[4].price,
        quantity: 2,
        line_total: +(products[4].price * 2).toFixed(2),
      },
    ],
    address: { line1: '123 Main St', city: 'Paris', postal: '75001', country: 'France' },
  },
];

export const handlers = [
  // Auth: POST /api/auth/token/ -> { access, refresh }
  http.post(`${API}/auth/token/`, async () => {
    // Ici on accepte tout payload pour valider l'intégration front.
    return HttpResponse.json(
      {
        access: 'mock-access-token',
        refresh: 'mock-refresh-token',
      },
      { status: 200 },
    );
  }),

  // GET /api/me/
  http.get(`${API}/me/`, async () => {
    return HttpResponse.json(
      {
        ...mockUser,
        orders: orders.map((o) => ({
          id: o.id,
          total: o.total,
          created_at: o.created_at,
          status: o.status,
        })),
      },
      { status: 200 },
    );
  }),

  // PATCH /api/me/
  http.patch(`${API}/me/`, async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as any;
    // merge simple fields
    if (body.fullName !== undefined) mockUser.fullName = body.fullName;
    if (body.preferences !== undefined)
      mockUser.preferences = { ...mockUser.preferences, ...body.preferences };
    return HttpResponse.json(
      {
        ...mockUser,
        orders: orders.map((o) => ({
          id: o.id,
          total: o.total,
          created_at: o.created_at,
          status: o.status,
        })),
      },
      { status: 200 },
    );
  }),

  // GET /api/me/orders/
  http.get(`${API}/me/orders/`, async () => {
    const list = orders.map((o) => ({
      id: o.id,
      total: o.total,
      created_at: o.created_at,
      status: o.status,
    }));
    return HttpResponse.json(list, { status: 200 });
  }),

  // GET /api/me/wishlist/ -> return array of product ids
  http.get(`${API}/me/wishlist/`, async () => {
    return HttpResponse.json(wishlist, { status: 200 });
  }),

  // POST /api/me/wishlist/ -> body: { productId, action: 'add'|'remove' }
  http.post(`${API}/me/wishlist/`, async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as any;
    const id = Number(body?.productId);
    const action = body?.action || 'toggle';
    if (!id) return HttpResponse.json({ detail: 'Invalid productId' }, { status: 400 });
    if (action === 'add') {
      if (!wishlist.includes(id)) wishlist.push(id);
    } else if (action === 'remove') {
      const idx = wishlist.indexOf(id);
      if (idx !== -1) wishlist.splice(idx, 1);
    } else {
      // toggle
      const idx = wishlist.indexOf(id);
      if (idx === -1) wishlist.push(id);
      else wishlist.splice(idx, 1);
    }
    return HttpResponse.json({ wishlist }, { status: 200 });
  }),

  // GET /api/orders/:id/
  http.get(`${API}/orders/:id/`, async ({ params }) => {
    const id = String(params['id']);
    const found = orders.find((o) => o.id === id);
    if (!found) return HttpResponse.json({ detail: 'Not found.' }, { status: 404 });
    return HttpResponse.json(found, { status: 200 });
  }),

  // Auth refresh: POST /api/auth/token/refresh/ -> { access }
  http.post(`${API}/auth/token/refresh/`, async () => {
    return HttpResponse.json({ access: 'mock-access-token-refreshed' }, { status: 200 });
  }),

  // Products list: GET /api/products/?page=&page_size=&min_rating=&ordering=
  http.get(`${API}/products/`, async ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') || '1');
    const page_size = Number(url.searchParams.get('page_size') || '10');
    const min_rating = Number(url.searchParams.get('min_rating') || '0');
    const ordering = url.searchParams.get('ordering') || '-created_at';

    const rows = products
      .map((p) => ({
        ...p,
        _avg: avgRating(p.ratings),
        stock: p.stock ?? (p.id % 7) + 1,
        lowStockThreshold: p.lowStockThreshold ?? 3,
      }))
      .filter((p) => p._avg >= min_rating);

    const sign = ordering.startsWith('-') ? -1 : 1;
    const key = ordering.replace(/^-/, '');
    rows.sort((a: any, b: any) => (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0) * sign);

    const { count, results } = paginate(rows, page, page_size);
    return HttpResponse.json({ count, next: null, previous: null, results }, { status: 200 });
  }),

  // Product rating: GET /api/products/:id/rating/
  http.get(`${API}/products/:id/rating/`, async ({ params }) => {
    const id = Number(params['id']);
    const p = products.find((x) => x.id === id);
    if (!p) return HttpResponse.json({ detail: 'Not found.' }, { status: 404 });
    return HttpResponse.json(
      { product_id: id, avg_rating: avgRating(p.ratings), count: p.ratings.length },
      { status: 200 },
    );
  }),

  // GET /api/products/:id/reviews/ -> list reviews
  http.get(`${API}/products/:id/reviews/`, async ({ params }) => {
    const id = Number(params['id']);
    const list = reviewsMap[id] || [];
    return HttpResponse.json(list, { status: 200 });
  }),

  // POST /api/products/:id/reviews/ -> create review for current user
  http.post(`${API}/products/:id/reviews/`, async ({ params, request }) => {
    const id = Number(params['id']);
    const body = (await request.json().catch(() => ({}))) as any;
    const rating = Number(body?.rating);
    const comment = String(body?.comment || '').slice(0, 1000);
    if (!rating || rating < 1 || rating > 5) {
      return HttpResponse.json({ detail: 'Invalid rating' }, { status: 400 });
    }
    const entry = {
      user: { username: mockUser.username },
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };
    reviewsMap[id] = reviewsMap[id] || [];
    // prepend newest
    reviewsMap[id].unshift(entry);
    return HttpResponse.json(entry, { status: 201 });
  }),

  // Product detail: GET /api/products/:id/ -> full product details
  http.get(`${API}/products/:id/`, async ({ params }) => {
    const id = Number(params['id']);
    const p = products.find((x) => x.id === id);
    if (!p) return HttpResponse.json({ detail: 'Not found.' }, { status: 404 });

    const detail = {
      ...p,
      avg_rating: avgRating(p.ratings),
      rating_count: p.ratings.length,
      description: `Description for ${p.name}`,
      images: [`/assets/${p.id}.jpg`],
      stock: p.stock ?? (p.id % 7) + 1,
      lowStockThreshold: p.lowStockThreshold ?? 3,
      available: (p.stock ?? (p.id % 7) + 1) > 0,
    };

    return HttpResponse.json(detail, { status: 200 });
  }),

  // Cart validation: POST /api/cart/validate/ -> price summary
  http.post(`${API}/cart/validate/`, async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as any;
    const items: Array<{ product_id: number; quantity: number }> = body?.items || [];
    const couponCode: string | undefined = body?.coupon;

    const taxRate = 0.2; // 20% VAT
    const shippingThreshold = 50; // free shipping over 50
    const flatShipping = 4.9;

    const validatedItems = items.map((it) => {
      const p = products.find((x) => x.id === Number(it.product_id));
      const unit_price = p ? p.price : 0;
      const quantity = Number(it.quantity) || 0;
      const stock = p ? (p.id % 7) + 1 : 0;
      const available = Boolean(p) && quantity <= stock && stock > 0;
      const line_total = available ? +(unit_price * quantity).toFixed(2) : 0;
      return {
        product_id: Number(it.product_id),
        name: p ? p.name : 'Unknown product',
        unit_price,
        quantity,
        line_total,
        available,
        stock,
      };
    });

    const subtotal = +validatedItems.reduce((s, i) => s + i.line_total, 0).toFixed(2);
    // respect shipping method requested by client (standard/express/priority)
    const method = body?.shippingMethod;
    let shipping = subtotal >= shippingThreshold || subtotal === 0 ? 0 : flatShipping;
    if (method === 'express') shipping = 8.9;
    if (method === 'priority') shipping = 12.9;
    const tax = +(+subtotal * taxRate).toFixed(2);
    let discounts = 0;
    let appliedCoupon: any = null;

    // simple coupon rules
    if (couponCode) {
      const code = String(couponCode).trim().toUpperCase();
      if (code === 'WELCOME10' || code === 'SAVE10') {
        discounts = +(subtotal * 0.1).toFixed(2);
        appliedCoupon = { code, percent: 10 };
      } else if (code === 'VIP20') {
        // VIP only applies above threshold
        const threshold = 50;
        if (subtotal >= threshold) {
          discounts = +(subtotal * 0.2).toFixed(2);
          appliedCoupon = { code, percent: 20 };
        } else {
          appliedCoupon = { code, percent: 0, note: `Requires minimum ${threshold}€` };
        }
      } else if (code === 'FREESHIP') {
        discounts = 0;
        shipping = 0;
        appliedCoupon = { code, percent: 0 };
      } else if (code === 'HALF') {
        discounts = +(subtotal * 0.5).toFixed(2);
        appliedCoupon = { code, percent: 50 };
      } else {
        // unknown coupon -> no discount (could mark invalid)
        appliedCoupon = { code, percent: 0 };
      }
    }

    const total = +(+subtotal + +tax + +shipping - +discounts).toFixed(2);

    return HttpResponse.json(
      {
        items: validatedItems,
        subtotal,
        discounts,
        shipping,
        tax,
        total,
        coupon: appliedCoupon,
        // available shipping options (informational)
        shipping_options: [
          {
            id: 'standard',
            name: 'Standard',
            price: subtotal >= shippingThreshold || subtotal === 0 ? 0 : flatShipping,
          },
          { id: 'express', name: 'Express (2-3 days)', price: 8.9 },
          { id: 'priority', name: 'Priority (next day)', price: 12.9 },
        ],
      },
      { status: 200 },
    );
  }),

  // Promo application endpoint: POST /api/cart/apply-promo/ -> returns detailed totals and applied promos
  http.post(`${API}/cart/apply-promo/`, async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as any;
    const items: Array<{ product_id: number; quantity: number }> = body?.items || [];
    const code: string | undefined = body?.code;

    // reuse validation logic lightly
    const validatedItems = items.map((it) => {
      const p = products.find((x) => x.id === Number(it.product_id));
      const unit_price = p ? p.price : 0;
      const quantity = Number(it.quantity) || 0;
      const stock = p ? (p.stock ?? (p.id % 7) + 1) : 0;
      const available = Boolean(p) && quantity <= stock && stock > 0;
      const line_total = available ? +(unit_price * quantity).toFixed(2) : 0;
      return {
        product_id: Number(it.product_id),
        unit_price,
        quantity,
        line_total,
        available,
        stock,
      };
    });

    const itemsTotal = +validatedItems.reduce((s, i) => s + i.line_total, 0).toFixed
      ? +validatedItems.reduce((s, i) => s + i.line_total, 0).toFixed(2)
      : +validatedItems.reduce((s, i) => s + i.line_total, 0);

    const taxRate = 0.2;
    const shippingThreshold = 50;
    const flatShipping = 4.9;

    let shipping = itemsTotal >= shippingThreshold || itemsTotal === 0 ? 0 : flatShipping;
    let discount = 0;
    const appliedPromos: string[] = [];

    if (code) {
      const c = String(code).trim().toUpperCase();
      if (c === 'WELCOME10') {
        discount = +(itemsTotal * 0.1).toFixed(2);
        appliedPromos.push(c);
      } else if (c === 'VIP20') {
        const threshold = 50;
        if (itemsTotal >= threshold) {
          discount = +(itemsTotal * 0.2).toFixed(2);
          appliedPromos.push(c);
        }
      } else if (c === 'FREESHIP') {
        shipping = 0;
        appliedPromos.push(c);
      }
    }

    const taxes = +((itemsTotal - discount) * taxRate).toFixed(2);
    const grandTotal = +(+itemsTotal - +discount + +shipping + +taxes).toFixed(2);

    return HttpResponse.json(
      { itemsTotal, discount, shipping, taxes, grandTotal, appliedPromos },
      { status: 200 },
    );
  }),

  // Stock validation endpoint: POST /api/cart/validate-stock/ -> checks availability
  http.post(`${API}/cart/validate-stock/`, async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as any;
    const items: Array<{ product_id: number; quantity: number }> = body?.items || [];
    const issues: any[] = [];
    items.forEach((it) => {
      const p = products.find((x) => x.id === Number(it.product_id));
      const stock = p ? (p.stock ?? (p.id % 7) + 1) : 0;
      const qty = Number(it.quantity) || 0;
      if (qty > stock) {
        issues.push({
          product_id: it.product_id,
          available: stock,
          requested: qty,
          message: `Insufficient stock for product ${it.product_id}`,
        });
      }
    });
    if (issues.length > 0)
      return HttpResponse.json({ detail: 'Insufficient stock', issues }, { status: 400 });
    return HttpResponse.json({ ok: true }, { status: 200 });
  }),

  // Order creation: POST /api/order/ -> order confirmation
  http.post(`${API}/order/`, async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as any;
    const items: Array<{ product_id: number; quantity: number }> = body?.items || [];
    const couponCode: string | undefined = body?.coupon;

    // Reuse validation logic (lightweight)
    const validated = items.map((it) => {
      const p = products.find((x) => x.id === Number(it.product_id));
      const unit_price = p ? p.price : 0;
      const quantity = Number(it.quantity) || 0;
      const stock = p ? (p.stock ?? (p.id % 7) + 1) : 0;
      const available = Boolean(p) && quantity <= stock && stock > 0;
      return {
        unit_price,
        quantity,
        line_total: available ? +(unit_price * quantity).toFixed(2) : 0,
        available,
        stock,
      };
    });

    const subtotal = +validated.reduce((s, i) => s + i.line_total, 0).toFixed(2);
    let shipping = subtotal >= 50 || subtotal === 0 ? 0 : 4.9;
    const tax = +(+subtotal * 0.2).toFixed(2);
    let discounts = 0;
    let appliedCoupon: any = null;
    // shipping method override from client
    const method = body?.shippingMethod;
    if (method === 'express') shipping = 8.9;
    if (method === 'priority') shipping = 12.9;
    if (couponCode) {
      const code = String(couponCode).trim().toUpperCase();
      if (code === 'SAVE10') {
        discounts = +(subtotal * 0.1).toFixed(2);
        appliedCoupon = { code, percent: 10 };
      } else if (code === 'HALF') {
        discounts = +(subtotal * 0.5).toFixed(2);
        appliedCoupon = { code, percent: 50 };
      } else if (code === 'FREESHIP') {
        discounts = 0;
        shipping = 0;
        appliedCoupon = { code, percent: 0 };
      } else {
        appliedCoupon = { code, percent: 0 };
      }
    }

    const total = +(+subtotal + +tax + +shipping - +discounts).toFixed(2);

    const order = {
      id: `ORD-${Date.now()}`,
      status: 'confirmed',
      subtotal,
      tax,
      shipping,
      discounts,
      total,
      coupon: appliedCoupon,
      created_at: new Date().toISOString(),
      estimated_delivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    };

    // build items with names and unit prices for order record
    const itemsDetailed = (items || []).map((it) => {
      const p = products.find((x) => x.id === Number(it.product_id));
      const unit_price = p ? p.price : 0;
      const qty = Number(it.quantity) || 0;
      return {
        product_id: Number(it.product_id),
        name: p ? p.name : `#${it.product_id}`,
        unit_price,
        quantity: qty,
        line_total: +(unit_price * qty).toFixed(2),
      };
    });

    const orderWithItems = {
      ...order,
      items: itemsDetailed,
      address: body.address || mockUser.defaultAddress,
    };

    // persist this mock order so GET /me/orders and admin stats reflect it
    try {
      orders.push(orderWithItems);
      try {
        // log in the browser console (MSW runs in the browser worker)
        // eslint-disable-next-line no-console
        console.log('[MSW] Order persisted:', orderWithItems.id);
      } catch (e) {}
    } catch (e) {
      // ignore push errors
    }

    // Decrement stock for purchased items so subsequent requests reflect new inventory
    try {
      items.forEach((it) => {
        const p = products.find((x) => x.id === Number(it.product_id));
        if (!p) return;
        const current = p.stock ?? (p.id % 7) + 1;
        const qty = Number(it.quantity) || 0;
        p.stock = Math.max(0, current - qty);
      });
    } catch (e) {
      // ignore mutation errors in mock
    }

    return HttpResponse.json(orderWithItems, { status: 201 });
  }),

  // Admin stats: GET /api/admin/stats/ -> global metrics for dashboard
  http.get(`${API}/admin/stats/`, async () => {
    // compute totals from mock data
    const totalUsers = 137; // example static users
    const totalOrders = orders.length;
    const totalRevenue = +orders.reduce((s, o) => s + (o.total || 0), 0).toFixed(2);

    // derive top products by sold count and revenue from orders
    const map: Record<number, { sold: number; revenue: number; name: string }> = {};
    orders.forEach((o) => {
      (o.items || []).forEach((it: any) => {
        const id = Number(it.product_id);
        map[id] = map[id] || { sold: 0, revenue: 0, name: it.name || `#${id}` };
        map[id].sold += Number(it.quantity) || 0;
        map[id].revenue += Number(it.line_total) || 0;
      });
    });

    const topProducts = Object.keys(map)
      .map((k) => ({
        productId: k,
        name: map[Number(k)].name,
        sold: map[Number(k)].sold,
        revenue: +map[Number(k)].revenue.toFixed(2),
      }))
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 10);

    const recentOrders = orders
      .slice()
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 10)
      .map((o) => ({
        id: o.id,
        user: mockUser.username,
        total: o.total,
        createdAt: o.created_at,
        status: o.status,
      }));

    try {
      // eslint-disable-next-line no-console
      console.log('[MSW] Admin stats computed: totalOrders=', totalOrders);
    } catch (e) {}
    return HttpResponse.json(
      { totalUsers, totalOrders, totalRevenue, topProducts, recentOrders },
      { status: 200 },
    );
  }),
];
