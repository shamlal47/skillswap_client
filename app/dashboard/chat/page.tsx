"use client";

import { useEffect, useState, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "@/apis/auth/useauth";
import { getAcceptedChats, getMessages, sendMessage, getPendingRequests, respondToRequest } from "@/apis/chat/chat.api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Send, MessageCircle, Check, X, Bell, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

interface ChatUser {
    _id: string;
    name: string;
    profilePicture?: string;
    email?: string;
}

interface ChatRequest {
    _id: string;
    sender: ChatUser;
    receiver: ChatUser;
    course: { _id: string; title: string; requiredSkill: string };
    status: string;
    message?: string;
    createdAt: string;
}

interface Message {
    _id: string;
    sender: ChatUser;
    content: string;
    createdAt: string;
    read: boolean;
}

const BACKEND_URL = "http://localhost:5000";

export default function ChatPage() {
    const { getMe } = useAuth();
    const [user, setUser] = useState<ChatUser | null>(null);
    const [socket, setSocket] = useState<Socket | null>(null);
    const [chats, setChats] = useState<ChatRequest[]>([]);
    const [pendingRequests, setPendingRequests] = useState<ChatRequest[]>([]);
    const [selectedChat, setSelectedChat] = useState<ChatRequest | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [showRequests, setShowRequests] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Initialize socket and fetch user
    useEffect(() => {
        const init = async () => {
            try {
                const response = await getMe();
                if (response.data?.data) {
                    const userData = response.data.data;
                    setUser(userData);

                    // Connect socket
                    const newSocket = io(BACKEND_URL);
                    newSocket.emit('register', userData._id);
                    setSocket(newSocket);

                    // Load chats and requests
                    await loadChats();
                    await loadPendingRequests();
                }
            } catch (error) {
                console.error("Failed to initialize chat:", error);
            } finally {
                setLoading(false);
            }
        };
        init();

        return () => {
            socket?.disconnect();
        };
    }, []);

    // Socket event listeners
    useEffect(() => {
        if (!socket) return;

        socket.on('new-message', (message: Message) => {
            setMessages(prev => [...prev, message]);
        });

        socket.on('chat-request', () => {
            loadPendingRequests();
            toast.info("New chat request received!");
        });

        socket.on('request-responded', () => {
            loadChats();
        });

        return () => {
            socket.off('new-message');
            socket.off('chat-request');
            socket.off('request-responded');
        };
    }, [socket]);

    // Scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const loadChats = async () => {
        try {
            const response = await getAcceptedChats();
            setChats(response.data.chats || []);
        } catch (error) {
            console.error("Failed to load chats:", error);
        }
    };

    const loadPendingRequests = async () => {
        try {
            const response = await getPendingRequests();
            setPendingRequests(response.data.requests || []);
        } catch (error) {
            console.error("Failed to load requests:", error);
        }
    };

    const selectChat = async (chat: ChatRequest) => {
        setSelectedChat(chat);
        setShowRequests(false);
        try {
            const response = await getMessages(chat._id);
            setMessages(response.data.messages || []);
            socket?.emit('join-chat', chat._id);
        } catch (error) {
            console.error("Failed to load messages:", error);
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedChat || !user) return;

        try {
            socket?.emit('send-message', {
                chatRequestId: selectedChat._id,
                senderId: user._id,
                content: newMessage
            });
            setNewMessage("");
        } catch (error) {
            toast.error("Failed to send message");
        }
    };

    const handleRespondToRequest = async (requestId: string, action: 'accept' | 'reject') => {
        try {
            await respondToRequest(requestId, action);
            toast.success(`Request ${action}ed`);
            await loadPendingRequests();
            if (action === 'accept') {
                await loadChats();
            }
        } catch (error) {
            toast.error("Failed to respond to request");
        }
    };

    const getChatPartner = (chat: ChatRequest) => {
        return chat.sender._id === user?._id ? chat.receiver : chat.sender;
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="h-[calc(100vh-64px)] flex bg-background">
            {/* Sidebar */}
            <div className={`w-full md:w-80 lg:w-96 border-r border-border flex flex-col ${selectedChat ? 'hidden md:flex' : ''}`}>
                {/* Header */}
                <div className="p-4 border-b border-border flex items-center justify-between bg-card">
                    <h2 className="text-xl font-bold">Messages</h2>
                    <Button
                        variant={showRequests ? "default" : "outline"}
                        size="sm"
                        onClick={() => setShowRequests(!showRequests)}
                        className="relative"
                    >
                        <Bell className="w-4 h-4" />
                        {pendingRequests.length > 0 && (
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                                {pendingRequests.length}
                            </span>
                        )}
                    </Button>
                </div>

                {/* Chat list or Requests */}
                <div className="flex-1 overflow-y-auto">
                    {showRequests ? (
                        <div className="p-2">
                            <h3 className="text-sm font-semibold text-muted-foreground px-2 mb-2">Pending Requests</h3>
                            {pendingRequests.length === 0 ? (
                                <p className="text-center text-muted-foreground py-8">No pending requests</p>
                            ) : (
                                pendingRequests.map((request) => (
                                    <div key={request._id} className="p-3 rounded-lg bg-card mb-2 border border-border">
                                        <div className="flex items-center gap-3 mb-2">
                                            <Avatar className="h-10 w-10">
                                                <AvatarImage src={request.sender.profilePicture ? `${BACKEND_URL}/${request.sender.profilePicture}` : ""} />
                                                <AvatarFallback>{request.sender.name?.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-semibold truncate">{request.sender.name}</p>
                                                <p className="text-xs text-muted-foreground truncate">
                                                    Re: {request.course.title}
                                                </p>
                                            </div>
                                        </div>
                                        {request.message && (
                                            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">"{request.message}"</p>
                                        )}
                                        <div className="flex gap-2">
                                            <Button size="sm" className="flex-1 gap-1" onClick={() => handleRespondToRequest(request._id, 'accept')}>
                                                <Check className="w-4 h-4" /> Accept
                                            </Button>
                                            <Button size="sm" variant="outline" className="flex-1 gap-1" onClick={() => handleRespondToRequest(request._id, 'reject')}>
                                                <X className="w-4 h-4" /> Decline
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    ) : (
                        <div className="p-2">
                            {chats.length === 0 ? (
                                <div className="text-center py-12">
                                    <MessageCircle className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
                                    <p className="text-muted-foreground">No conversations yet</p>
                                    <p className="text-sm text-muted-foreground mt-1">Send a chat request from a course page</p>
                                </div>
                            ) : (
                                chats.map((chat) => {
                                    const partner = getChatPartner(chat);
                                    return (
                                        <div
                                            key={chat._id}
                                            onClick={() => selectChat(chat)}
                                            className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${selectedChat?._id === chat._id ? 'bg-primary/10' : 'hover:bg-muted'
                                                }`}
                                        >
                                            <Avatar className="h-12 w-12">
                                                <AvatarImage src={partner.profilePicture ? `${BACKEND_URL}/${partner.profilePicture}` : ""} />
                                                <AvatarFallback className="bg-primary/10">{partner.name?.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between">
                                                    <p className="font-semibold truncate">{partner.name}</p>
                                                </div>
                                                <p className="text-sm text-muted-foreground truncate">
                                                    {chat.course.title}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Chat Area */}
            <div className={`flex-1 flex flex-col ${!selectedChat ? 'hidden md:flex' : ''}`}>
                {selectedChat ? (
                    <>
                        {/* Chat Header */}
                        <div className="p-4 border-b border-border flex items-center gap-3 bg-card">
                            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSelectedChat(null)}>
                                <ArrowLeft className="w-5 h-5" />
                            </Button>
                            <Avatar className="h-10 w-10">
                                <AvatarImage src={getChatPartner(selectedChat).profilePicture ? `${BACKEND_URL}/${getChatPartner(selectedChat).profilePicture}` : ""} />
                                <AvatarFallback>{getChatPartner(selectedChat).name?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-semibold">{getChatPartner(selectedChat).name}</p>
                                <p className="text-xs text-muted-foreground">{selectedChat.course.title}</p>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/20">
                            {messages.map((msg) => (
                                <div
                                    key={msg._id}
                                    className={`flex ${msg.sender._id === user?._id ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`max-w-[70%] rounded-2xl px-4 py-2 ${msg.sender._id === user?._id
                                                ? 'bg-primary text-primary-foreground rounded-br-md'
                                                : 'bg-card border border-border rounded-bl-md'
                                            }`}
                                    >
                                        <p>{msg.content}</p>
                                        <p className={`text-xs mt-1 ${msg.sender._id === user?._id ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Message Input */}
                        <form onSubmit={handleSendMessage} className="p-4 border-t border-border bg-card">
                            <div className="flex gap-2">
                                <Input
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Type a message..."
                                    className="flex-1"
                                />
                                <Button type="submit" size="icon">
                                    <Send className="w-4 h-4" />
                                </Button>
                            </div>
                        </form>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center bg-muted/10">
                        <div className="text-center">
                            <MessageCircle className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                            <p className="text-xl font-medium text-muted-foreground">Select a conversation</p>
                            <p className="text-sm text-muted-foreground mt-1">Choose from your existing chats</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
