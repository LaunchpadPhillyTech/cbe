import { writable, derived } from 'svelte/store';

export interface Course {
	id: string;
	title: string;
	description?: string;
	code: string;
	instructorId: string;
	isActive: boolean;
	createdAt: string;
	updatedAt: string;
	instructor: {
		id: string;
		name?: string;
		email: string;
	};
	_count?: {
		enrollments: number;
		assignments: number;
	};
}

export interface CourseEnrollment {
	id: string;
	courseId: string;
	studentId: string;
	enrolledAt: string;
	course: Course;
}

export const coursesStore = writable<Course[]>([]);

export const enrollmentsStore = writable<CourseEnrollment[]>([]);

export const selectedCourseStore = writable<Course | null>(null);

export const coursesLoadingStore = writable<boolean>(false);

export const coursesErrorStore = writable<string | null>(null);

export const enrolledCourses = derived(enrollmentsStore, ($enrollments) =>
	$enrollments.map((enrollment) => enrollment.course)
);

export const activeCourses = derived(coursesStore, ($courses) =>
	$courses.filter((course) => course.isActive)
);

export const courseActions = {
	setCourses: (courses: Course[]) => coursesStore.set(courses),
	
	addCourse: (course: Course) => 
		coursesStore.update(courses => [...courses, course]),
	
	updateCourse: (updatedCourse: Course) =>
		coursesStore.update(courses => 
			courses.map(course => 
				course.id === updatedCourse.id ? updatedCourse : course
			)
		),
	
	removeCourse: (courseId: string) =>
		coursesStore.update(courses => 
			courses.filter(course => course.id !== courseId)
		),

	setEnrollments: (enrollments: CourseEnrollment[]) => 
		enrollmentsStore.set(enrollments),
	
	addEnrollment: (enrollment: CourseEnrollment) =>
		enrollmentsStore.update(enrollments => [...enrollments, enrollment]),
	
	removeEnrollment: (courseId: string, studentId: string) =>
		enrollmentsStore.update(enrollments =>
			enrollments.filter(e => !(e.courseId === courseId && e.studentId === studentId))
		),

	setSelectedCourse: (course: Course | null) => 
		selectedCourseStore.set(course),
	
	setLoading: (loading: boolean) => 
		coursesLoadingStore.set(loading),
	
	setError: (error: string | null) => 
		coursesErrorStore.set(error),
	
	clearError: () => 
		coursesErrorStore.set(null)
};