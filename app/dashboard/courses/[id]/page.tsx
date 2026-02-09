"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getCoursebyId } from "@/apis/course/course.api";
import { useCourse } from "@/apis/course/usecourse";
import { CourseData } from "@/apis/course/course.api";
import { useAuth } from "@/apis/auth/useauth";
import { sendChatRequest } from "@/apis/chat/chat.api";
import { Button } from "@/components/ui/button";
import { Clock, Star, Video, BookOpen, MessageCircle, ArrowLeft, Loader2, Check } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const BACKEND_URL = "http://localhost:5000";

interface CourseWithUser extends Omit<CourseData, 'user'> {
    _id?: string;
    user?: {
        _id: string;
        name: string;
        profilePicture?: string;
    } | string;
}

export default function CourseDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { getMe } = useAuth();
    const { matchedcourse, matchFetch } = useCourse();

    const [course, setCourse] = useState<CourseWithUser | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isMatched, setIsMatched] = useState(false);
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const [sendingRequest, setSendingRequest] = useState(false);
    const [requestSent, setRequestSent] = useState(false);

    const id = Array.isArray(params.id) ? params.id[0] : params.id;
    const hasFetched = useRef(false);

    useEffect(() => {
        if (hasFetched.current || !id) return;
        hasFetched.current = true;

        const loadData = async () => {
            setLoading(true);
            try {
                // Fetch course
                const courseRes = await getCoursebyId(id);
                setCourse(courseRes.data || courseRes);

                // Get current user and check matching
                try {
                    const userResponse = await getMe();
                    const userId = userResponse.data?.data?._id;
                    setCurrentUserId(userId);

                    // Fetch matched courses
                    await matchFetch();
                    const matchedResponse = await matchedcourse();
                    const matchedData = matchedResponse.data || matchedResponse;

                    let matchedCourses: any[] = [];
                    if (Array.isArray(matchedData)) matchedCourses = matchedData;
                    else if (Array.isArray(matchedData.courses)) matchedCourses = matchedData.courses;
                    else if (Array.isArray(matchedData.data)) matchedCourses = matchedData.data;

                    const isInMatched = matchedCourses.some((mc: any) => {
                        const isSameCourse = mc._id === id;
                        const courseOwnerId = typeof mc.user === 'object' ? mc.user?._id : mc.user;
                        const isNotOwnCourse = courseOwnerId !== userId;
                        return isSameCourse && isNotOwnCourse;
                    });

                    setIsMatched(isInMatched);
                } catch (err) {
                    console.error("Failed to check matched:", err);
                    setIsMatched(false);
                }
            } catch (err) {
                setError("Failed to load course details.");
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [id]);

    const handleSendChatRequest = async () => {
        if (!course || !currentUserId) return;

        const courseOwnerId = typeof course.user === 'object' ? course.user?._id : course.user;
        if (!courseOwnerId) {
            toast.error("Cannot find course owner");
            return;
        }

        setSendingRequest(true);
        try {
            await sendChatRequest(courseOwnerId, id!, `I'd like to learn about ${course.title}`);
            setRequestSent(true);
            toast.success("Chat request sent!");
        } catch (err: any) {
            if (err.response?.data?.message === "Chat request already sent") {
                setRequestSent(true);
                toast.info("Request already sent");
            } else {
                toast.error(err.response?.data?.message || "Failed to send request");
            }
        } finally {
            setSendingRequest(false);
        }
    };

    const getVideoUrl = (demovideo: string) => {
        if (!demovideo) return null;
        if (demovideo.includes('youtube.com') || demovideo.includes('youtu.be')) return demovideo;
        if (demovideo.startsWith('http')) return demovideo;
        return `${BACKEND_URL}/${demovideo.replace(/\\/g, '/')}`;
    };

    const isLocalVideo = (demovideo: string) => {
        if (!demovideo) return false;
        return !demovideo.includes('youtube.com') && !demovideo.includes('youtu.be') && !demovideo.startsWith('http');
    };

    const getThumbnailUrl = (thumbnail: string | undefined) => {
        if (!thumbnail) return null;
        if (thumbnail.startsWith('http')) return thumbnail;
        return `${BACKEND_URL}/${thumbnail.replace(/\\/g, '/')}`;
    };

    const isOwnCourse = () => {
        if (!course || !currentUserId) return false;
        const courseOwnerId = typeof course.user === 'object' ? course.user?._id : course.user;
        return courseOwnerId === currentUserId;
    };

    if (loading) {
        return (
            <div className="min-h-screen flex justify-center items-center">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (error || !course) {
        return (
            <div className="min-h-screen flex justify-center items-center p-6">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-destructive mb-2">Error</h2>
                    <p className="text-muted-foreground mb-4">{error || "Course not found"}</p>
                    <Link href="/dashboard/courses">
                        <Button variant="outline">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Courses
                        </Button>
                    </Link>
                </div>
            </div>
        );
    }

    const videoUrl = getVideoUrl(course.demovideo);
    const thumbnailUrl = getThumbnailUrl(course.thumbnail);
    const userName = typeof course.user === 'object' ? course.user?.name : 'Unknown';
    const userPicture = typeof course.user === 'object' ? course.user?.profilePicture : null;

    return (
        <div className="min-h-screen">
            {/* Back Button */}
            <div className="max-w-6xl mx-auto px-6 pt-4">
                <Link href="/dashboard/courses">
                    <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
                        <ArrowLeft className="w-4 h-4" />
                        Back to Courses
                    </Button>
                </Link>
            </div>

            <div className="max-w-6xl mx-auto px-6 py-6">
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Video Player */}
                        <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-2xl">
                            {thumbnailUrl && !videoUrl ? (
                                <Image src={thumbnailUrl} alt={course.title} fill className="object-cover" priority />
                            ) : videoUrl ? (
                                course.demovideo.includes('youtube.com') || course.demovideo.includes('youtu.be') ? (
                                    <iframe
                                        src={course.demovideo.replace("watch?v=", "embed/")}
                                        className="w-full h-full"
                                        allowFullScreen
                                        title="Course Preview"
                                    />
                                ) : isLocalVideo(course.demovideo) ? (
                                    <video
                                        src={videoUrl}
                                        className="w-full h-full object-contain"
                                        controls
                                        controlsList="nodownload"
                                        preload="metadata"
                                        poster={thumbnailUrl || undefined}
                                    />
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center bg-muted/20">
                                        <Video className="w-16 h-16 text-muted-foreground/50 mb-4" />
                                        <a href={videoUrl} target="_blank" rel="noopener noreferrer">
                                            <Button>Watch Demo</Button>
                                        </a>
                                    </div>
                                )
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-purple-600/20">
                                    <BookOpen className="w-20 h-20 text-primary/50" />
                                </div>
                            )}
                        </div>

                        {/* Title & Badges */}
                        <div>
                            <div className="flex flex-wrap gap-2 mb-3">
                                <Badge variant="secondary">{course.category}</Badge>
                                <Badge className="bg-primary/15 text-primary border-primary/20">{course.requiredSkill}</Badge>
                                {isOwnCourse() && (
                                    <Badge variant="outline" className="border-green-500 text-green-500">Your Course</Badge>
                                )}
                            </div>
                            <h1 className="text-3xl font-bold">{course.title}</h1>
                        </div>

                        {/* Description */}
                        <div className="prose dark:prose-invert max-w-none">
                            <h3 className="text-lg font-semibold mb-3">About this Course</h3>
                            <p className="text-muted-foreground leading-relaxed">{course.description}</p>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Course Info Card */}
                        <div className="bg-card border border-border/50 rounded-2xl p-6 space-y-6 shadow-lg">
                            {/* Creator */}
                            <div className="flex items-center gap-4">
                                <Avatar className="h-14 w-14 border-2 border-primary/20">
                                    <AvatarImage
                                        src={userPicture ? `${BACKEND_URL}/${userPicture.replace(/\\/g, '/')}` : ""}
                                        className="object-cover"
                                    />
                                    <AvatarFallback className="bg-primary/10 text-primary text-lg font-semibold">
                                        {userName?.charAt(0) || 'U'}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="text-sm text-muted-foreground">Created by</p>
                                    <p className="font-semibold">{userName}</p>
                                </div>
                            </div>

                            <hr className="border-border/50" />

                            {/* Stats */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Rating</span>
                                    <div className="flex items-center gap-1.5">
                                        <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                                        <span className="font-bold text-yellow-500">{course.starRating || 0}</span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Duration</span>
                                    <div className="flex items-center gap-1.5">
                                        <Clock className="w-4 h-4 text-muted-foreground" />
                                        <span className="font-medium">{course.duration}</span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Skill Required</span>
                                    <span className="font-medium text-primary">{course.requiredSkill}</span>
                                </div>
                            </div>

                            <hr className="border-border/50" />

                            {/* Action Button */}
                            <div className="space-y-3">
                                {isOwnCourse() ? (
                                    <p className="text-center text-muted-foreground text-sm">This is your course</p>
                                ) : isMatched ? (
                                    requestSent ? (
                                        <Button className="w-full gap-2" size="lg" variant="secondary" disabled>
                                            <Check className="w-4 h-4" />
                                            Request Sent
                                        </Button>
                                    ) : (
                                        <Button
                                            className="w-full gap-2"
                                            size="lg"
                                            onClick={handleSendChatRequest}
                                            disabled={sendingRequest}
                                        >
                                            {sendingRequest ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                                <MessageCircle className="w-4 h-4" />
                                            )}
                                            Send Chat Request
                                        </Button>
                                    )
                                ) : (
                                    <div className="text-center py-2">
                                        <p className="text-sm text-muted-foreground">
                                            Add matching skills to your profile to connect
                                        </p>
                                        <Link href="/dashboard/profile">
                                            <Button variant="link" size="sm" className="mt-1">
                                                Update Skills
                                            </Button>
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
