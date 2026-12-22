/** basePath cho GitHub Pages (đặt khi build bằng NEXT_PUBLIC_BASE_PATH). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function assetUrl(path: string) {
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}
