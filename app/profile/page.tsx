"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/apis/auth/useauth"
import { useUser } from "@/apis/user/useuser"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

export default function ProfilePage() {
    const { getMe } = useAuth()
    const { updateProfile, loading: updating } = useUser()
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [formData, setFormData] = useState({
        course: "",
        courseNeeded: "",
        name: "",
        email: ""
    })

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await getMe();
                if (response.data?.data) {
                    const userData = response.data.data;
                    setUser(userData);
                    setFormData({
                        course: userData.course || "",
                        courseNeeded: userData.courseNeeded || "",
                        name: userData.name || "",
                        email: userData.email || ""
                    });
                }
            } catch (error) {
                console.error("Failed to fetch user", error);
            } finally {
                setLoading(false);
            }
        };
        fetchUser();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?._id) return;

        try {
            await updateProfile(user._id, {
                course: formData.course,
                courseNeeded: formData.courseNeeded
            });
            toast.success("Profile Updated", {
                description: "Your profile has been successfully updated.",
            })
        } catch (error) {
            console.error("Failed to update profile", error);
            toast.error("Error", {
                description: "Failed to update profile. Please try again.",
            })
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex flex-col">
                <Navbar />
                <div className="flex-1 flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />
            <main className="flex-1 container max-w-2xl mx-auto py-12 px-4 mt-16">
                <Card>
                    <CardHeader>
                        <CardTitle>Your Profile</CardTitle>
                        <CardDescription>
                            Manage your personal information and skill exchange preferences.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="name">Name</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    disabled
                                    className="bg-muted"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    disabled
                                    className="bg-muted"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="course">What you can teach (Course)</Label>
                                <Input
                                    id="course"
                                    name="course"
                                    value={formData.course}
                                    onChange={handleChange}
                                    placeholder="e.g. Mathematics, Python, Guitar"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="courseNeeded">What you want to learn (Course Needed)</Label>
                                <Input
                                    id="courseNeeded"
                                    name="courseNeeded"
                                    value={formData.courseNeeded}
                                    onChange={handleChange}
                                    placeholder="e.g. Physics, Rust, Piano"
                                />
                            </div>

                            <Button type="submit" className="w-full" disabled={updating}>
                                {updating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Changes
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </main>
        </div>
    )
}
