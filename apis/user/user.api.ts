import axiosInstance from "@/lib/axios";

export const updateProfileCall = async (userId: string, data: FormData | any) => {
    const isFormData = data instanceof FormData;
    return await axiosInstance.put(`/api/users/${userId}`, data, {
        headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {}
    });
};

export const getProfileCall = async (userId: string) => {
    return await axiosInstance.get(`/api/users/${userId}`);
};
