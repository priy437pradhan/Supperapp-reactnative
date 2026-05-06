import { encode as base64Encode } from 'base-64';

/**
 * Encode any object into a Base64-encoded JSON string.
 * Mirrors the web `btoa(JSON.stringify(payload))` behavior used in the Next.js app.
 */
export const encodePayload = (payload: object): string => {
  return base64Encode(JSON.stringify(payload));
};