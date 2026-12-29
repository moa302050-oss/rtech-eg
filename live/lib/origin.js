// Who is allowed to POST to /api/*.
//
// The site sets no cookies today (the visitor is anonymous, staff sign in with
// a token kept by supabase-js), so a cross-site request cannot borrow a
// session. This check exists for the moment that changes: once the session
// moves into a cookie, a POST from another origin would carry it, and nothing
// in the handler would notice. Refusing the request at the door costs nothing
// now and closes the hole before it opens.
//
// A browser always sends Origin on a cross-origin POST and Sec-Fetch-Site on
// every request; a script or a server (curl, a cron) sends neither. A request
// with neither cannot be a browser CSRF, so it is allowed and left to the
// route's own validation and the database's rate limits.

const FALLBACK = ['https://rtech.eg', 'https://www.rtech.eg'];

function allowedOrigins() {
  const fromEnv = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return new Set([...FALLBACK, ...fromEnv]);
}

// Returns a Response to send back, or null when the request may continue.
export function rejectForeignOrigin(req) {
  const origin = req.headers.get('origin');
  const site = req.headers.get('sec-fetch-site');

  if (origin && origin !== 'null' && !allowedOrigins().has(origin)) {
    return Response.json({ ok: false, error: 'طلب من أصل غير مسموح.' }, { status: 403 });
  }
  if (site && site !== 'same-origin' && site !== 'none') {
    return Response.json({ ok: false, error: 'طلب من أصل غير مسموح.' }, { status: 403 });
  }
  return null;
}

// A cross-site <form> can only send text/plain, application/x-www-form-urlencoded
// or multipart; JSON has to be requested by script, which the browser blocks
// cross-origin at the CORS preflight. Requiring JSON closes the form route.
export function rejectNonJson(req) {
  const type = (req.headers.get('content-type') || '').toLowerCase();
  if (!type.startsWith('application/json')) {
    return Response.json({ ok: false, error: 'الطلب لازم يكون JSON.' }, { status: 415 });
  }
  return null;
}
