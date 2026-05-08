import { http, HttpResponse } from 'msw';
import { db } from '../db';
import { createToken } from '../token';
import { authenticate, jitter } from '../auth';
import { recordLog } from '../log';

interface LoginBody {
  username?: string;
  password?: string;
}

export const authHandlers = [
  http.post('/api/auth/login', async ({ request }) => {
    await jitter();
    const body = (await request.json()) as LoginBody;
    const username = body?.username ?? '';
    const password = body?.password ?? '';

    const user = db.users.find((u) => u.username === username);
    const expected = db.passwords[username];
    if (!user || expected !== password) {
      return HttpResponse.json(
        { message: 'Invalid username or password' },
        { status: 401 }
      );
    }
    const token = createToken(user.id, user.role);
    recordLog('login', { userId: user.id, username: user.username, role: user.role });
    return HttpResponse.json({ token, user });
  }),

  http.post('/api/auth/logout', async ({ request }) => {
    await jitter(100, 200);
    const auth = authenticate(request.headers);
    if (!auth.ok) {
      return HttpResponse.json({ message: auth.message }, { status: auth.status });
    }
    recordLog('logout', {
      userId: auth.ctx.user.id,
      username: auth.ctx.user.username,
      role: auth.ctx.user.role,
    });
    return HttpResponse.json({ message: 'ok' });
  }),

  http.get('/api/auth/me', ({ request }) => {
    const auth = authenticate(request.headers);
    if (!auth.ok) {
      return HttpResponse.json({ message: auth.message }, { status: auth.status });
    }
    return HttpResponse.json({ user: auth.ctx.user });
  }),
];
