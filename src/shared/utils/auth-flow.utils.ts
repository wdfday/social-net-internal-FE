/**
 * Auth flow utilities to handle post-login actions with proper sequencing and delays
 */

import React from 'react';
import { useAuthStore } from '../../features/auth';
import { useProfileStore } from '../../features/profile';
import { useProjectStore } from '../../features/projects';
import {useAuthorization} from "../hooks";
import {AuthorizationUtil} from "./authorization.util.ts";

interface PostLoginFlowOptions {
  delayBetweenActions?: number;
  includeProfile?: boolean;
  includeProjects?: boolean;
  onProgress?: (step: string) => void;
  onError?: (error: Error) => void;
}

/**
 * Execute post-login data fetching flow with proper sequencing
 */
export const executePostLoginFlow = async (options: PostLoginFlowOptions = {}) => {
  const {
    delayBetweenActions = 100, // 300ms delay between actions
    includeProfile = true,
    includeProjects = true,
    onProgress,
    onError
  } = options;

  const { fetchUserRoles } = useAuthStore.getState();
  const { fetchProfile } = useProfileStore.getState();
  const { fetchMyProjects } = useProjectStore.getState();



  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  try {
    // Step 1: Fetch user roles first (most important)
    onProgress?.('Loading role information...');
    await fetchUserRoles();
    await delay(delayBetweenActions);

    // Step 2: Fetch profile
    if (includeProfile) {
      onProgress?.('Loading personal information...');
      await fetchProfile();
      await delay(delayBetweenActions);
    }

    // Step 3: Fetch projects
    if (includeProjects) {
      onProgress?.('Loading your projects...');
      await fetchMyProjects();
      await delay(delayBetweenActions);
    }

    onProgress?.('All done!');
    
  } catch (error) {
    console.error('Error in post-login flow:', error);
    onError?.(error as Error);
    throw error;
  }
};

/**
 * Hook to get post-login flow with loading state
 */
export const usePostLoginFlow = () => {
  const [isLoading, setIsLoading] = React.useState(false);
  const [currentStep, setCurrentStep] = React.useState<string>('');
  const [error, setError] = React.useState<string | null>(null);

  const executeFlow = async (options?: PostLoginFlowOptions) => {
    setIsLoading(true);
    setError(null);
    setCurrentStep('');

    try {
      await executePostLoginFlow({
        ...options,
        onProgress: (step) => {
          setCurrentStep(step);
          options?.onProgress?.(step);
        },
        onError: (err) => {
          setError(err.message);
          options?.onError?.(err);
        }
      });
    } catch (err) {
      setError((err as Error).message);
      throw err;
    } finally {
      setIsLoading(false);
      setCurrentStep('');
    }
  };

  return {
    executeFlow,
    isLoading,
    currentStep,
    error
  };
};

/**
 * Enhanced login function with proper flow
 */
export const enhancedLogin = async (
  loginFn: () => Promise<any>, 
  setAccessToken: (token: string) => void,
  options?: PostLoginFlowOptions
) => {
  try {
    // Step 1: Execute login
    const response = await loginFn();
    
    if (response.data && response.data.authenticated) {
      // Step 2: Set token with small delay to ensure it's properly set
      setAccessToken(response.data.token);
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Step 3: Execute post-login flow
      await executePostLoginFlow(options);
      
      return response;
    } else {
      throw new Error('Sign-in failed. Please try again.');
    }
  } catch (error) {
    console.error('Enhanced login error:', error);
    throw error;
  }
};