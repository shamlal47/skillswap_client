import axiosInstance from "@/lib/axios";


export const getmecall = async () => {
    return await axiosInstance.get('api/auth/me');
}

export const logincall = async (email: string, password: string) => {
    return await axiosInstance.post('api/auth/login', { email, password });
};

export const registercall = async (name: string, email: string, password: string) => {
    return await axiosInstance.post('api/auth/register', { name, email, password });
}

export const forgotPasswordCall = async (email: string) => {
    return await axiosInstance.post('api/auth/forgetpassword', { email });
}

export const resetPasswordCall = async (token: string, newPassword: string) => {
    return await axiosInstance.post('api/auth/resetpassword', { token, newPassword });
}

