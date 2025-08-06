// Configuration for the client application
export const config = {
  // API base URL - defaults to relative URLs for development
  // Set VITE_API_URL environment variable for production
  apiBaseUrl: import.meta.env.VITE_API_URL || '',
} as const;

// Helper function to construct full API URLs
export function getApiUrl(path: string): string {
  // Remove leading slash if present to avoid double slashes
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  
  if (config.apiBaseUrl) {
    // Remove trailing slash from base URL if present
    const baseUrl = config.apiBaseUrl.endsWith('/') 
      ? config.apiBaseUrl.slice(0, -1) 
      : config.apiBaseUrl;
    return `${baseUrl}/${cleanPath}`;
  }
  
  // Default to relative URL for development
  return `/${cleanPath}`;
}
