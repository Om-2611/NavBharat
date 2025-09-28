import {
  GenerateTextRequest,
  GenerateTextResponse,
  GenerateCodeRequest,
  GenerateCodeResponse,
  SummarizeContentRequest,
  SummarizeContentResponse,
  UserUsageResponse,
  UpdateProfileRequest,
  UpdateProfileResponse,
} from './api';

// Vercel API Service
export class VercelApiService {
  private static baseUrl = import.meta.env.VITE_VERCEL_API_URL || 
    (import.meta.env.DEV 
      ? 'http://localhost:3000/api' // Vercel dev server
      : 'https://kroolo-main-jik6o2jej-22e51a6646-hitamorgs-projects.vercel.app/api'); // Production URL

  private static async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {},
    authToken?: string
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const headers = {
      'Content-Type': 'application/json',
      ...(authToken && { 'Authorization': `Bearer ${authToken}` }),
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        mode: 'cors',           // Explicit CORS mode
        cache: 'no-cache',      // Prevent caching of API responses
        credentials: 'same-origin',  // Include cookies for same-origin requests
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('API Error:', {
          status: response.status,
          statusText: response.statusText,
          url,
          errorData
        });
        throw new Error(errorData.error || `HTTP error! status: ${response.status} - ${response.statusText}`);
      }

      return response.json();
    } catch (error) {
      console.error('Network Error:', {
        url,
        error,
        headers: options.headers,
        method: options.method
      });
      throw new Error(`Network error while calling ${endpoint}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  static async generateText(
    request: GenerateTextRequest,
    authToken: string
  ): Promise<GenerateTextResponse> {
    return this.makeRequest<GenerateTextResponse>(
      '/generateText',
      {
        method: 'POST',
        body: JSON.stringify(request),
      },
      authToken
    );
  }

  static async generateCode(
    request: GenerateCodeRequest,
    authToken: string
  ): Promise<GenerateCodeResponse> {
    return this.makeRequest<GenerateCodeResponse>(
      '/generateCode',
      {
        method: 'POST',
        body: JSON.stringify(request),
      },
      authToken
    );
  }

  static async summarizeContent(
    request: SummarizeContentRequest,
    authToken: string
  ): Promise<SummarizeContentResponse> {
    return this.makeRequest<SummarizeContentResponse>(
      '/summarizeContent',
      {
        method: 'POST',
        body: JSON.stringify(request),
      },
      authToken
    );
  }

  static async getUserUsage(authToken: string): Promise<UserUsageResponse> {
    return this.makeRequest<UserUsageResponse>(
      '/user',
      {
        method: 'GET',
      },
      authToken
    );
  }

  static async updateUserProfile(
    request: UpdateProfileRequest,
    authToken: string
  ): Promise<UpdateProfileResponse> {
    return this.makeRequest<UpdateProfileResponse>(
      '/user',
      {
        method: 'PUT',
        body: JSON.stringify(request),
      },
      authToken
    );
  }
}