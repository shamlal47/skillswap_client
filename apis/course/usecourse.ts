import { CourseData, createCourse, deleteCourse, getCoursebyId, getCourses, matchedCourse, matchfetch, updateCourse } from "./course.api";

export const useCourse = () => {
    const getcourses = async () => {
        const response = await getCourses();
        return response;
    }
    const createcourse = async (data: CourseData) => {
        const response = await createCourse(data);
        return response;
    }
    const getcoursebyid = async (id: string) => {
        const response = await getCoursebyId(id);
        return response;
    }
    const updatecourse = async (id: string, data: CourseData) => {
        const response = await updateCourse(id, data);
        return response;
    }
    const deletecourse = async (id: string) => {
        const response = await deleteCourse(id);
        return response;
    }
    const matchedcourse = async () => {
        const response = await matchedCourse();
        return response;
    }
    const matchFetch = async () => {
        const response = await matchfetch();
        return response;
    }
    return { getcourses, createcourse, getcoursebyid, updatecourse, deletecourse, matchedcourse, matchFetch };
}