import { create } from 'zustand';
import { User } from '@/lib/api';

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    setAuth: (user: User, token: string) => void;
    logout: () => void;
    loadFromStorage: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    token: null,
    isAuthenticated: false,

    setAuth: (user: User, token: string) => {
        localStorage.setItem('autoclaim_token', token);
        localStorage.setItem('autoclaim_user', JSON.stringify(user));
        set({ user, token, isAuthenticated: true });
    },

    logout: () => {
        localStorage.removeItem('autoclaim_token');
        localStorage.removeItem('autoclaim_user');
        set({ user: null, token: null, isAuthenticated: false });
    },

    loadFromStorage: () => {
        if (typeof window === 'undefined') return;
        const token = localStorage.getItem('autoclaim_token');
        const userStr = localStorage.getItem('autoclaim_user');
        if (token && userStr) {
            try {
                const user = JSON.parse(userStr);
                set({ user, token, isAuthenticated: true });
            } catch {
                set({ user: null, token: null, isAuthenticated: false });
            }
        }
    },
}));

interface AssessmentState {
    currentAssessmentId: number | null;
    uploadProgress: number;
    isUploading: boolean;
    setCurrentAssessment: (id: number) => void;
    setUploadProgress: (progress: number) => void;
    setIsUploading: (uploading: boolean) => void;
    reset: () => void;
}

export const useAssessmentStore = create<AssessmentState>((set) => ({
    currentAssessmentId: null,
    uploadProgress: 0,
    isUploading: false,

    setCurrentAssessment: (id: number) => set({ currentAssessmentId: id }),
    setUploadProgress: (progress: number) => set({ uploadProgress: progress }),
    setIsUploading: (uploading: boolean) => set({ isUploading: uploading }),
    reset: () => set({ currentAssessmentId: null, uploadProgress: 0, isUploading: false }),
}));
