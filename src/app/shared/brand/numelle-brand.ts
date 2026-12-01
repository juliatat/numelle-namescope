export const NUMELLE_BRAND = 'num.elle';
export const NUMELLE_PRODUCT = '[Namescope]';

export const NUMELLE_COLORS = {
  bg: '#F6F3EE',
  ink: '#2C2A28',
  soft: '#4A4744',
  muted: '#7A746C',
  line: '#D8D1C6',
  gold: '#B89B6C',
} as const;

export function assetUrl(path: string): string {
  return new URL(path.replace(/^\//, ''), document.baseURI).href;
}

export async function fetchAsBase64(path: string): Promise<string> {
  const response = await fetch(assetUrl(path));
  if (!response.ok) {
    throw new Error(`Не удалось загрузить ресурс: ${path}`);
  }
  const buffer = await response.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export async function fetchAsDataUrl(path: string, mime: string): Promise<string> {
  const base64 = await fetchAsBase64(path);
  return `data:${mime};base64,${base64}`;
}
