"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { useAuth } from "@/apis/auth/useauth"
import { useUser } from "@/apis/user/useuser"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Loader2, Camera, X, Plus } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"

export default function DashboardProfilePage() {
    const { getMe } = useAuth()
    const { updateProfile } = useUser()
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [uploading, setUploading] = useState(false)
    const [saving, setSaving] = useState(false)

    const [skillsToTeach, setSkillsToTeach] = useState<string[]>([])
    const [skillsToLearn, setSkillsToLearn] = useState<string[]>([])
    const [newSkillToTeach, setNewSkillToTeach] = useState("")
    const [newSkillToLearn, setNewSkillToLearn] = useState("")
    const [imagePreview, setImagePreview] = useState<string | null>(null)

    const hasFetched = useRef(false)

    useEffect(() => {
        const fetchUser = async () => {
            if (hasFetched.current) return
            hasFetched.current = true

            try {
                const response = await getMe()
                if (response.data?.data) {
                    const userData = response.data.data
                    setUser(userData)
                    setSkillsToTeach(userData.skillsToTeach || [])
                    setSkillsToLearn(userData.skillsToLearn || [])
                    if (userData.profilePicture) {
                        setImagePreview(`http://localhost:5000/${userData.profilePicture.replace(/\\/g, '/')}`)
                    }
                }
            } catch (error) {
                console.error("Failed to fetch user", error)
            } finally {
                setLoading(false)
            }
        }
        fetchUser()
    }, [])

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file || !user?._id) return

        const reader = new FileReader()
        reader.onloadend = () => setImagePreview(reader.result as string)
        reader.readAsDataURL(file)

        const data = new FormData()
        data.append('profilePicture', file)

        setUploading(true)
        try {
            await updateProfile(user._id, data)
            toast.success("Profile Picture Updated")
        } catch (error) {
            toast.error("Failed to upload image")
        } finally {
            setUploading(false)
        }
    }

    const addSkillToTeach = () => {
        const skill = newSkillToTeach.trim()
        if (skill && !skillsToTeach.includes(skill)) {
            setSkillsToTeach(prev => [...prev, skill])
            setNewSkillToTeach("")
        }
    }

    const addSkillToLearn = () => {
        const skill = newSkillToLearn.trim()
        if (skill && !skillsToLearn.includes(skill)) {
            setSkillsToLearn(prev => [...prev, skill])
            setNewSkillToLearn("")
        }
    }

    const removeSkillToTeach = (skillToRemove: string) => {
        setSkillsToTeach(prev => prev.filter(s => s !== skillToRemove))
    }

    const removeSkillToLearn = (skillToRemove: string) => {
        setSkillsToLearn(prev => prev.filter(s => s !== skillToRemove))
    }

    const handleKeyDown = (e: React.KeyboardEvent, addFn: () => void) => {
        if (e.key === 'Enter') {
            e.preventDefault()
            addFn()
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!user?._id) {
            toast.error("User not found")
            return
        }

        setSaving(true)
        try {
            await updateProfile(user._id, { skillsToTeach, skillsToLearn })
            toast.success("Skills Updated Successfully!")
        } catch (error: any) {
            toast.error(error?.response?.data?.message || "Failed to update skills")
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex justify-center items-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="w-full max-w-4xl mx-auto p-6">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">My Profile</h1>
                <Link href="/dashboard/create-course">
                    <Button className="gap-2">
                        <Plus className="w-4 h-4" />
                        Create Course
                    </Button>
                </Link>
            </div>

            <div className="grid gap-6">
                {/* Profile Picture */}
                <Card className="border-0 shadow-lg bg-card/50 backdrop-blur">
                    <CardHeader>
                        <CardTitle>Profile Picture</CardTitle>
                        <CardDescription>Click the image to upload a new photo</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center">
                        <div className="relative group cursor-pointer" onClick={() => document.getElementById('fileInput')?.click()}>
                            <Avatar className="h-32 w-32 border-4 border-primary/20">
                                <AvatarImage src={imagePreview || ""} className="object-cover" />
                                <AvatarFallback className="text-4xl bg-primary/10">{user?.name?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                <Camera className="h-8 w-8 text-white" />
                            </div>
                            {uploading && (
                                <div className="absolute inset-0 bg-background/70 rounded-full flex items-center justify-center">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                </div>
                            )}
                        </div>
                        <input id="fileInput" type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                        <p className="mt-4 text-lg font-semibold">{user?.name}</p>
                        <p className="text-muted-foreground">{user?.email}</p>
                    </CardContent>
                </Card>

                {/* Skills */}
                <Card className="border-0 shadow-lg bg-card/50 backdrop-blur">
                    <CardHeader>
                        <CardTitle>Skills Exchange</CardTitle>
                        <CardDescription>Add skills you can teach and skills you want to learn</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Skills to Teach */}
                            <div className="space-y-3">
                                <Label className="text-base font-semibold">Skills You Teach</Label>
                                <div className="flex flex-wrap gap-2 min-h-[50px] p-3 border rounded-lg bg-background/50">
                                    {skillsToTeach.length > 0 ? (
                                        skillsToTeach.map((skill) => (
                                            <Badge
                                                key={skill}
                                                className="flex items-center gap-2 px-3 py-1.5 bg-primary/15 text-primary hover:bg-primary/25 cursor-default"
                                            >
                                                {skill}
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.preventDefault()
                                                        e.stopPropagation()
                                                        removeSkillToTeach(skill)
                                                    }}
                                                    className="hover:text-destructive transition-colors"
                                                >
                                                    <X className="h-3.5 w-3.5" />
                                                </button>
                                            </Badge>
                                        ))
                                    ) : (
                                        <span className="text-muted-foreground text-sm">No skills added yet</span>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    <Input
                                        value={newSkillToTeach}
                                        onChange={(e) => setNewSkillToTeach(e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(e, addSkillToTeach)}
                                        placeholder="e.g. Python, Graphic Design"
                                        className="flex-1"
                                    />
                                    <Button type="button" variant="outline" onClick={addSkillToTeach}>
                                        <Plus className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>

                            {/* Skills to Learn */}
                            <div className="space-y-3">
                                <Label className="text-base font-semibold">Skills You Want to Learn</Label>
                                <div className="flex flex-wrap gap-2 min-h-[50px] p-3 border rounded-lg bg-background/50">
                                    {skillsToLearn.length > 0 ? (
                                        skillsToLearn.map((skill) => (
                                            <Badge
                                                key={skill}
                                                variant="outline"
                                                className="flex items-center gap-2 px-3 py-1.5 border-primary/30 hover:bg-primary/10 cursor-default"
                                            >
                                                {skill}
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.preventDefault()
                                                        e.stopPropagation()
                                                        removeSkillToLearn(skill)
                                                    }}
                                                    className="hover:text-destructive transition-colors"
                                                >
                                                    <X className="h-3.5 w-3.5" />
                                                </button>
                                            </Badge>
                                        ))
                                    ) : (
                                        <span className="text-muted-foreground text-sm">No skills added yet</span>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    <Input
                                        value={newSkillToLearn}
                                        onChange={(e) => setNewSkillToLearn(e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(e, addSkillToLearn)}
                                        placeholder="e.g. React, Machine Learning"
                                        className="flex-1"
                                    />
                                    <Button type="button" variant="outline" onClick={addSkillToLearn}>
                                        <Plus className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>

                            <Button type="submit" className="w-full" disabled={saving}>
                                {saving ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    "Save Skills"
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
