/** True si la URL apunta a credly.com o a un subdominio suyo; una URL inválida no es de Credly. */
export function isCredlyUrl(url: string): boolean {
  try {
    const { hostname } = new URL(url);
    return hostname === 'credly.com' || hostname.endsWith('.credly.com');
  } catch {
    return false;
  }
}
