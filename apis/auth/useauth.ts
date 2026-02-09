import { getmecall, logincall, registercall, forgotPasswordCall } from "@/apis/auth/auth.api";

export const useAuth = () => {
    const login = async (email: string, password: string) => {
        const response = await logincall(email, password);
        return response;
    };

    const register = async (name: string, email: string, password: string) => {
        const response = await registercall(name, email, password);
        return response;
    };

    const getMe = async () => {
        const response = await getmecall();
        return response;
    };

    const forgotPassword = async (email: string) => {
        return await forgotPasswordCall(email);
    };

    return { login, register, getMe, forgotPassword };
};