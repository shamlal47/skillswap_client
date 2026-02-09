import axiosInstance from "@/lib/axios";

export const sendChatRequest = async (receiverId: string, courseId: string, message?: string) => {
    return await axiosInstance.post('/api/chat/request', { receiverId, courseId, message });
};

export const getPendingRequests = async () => {
    return await axiosInstance.get('/api/chat/requests/pending');
};

export const getSentRequests = async () => {
    return await axiosInstance.get('/api/chat/requests/sent');
};

export const respondToRequest = async (requestId: string, action: 'accept' | 'reject') => {
    return await axiosInstance.post('/api/chat/request/respond', { requestId, action });
};

export const getAcceptedChats = async () => {
    return await axiosInstance.get('/api/chat/chats');
};

export const getMessages = async (chatRequestId: string) => {
    return await axiosInstance.get(`/api/chat/chats/${chatRequestId}/messages`);
};

export const sendMessage = async (chatRequestId: string, content: string) => {
    return await axiosInstance.post('/api/chat/message', { chatRequestId, content });
};
