import { useState } from 'react';
import { updateProfileCall, getProfileCall } from './user.api';

export const useUser = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const updateProfile = async (userId: string, data: FormData | { skillsToTeach?: string[]; skillsToLearn?: string[]; name?: string; email?: string; course?: string; courseNeeded?: string; }) => {
        setLoading(true);
        setError(null);
        try {
            const response = await updateProfileCall(userId, data);
            return response.data;
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to update profile');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const getProfile = async (userId: string) => {
        setLoading(true);
        setError(null);
        try {
            const response = await getProfileCall(userId);
            return response.data;
        } catch (err: any) {
            setError(err.request?.data?.message || 'Failed to fetch profile');
            throw err;
        } finally {
            setLoading(false);
        }
    }

    return {
        updateProfile,
        getProfile,
        loading,
        error
    };
};
