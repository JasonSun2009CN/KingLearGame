declare global {
  interface Window {
    learAsset?: (path: string) => string
  }
}
export const resource = (path: string) => window.learAsset?.(path) ?? path
