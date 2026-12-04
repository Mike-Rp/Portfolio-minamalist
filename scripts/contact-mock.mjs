// Test/development transport only. Never imported by the production endpoint.
export function mockDelivery() {
  const receipts = new Map(); const deliveries = [];
  let failConfirmation = false;
  return {
    deliveries,
    failConfirmation(value) { failConfirmation = value; },
    async fetch(_url, options) {
      const key = options.headers['Idempotency-Key'];
      const previous = receipts.get(key);
      if (previous) return previous.body === options.body
        ? Response.json({ id: previous.id })
        : Response.json({ name: 'invalid_idempotent_request' }, { status: 409 });
      if (failConfirmation && key.includes('/confirmation/')) return Response.json({ name: 'application_error' }, { status: 503 });
      const id = `mock-${deliveries.length + 1}`;
      receipts.set(key, { id, body: options.body });
      deliveries.push({ key, payload: JSON.parse(options.body) });
      return Response.json({ id });
    },
  };
}
