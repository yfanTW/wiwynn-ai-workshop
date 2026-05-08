import { http, HttpResponse } from 'msw';
import { db } from '../db';
import { authenticate } from '../auth';

export const activityLogHandlers = [
  http.get('/api/activity-logs', ({ request }) => {
    const auth = authenticate(request.headers, 'admin');
    if (!auth.ok) {
      return HttpResponse.json({ message: auth.message }, { status: auth.status });
    }
    const sorted = [...db.activityLogs].sort((a, b) =>
      b.timestamp.localeCompare(a.timestamp)
    );
    return HttpResponse.json(sorted);
  }),
];
