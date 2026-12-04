import { createContactHandler } from '../server/contact.mjs';

const handler = createContactHandler();
export const GET = handler;
export const POST = handler;
