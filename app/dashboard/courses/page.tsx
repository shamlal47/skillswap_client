"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCourse } from "@/apis/course/usecourse";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CourseData } from "@/apis/course/course.api";
import { Star, Clock, Plus, BookOpen } from "lucide-react";
import { useAuth } from "@/apis/auth/useauth";
import { Badge } from "@/components/ui/badge";

interface Course extends Omit<CourseData, 'user'> {
    _id: string;
    thumbnail?: string;
    user?: string | { _id: string };
}

type ViewMode = "all" | "matched" | "my";

export default function CoursesPage() {
    const { getcourses, matchedcourse, matchFetch } = useCourse();
    const { getMe } = useAuth();
    const [courses, setCourses] = useState<Course[]>([]);
    const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<ViewMode>("all");
    const [userId, setUserId] = useState<string | null>(null);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await getMe();
                if (response.data?.data?._id) {
                    setUserId(response.data.data._id);
                }
            } catch (error) {
                console.error("Failed to get user:", error);
            }
        };
        fetchUser();
    }, []);

    const fetchCourses = async () => {
        setLoading(true);
        setViewMode("all");
        try {
            const response = await getcourses();
            const data = response.data || response;
            let rawCourses: Course[] = Array.isArray(data) ? data : (data.courses || []);
            setCourses(rawCourses);
            setFilteredCourses(rawCourses);
        } catch (error) {
            console.error("Failed to fetch courses:", error);
            setCourses([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchMatchedCourses = async () => {
        setLoading(true);
        setViewMode("matched");
        try {
            await matchFetch();
            const response = await matchedcourse();
            const data = response.data || response;
            let rawCourses: Course[] = [];

            if (Array.isArray(data)) rawCourses = data;
            else if (Array.isArray(data.courses)) rawCourses = data.courses;
            else if (Array.isArray(data.data)) rawCourses = data.data;

            if (userId) {
                rawCourses = rawCourses.filter(course => {
                    const courseUserId = typeof course.user === 'object' ? course.user?._id : course.user;
                    return courseUserId !== userId;
                });
            }

            setCourses(rawCourses);
            setFilteredCourses(rawCourses);
        } catch (error) {
            console.error("Failed to fetch matched courses:", error);
            setCourses([]);
            setFilteredCourses([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchMyCourses = async () => {
        setLoading(true);
        setViewMode("my");
        try {
            const response = await getcourses();
            const data = response.data || response;
            let rawCourses: Course[] = Array.isArray(data) ? data : (data.courses || []);

            if (userId) {
                rawCourses = rawCourses.filter(course => {
                    const courseUserId = typeof course.user === 'object' ? course.user?._id : course.user;
                    return courseUserId === userId;
                });
            }

            setCourses(rawCourses);
            setFilteredCourses(rawCourses);
        } catch (error) {
            console.error("Failed to fetch my courses:", error);
            setCourses([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCourses();
    }, []);

    useEffect(() => {
        if (!Array.isArray(courses)) {
            setFilteredCourses([]);
            return;
        }
        const results = courses.filter((course) =>
            course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            course.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredCourses(results);
    }, [searchTerm, courses]);

    const getCategoryColor = (category: string) => {
        const colors: { [key: string]: string } = {
            "Programming": "from-blue-600 to-indigo-700",
            "Web Development": "from-orange-500 to-rose-600",
            "Data Science": "from-emerald-500 to-teal-600",
            "Design": "from-violet-500 to-purple-600",
            "Business": "from-amber-500 to-orange-600",
            "Mobile": "from-cyan-500 to-blue-600",
        };
        return colors[category] || "from-slate-600 to-slate-700";
    };

    return (
        <div className="min-h-screen p-6">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                            Courses
                        </h1>
                        <p className="text-muted-foreground mt-1">Discover and share knowledge</p>
                    </div>
                    <Link href="/dashboard/create-course">
                        <Button size="lg" className="gap-2 shadow-lg">
                            <Plus className="w-5 h-5" />
                            Create Course
                        </Button>
                    </Link>
                </div>

                {/* Search and Filters */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <Input
                        type="text"
                        placeholder="Search courses..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="sm:w-[300px] h-11"
                    />
                    <div className="flex gap-2 flex-wrap">
                        <Button
                            onClick={fetchCourses}
                            variant={viewMode === "all" ? "default" : "outline"}
                            className="h-11"
                        >
                            All Courses
                        </Button>
                        <Button
                            onClick={fetchMatchedCourses}
                            variant={viewMode === "matched" ? "default" : "outline"}
                            className="h-11"
                        >
                            Matched Courses
                        </Button>
                        <Button
                            onClick={fetchMyCourses}
                            variant={viewMode === "my" ? "default" : "outline"}
                            className="h-11"
                        >
                            My Courses
                        </Button>
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredCourses.length > 0 ? (
                            filteredCourses.map((course) => (
                                <Link href={`/dashboard/courses/${course._id}`} key={course._id} className="block h-full">
                                    <Card className="flex flex-col h-full overflow-hidden transition-all duration-300 cursor-pointer border border-border/50 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5 bg-card/80 backdrop-blur-sm">
                                        {/* Thumbnail */}
                                        <div className={`relative h-44 w-full bg-gradient-to-br ${getCategoryColor(course.category)}`}>
                                            {course.thumbnail ? (
                                                <Image
                                                    src={`http://localhost:5000/${course.thumbnail.replace(/\\/g, '/')}`}
                                                    alt={course.title}
                                                    fill
                                                    className="object-cover"
                                                />
                                            ) : (
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    <div className="text-center">
                                                        <BookOpen className="w-12 h-12 mx-auto text-white/80" />
                                                        <span className="text-white/90 text-sm font-medium mt-2 block">{course.category}</span>
                                                    </div>
                                                </div>
                                            )}
                                            {/* Category Badge */}
                                            <div className="absolute top-3 left-3">
                                                <Badge className="bg-black/40 backdrop-blur-sm text-white border-0">
                                                    {course.category}
                                                </Badge>
                                            </div>
                                        </div>

                                        <CardHeader className="pb-3">
                                            <CardTitle className="text-lg font-bold line-clamp-2 leading-snug">
                                                {course.title}
                                            </CardTitle>
                                        </CardHeader>

                                        <CardContent className="flex-grow pt-0 space-y-4">
                                            <p className="text-sm text-muted-foreground line-clamp-2">
                                                {course.description}
                                            </p>

                                            {/* Footer */}
                                            <div className="flex items-center justify-between pt-2 border-t border-border/50">
                                                <div className="flex items-center gap-1.5">
                                                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                                    <span className="text-sm font-semibold text-yellow-500">
                                                        {course.starRating || 0}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-muted-foreground">
                                                    <Clock className="w-4 h-4" />
                                                    <span className="text-sm">{course.duration}</span>
                                                </div>
                                                <Badge variant="secondary" className="text-xs">
                                                    {course.requiredSkill}
                                                </Badge>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </Link>
                            ))
                        ) : (
                            <div className="col-span-full text-center py-16">
                                <BookOpen className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
                                <p className="text-xl font-medium text-muted-foreground">
                                    {viewMode === "my" ? "You haven't created any courses yet" : "No courses found"}
                                </p>
                                {viewMode === "my" && (
                                    <Link href="/dashboard/create-course">
                                        <Button className="mt-6 gap-2">
                                            <Plus className="w-4 h-4" />
                                            Create Your First Course
                                        </Button>
                                    </Link>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
