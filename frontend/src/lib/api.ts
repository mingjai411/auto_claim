const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface FetchOptions extends RequestInit {
    skipAuth?: boolean;
}

class ApiClient {
    private baseUrl: string;

    constructor(baseUrl: string) {
        this.baseUrl = baseUrl;
    }

    private getToken(): string | null {
        if (typeof window === 'undefined') return null;
        return localStorage.getItem('autoclaim_token');
    }

    private async request<T>(path: string, options: FetchOptions = {}): Promise<T> {
        const { skipAuth, ...fetchOptions } = options;
        const headers: Record<string, string> = {
            ...(fetchOptions.headers as Record<string, string> || {}),
        };

        if (!skipAuth) {
            const token = this.getToken();
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }
        }

        // Don't set Content-Type for FormData
        if (!(fetchOptions.body instanceof FormData)) {
            headers['Content-Type'] = 'application/json';
        }

        const response = await fetch(`${this.baseUrl}${path}`, {
            ...fetchOptions,
            headers,
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ error: 'Request failed' }));
            throw new ApiError(response.status, error.error || error.errors?.[0] || 'Request failed');
        }

        return response.json();
    }

    // Auth
    async register(data: { email: string; password: string; password_confirmation: string; name: string }) {
        return this.request<{ user: User; token: string }>('/api/v1/auth/register', {
            method: 'POST',
            body: JSON.stringify(data),
            skipAuth: true,
        });
    }

    async login(data: { email: string; password: string }) {
        return this.request<{ user: User; token: string }>('/api/v1/auth/login', {
            method: 'POST',
            body: JSON.stringify(data),
            skipAuth: true,
        });
    }

    async forgotPassword(email: string) {
        return this.request<{ message: string }>('/api/v1/auth/forgot_password', {
            method: 'POST',
            body: JSON.stringify({ email }),
            skipAuth: true,
        });
    }

    // Profile
    async getProfile() {
        return this.request<{ user: User }>('/api/v1/profile');
    }

    async updateProfile(data: { name?: string; email?: string }) {
        return this.request<{ user: User }>('/api/v1/profile', {
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    }

    // Assessments
    async getAssessments() {
        return this.request<{ assessments: Assessment[] }>('/api/v1/assessments');
    }

    async getAssessment(id: number) {
        return this.request<{ assessment: AssessmentDetail }>(`/api/v1/assessments/${id}`);
    }

    async createAssessment(image: File) {
        const formData = new FormData();
        formData.append('image', image);
        return this.request<{ assessment: AssessmentDetail }>('/api/v1/assessments', {
            method: 'POST',
            body: formData,
        });
    }

    // Admin
    async getAdminAssessments(params?: { page?: number; per_page?: number; status?: string }) {
        const searchParams = new URLSearchParams();
        if (params?.page) searchParams.set('page', String(params.page));
        if (params?.per_page) searchParams.set('per_page', String(params.per_page));
        if (params?.status) searchParams.set('status', params.status);
        const query = searchParams.toString();
        return this.request<{ assessments: AdminAssessment[]; pagination: Pagination }>(`/api/v1/admin/assessments${query ? `?${query}` : ''}`);
    }

    async getAdminStats() {
        return this.request<{ stats: AdminStats }>('/api/v1/admin/stats');
    }

    // Health
    async healthCheck() {
        return this.request<{ status: string }>('/api/v1/health', { skipAuth: true });
    }
}

// Types
export interface User {
    id: number;
    email: string;
    name: string;
    role: string;
    created_at: string;
    assessments_count?: number;
}

export interface Assessment {
    id: number;
    status: string;
    total_estimated_min: number | null;
    total_estimated_max: number | null;
    created_at: string;
    damages_count: number;
    original_image_url: string | null;
}

export interface DamageItem {
    id: number;
    damage_type: string;
    car_part: string;
    severity_score: number;
    confidence: number;
    bbox: number[];
    estimated_min: number;
    estimated_max: number;
}

export interface AssessmentDetail extends Assessment {
    annotated_image_url: string | null;
    damages: DamageItem[];
}

export interface AdminAssessment {
    id: number;
    user_email: string;
    status: string;
    total_estimated_min: number | null;
    total_estimated_max: number | null;
    damages_count: number;
    avg_confidence: number | null;
    created_at: string;
}

export interface Pagination {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
}

export interface AdminStats {
    total_assessments: number;
    assessments_today: number;
    assessments_this_week: number;
    avg_estimated_cost: number | null;
    avg_confidence: number | null;
    total_users: number;
    status_breakdown: Record<string, number>;
    assessments_per_day: { date: string; count: number }[];
    top_damage_types: { type: string; count: number }[];
    confidence_distribution: { high: number; medium: number; low: number };
}

export class ApiError extends Error {
    status: number;
    constructor(status: number, message: string) {
        super(message);
        this.status = status;
    }
}

export const api = new ApiClient(API_URL);
