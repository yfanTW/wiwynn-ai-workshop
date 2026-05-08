import { http, HttpResponse } from 'msw';
import { resetDb } from '../db';

export const resetHandlers = [
  http.post('/api/_reset', () => {
    resetDb();
    return HttpResponse.json({ message: 'Reset complete' });
  }),
];
