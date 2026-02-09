import axiosInstance from "@/lib/axios";

export interface CourseData {
    user: string;
    title: string;
    description: string;
    demovideo: string;
    reviews: string[];
    starRating: number;
    duration: string;
    category: string;
    requiredSkill: string;
    thumbnail?: string;
}

export const getCourses = async () => {
    return await axiosInstance.get('api/courses')
}

export const createCourse = async (courseData: FormData | CourseData) => {
    const isFormData = courseData instanceof FormData;
    return await axiosInstance.post('api/courses', courseData, {
        headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {}
    })
}

export const getCoursebyId = async (id: string) => {
    return await axiosInstance.get(`api/courses/${id}`)
}

export const updateCourse = async (id: string, courseData: CourseData) => {
    return await axiosInstance.put(`api/courses/${id}`, courseData)
}

export const deleteCourse = async (id: string) => {
    return await axiosInstance.delete(`api/courses/${id}`)
}

export const matchedCourse = async () => {
    return await axiosInstance.get(`api/courses/matches`)
}

export const matchfetch = async () => {
    return await axiosInstance.get(`api/courses/find-matches`)
}