"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { createCourse } from "@/apis/course/course.api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Loader2, CheckCircle2, Upload, ImageIcon } from "lucide-react"
import { toast } from "sonner"

const steps = [
    { id: 1, title: "Basic Info" },
    { id: 2, title: "Details" },
    { id: 3, title: "Media" },
    { id: 4, title: "Review" }
]

export default function CreateCoursePage() {
    const router = useRouter()
    const [currentStep, setCurrentStep] = useState(1)
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        title: "",
        category: "",
        description: "",
        duration: "",
        requiredSkill: "",
        demovideo: null as File | null,
        thumbnail: null as File | null
    })
    const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null)

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            setFormData({ ...formData, demovideo: e.target.files[0] })
        }
    }

    const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            setFormData({ ...formData, thumbnail: file })
            // Create preview
            const reader = new FileReader()
            reader.onloadend = () => {
                setThumbnailPreview(reader.result as string)
            }
            reader.readAsDataURL(file)
        }
    }

    const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, 4))
    const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1))

    const handleSubmit = async () => {
        if (!formData.demovideo) {
            toast.error("Please upload a demo video")
            return
        }

        setLoading(true)
        const data = new FormData()
        data.append("title", formData.title)
        data.append("category", formData.category)
        data.append("description", formData.description)
        data.append("duration", formData.duration)
        data.append("requiredSkill", formData.requiredSkill)
        data.append("demovideo", formData.demovideo)

        // Add thumbnail if uploaded
        if (formData.thumbnail) {
            data.append("thumbnail", formData.thumbnail)
        }

        try {
            await createCourse(data)
            toast.success("Course Created Successfully!")
            router.push("/dashboard/courses")
        } catch (error) {
            toast.error("Failed to create course")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-3xl mx-auto p-6">
            <h1 className="text-3xl font-bold mb-8">Create New Course</h1>

            {/* Steps Indicator */}
            <div className="flex justify-between mb-8 relative">
                <div className="absolute top-1/2 left-0 right-0 h-1 bg-muted -z-10 -translate-y-1/2" />
                {steps.map((step) => (
                    <div key={step.id} className="flex flex-col items-center gap-2 bg-background z-10 px-2">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${currentStep >= step.id
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-muted text-muted-foreground border-muted"
                            }`}>
                            {currentStep > step.id ? <CheckCircle2 className="w-6 h-6" /> : step.id}
                        </div>
                        <span className={`text-sm font-medium ${currentStep >= step.id ? "text-primary" : "text-muted-foreground"}`}>
                            {step.title}
                        </span>
                    </div>
                ))}
            </div>

            <Card className="mt-8">
                <CardHeader>
                    <CardTitle>{steps[currentStep - 1].title}</CardTitle>
                    <CardDescription>Step {currentStep} of 4</CardDescription>
                </CardHeader>
                <CardContent>
                    {currentStep === 1 && (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="title">Course Title</Label>
                                <Input
                                    id="title"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="e.g. Master React in 30 Days"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="category">Category</Label>
                                <Input
                                    id="category"
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    placeholder="e.g. Programming"
                                />
                            </div>
                        </div>
                    )}

                    {currentStep === 2 && (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Describe what students will learn..."
                                    rows={4}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="duration">Duration</Label>
                                    <Input
                                        id="duration"
                                        name="duration"
                                        value={formData.duration}
                                        onChange={handleChange}
                                        placeholder="e.g. 10 hours"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="requiredSkill">Required Skill (for matching)</Label>
                                    <Input
                                        id="requiredSkill"
                                        name="requiredSkill"
                                        value={formData.requiredSkill}
                                        onChange={handleChange}
                                        placeholder="Skill needed to take this course"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {currentStep === 3 && (
                        <div className="space-y-6">
                            {/* Thumbnail Upload */}
                            <div className="space-y-2">
                                <Label>Course Thumbnail (Image)</Label>
                                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:bg-muted/50 transition-colors">
                                    {thumbnailPreview ? (
                                        <div className="relative w-full h-40 mb-4">
                                            <Image
                                                src={thumbnailPreview}
                                                alt="Thumbnail preview"
                                                fill
                                                className="object-cover rounded-lg"
                                            />
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center gap-2 py-4">
                                            <ImageIcon className="w-10 h-10 text-muted-foreground" />
                                            <p className="text-sm text-muted-foreground">Upload course thumbnail</p>
                                        </div>
                                    )}
                                    <Input
                                        id="thumbnail"
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleThumbnailChange}
                                    />
                                    <Button variant="secondary" size="sm" onClick={() => document.getElementById('thumbnail')?.click()}>
                                        {thumbnailPreview ? "Change Thumbnail" : "Select Image"}
                                    </Button>
                                </div>
                            </div>

                            {/* Video Upload */}
                            <div className="space-y-2">
                                <Label>Demo Video</Label>
                                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center hover:bg-muted/50 transition-colors">
                                    <div className="flex flex-col items-center gap-4">
                                        <Upload className="w-12 h-12 text-muted-foreground" />
                                        <div className="space-y-2">
                                            <h3 className="font-semibold text-lg">Upload Demo Video</h3>
                                            <p className="text-sm text-muted-foreground">Drag and drop or click to upload</p>
                                        </div>
                                        <Input
                                            id="video"
                                            type="file"
                                            accept="video/*"
                                            className="hidden"
                                            onChange={handleVideoChange}
                                        />
                                        <Button variant="secondary" onClick={() => document.getElementById('video')?.click()}>
                                            Select Video
                                        </Button>
                                        {formData.demovideo && (
                                            <p className="text-sm text-primary font-medium">Selected: {formData.demovideo.name}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {currentStep === 4 && (
                        <div className="space-y-4">
                            <h3 className="font-semibold text-lg border-b pb-2">Review Course Details</h3>

                            {/* Thumbnail Preview */}
                            {thumbnailPreview && (
                                <div className="relative w-full h-32 rounded-lg overflow-hidden mb-4">
                                    <Image
                                        src={thumbnailPreview}
                                        alt="Thumbnail"
                                        fill
                                        className="object-cover"
                                    />
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="text-muted-foreground block">Title</span>
                                    <span className="font-medium">{formData.title}</span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground block">Category</span>
                                    <span className="font-medium">{formData.category}</span>
                                </div>
                                <div className="col-span-2">
                                    <span className="text-muted-foreground block">Description</span>
                                    <span className="font-medium">{formData.description}</span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground block">Duration</span>
                                    <span className="font-medium">{formData.duration}</span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground block">Required Skill</span>
                                    <span className="font-medium text-primary">{formData.requiredSkill}</span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground block">Video</span>
                                    <span className="font-medium">{formData.demovideo?.name || "No video selected"}</span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground block">Thumbnail</span>
                                    <span className="font-medium">{formData.thumbnail?.name || "No thumbnail"}</span>
                                </div>
                            </div>
                        </div>
                    )}
                </CardContent>
                <CardFooter className="flex justify-between">
                    <Button variant="outline" onClick={prevStep} disabled={currentStep === 1}>
                        Previous
                    </Button>
                    {currentStep < 4 ? (
                        <Button onClick={nextStep}>Next Step</Button>
                    ) : (
                        <Button onClick={handleSubmit} disabled={loading}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Create Course
                        </Button>
                    )}
                </CardFooter>
            </Card>
        </div>
    )
}
