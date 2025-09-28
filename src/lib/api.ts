import { httpsCallable } from 'firebase/functions';
import { functions } from './firebase';
import { MockApiService } from './mockApi';
import { VercelApiService } from './vercelApi';

// Types for API requests and responses
export interface GenerateTextRequest {
  prompt: string;
  context?: string;
}

export interface GenerateTextResponse {
  text: string;
  charactersGenerated: number;
  remainingQuota: number;
}

export interface GenerateCodeRequest {
  prompt: string;
  language?: string;
  requirements?: string;
}

export interface GenerateCodeResponse {
  code: string;
  language: string;
  remainingQuota: number;
}

export interface SummarizeContentRequest {
  content: string;
  summaryType?: 'brief' | 'detailed' | 'bullet-points';
}

export interface SummarizeContentResponse {
  summary: string;
  summaryType: string;
  originalLength: number;
  summaryLength: number;
}

export interface UserUsageResponse {
  usage: {
    textGenerated: number;
    codeGenerated: number;
    documentsCreated: number;
    minutesTranscribed: number;
    totalApiCalls: number;
  };
  limits: {
    textGeneration: number;
    codeGeneration: number;
    documentCreation: number;
    transcription: number;
  };
  profile: {
    displayName: string;
    email: string;
    createdAt: string;
  };
}

export interface UpdateProfileRequest {
  displayName: string;
}

export interface UpdateProfileResponse {
  success: boolean;
  displayName: string;
}

// Initialize callable functions
const generateTextFunction = httpsCallable<GenerateTextRequest, GenerateTextResponse>(functions, 'generateText');
const generateCodeFunction = httpsCallable<GenerateCodeRequest, GenerateCodeResponse>(functions, 'generateCode');
const summarizeContentFunction = httpsCallable<SummarizeContentRequest, SummarizeContentResponse>(functions, 'summarizeContent');
const getUserUsageFunction = httpsCallable<{}, UserUsageResponse>(functions, 'getUserUsage');
const updateUserProfileFunction = httpsCallable<UpdateProfileRequest, UpdateProfileResponse>(functions, 'updateUserProfile');

// API wrapper class
export class ApiService {
  private static getAuthHeaders(token: string) {
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }

  // Check which API to use
  private static get useVercelApi(): boolean {
    return import.meta.env.VITE_USE_VERCEL_API === 'true';
  }

  // Check if we should use mock API (for development without any backend)
  private static get useMockApi(): boolean {
    return import.meta.env.DEV && import.meta.env.VITE_USE_MOCK_API === 'true';
  }

  static async generateText(
    request: GenerateTextRequest,
    authToken?: string
  ): Promise<GenerateTextResponse> {
    console.log('API Service Debug:', {
      useMockApi: this.useMockApi,
      useVercelApi: this.useVercelApi,
      hasAuthToken: !!authToken,
      env: import.meta.env
    });
    
    if (this.useMockApi) {
      return MockApiService.generateText(request);
    }
    
    if (this.useVercelApi) {
      return VercelApiService.generateText(request, authToken || '');
    }
    
    try {
      const result = await generateTextFunction(request);
      return result.data;
    } catch (error: any) {
      console.error('Text generation error:', error);
      // Fallback to mock if production API fails
      if (import.meta.env.DEV) {
        console.warn('Falling back to mock API due to error:', error.message);
        return MockApiService.generateText(request);
      }
      throw new Error(error.message || 'Failed to generate text');
    }
  }

  static async generateCode(
    request: GenerateCodeRequest,
    authToken?: string
  ): Promise<GenerateCodeResponse> {
    if (this.useMockApi) {
      return MockApiService.generateCode(request);
    }
    
    if (this.useVercelApi) {
      return VercelApiService.generateCode(request, authToken || '');
    }
    
    try {
      const result = await generateCodeFunction(request);
      return result.data;
    } catch (error: any) {
      console.error('Code generation error:', error);
      if (import.meta.env.DEV) {
        console.warn('Falling back to mock API due to error:', error.message);
        return MockApiService.generateCode(request);
      }
      throw new Error(error.message || 'Failed to generate code');
    }
  }

  static async summarizeContent(
    request: SummarizeContentRequest,
    authToken?: string
  ): Promise<SummarizeContentResponse> {
    if (this.useMockApi) {
      return MockApiService.summarizeContent(request);
    }
    
    if (this.useVercelApi) {
      return VercelApiService.summarizeContent(request, authToken || '');
    }
    
    try {
      const result = await summarizeContentFunction(request);
      return result.data;
    } catch (error: any) {
      console.error('Content summarization error:', error);
      if (import.meta.env.DEV) {
        console.warn('Falling back to mock API due to error:', error.message);
        return MockApiService.summarizeContent(request);
      }
      throw new Error(error.message || 'Failed to summarize content');
    }
  }

  static async getUserUsage(authToken?: string): Promise<UserUsageResponse> {
    if (this.useMockApi) {
      return MockApiService.getUserUsage();
    }
    
    if (this.useVercelApi) {
      return VercelApiService.getUserUsage(authToken || '');
    }
    
    try {
      const result = await getUserUsageFunction({});
      return result.data;
    } catch (error: any) {
      console.error('Get user usage error:', error);
      if (import.meta.env.DEV) {
        console.warn('Falling back to mock API due to error:', error.message);
        return MockApiService.getUserUsage();
      }
      throw new Error(error.message || 'Failed to get usage data');
    }
  }

  static async updateUserProfile(
    request: UpdateProfileRequest,
    authToken?: string
  ): Promise<UpdateProfileResponse> {
    if (this.useMockApi) {
      return MockApiService.updateUserProfile(request);
    }
    
    if (this.useVercelApi) {
      return VercelApiService.updateUserProfile(request, authToken || '');
    }
    
    try {
      const result = await updateUserProfileFunction(request);
      return result.data;
    } catch (error: any) {
      console.error('Update profile error:', error);
      if (import.meta.env.DEV) {
        console.warn('Falling back to mock API due to error:', error.message);
        return MockApiService.updateUserProfile(request);
      }
      throw new Error(error.message || 'Failed to update profile');
    }
  }

  // Helper method for direct HTTP calls (for future Google Workspace integration)
  static async makeAuthenticatedRequest(
    url: string,
    options: RequestInit,
    authToken: string
  ): Promise<Response> {
    const headers = {
      ...this.getAuthHeaders(authToken),
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return response;
  }
}

// Hook for using API with authentication
export function useApi() {
  const makeAuthenticatedCall = async <T>(
    apiCall: (authToken?: string) => Promise<T>,
    getAuthToken?: () => Promise<string | null>
  ): Promise<T> => {
    // Get auth token if function is provided
    const token = getAuthToken ? await getAuthToken() : undefined;
    return apiCall(token || undefined);
  };

  return { makeAuthenticatedCall };
}