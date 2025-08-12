import { writable, derived } from 'svelte/store';

export interface Assignment {
	id: string;
	title: string;
	description: string;
	instructions: string;
	courseId: string;
	createdById: string;
	competencyId?: string;
	skillId?: string;
	dueDate?: string;
	isPublished: boolean;
	allowLateSubmissions: boolean;
	createdAt: string;
	updatedAt: string;
	course: {
		id: string;
		title: string;
		code: string;
	};
	createdBy: {
		id: string;
		name?: string;
		email: string;
	};
	competency?: {
		id: string;
		code: string;
		title: string;
	};
	skill?: {
		id: string;
		code: string;
		title: string;
	};
	_count?: {
		submissions: number;
	};
}

export interface Submission {
	id: string;
	assignmentId: string;
	studentId: string;
	content: string;
	fileUrls: string[];
	status: 'DRAFT' | 'SUBMITTED' | 'GRADED' | 'RETURNED';
	submittedAt?: string;
	score?: number;
	maxScore?: number;
	feedback?: string;
	gradedAt?: string;
	createdAt: string;
	updatedAt: string;
	assignment: Assignment;
	student: {
		id: string;
		name?: string;
		email: string;
	};
}

export const assignmentsStore = writable<Assignment[]>([]);

export const submissionsStore = writable<Submission[]>([]);

export const selectedAssignmentStore = writable<Assignment | null>(null);

export const assignmentsLoadingStore = writable<boolean>(false);

export const assignmentsErrorStore = writable<string | null>(null);

export const publishedAssignments = derived(assignmentsStore, ($assignments) =>
	$assignments.filter((assignment) => assignment.isPublished)
);

export const draftAssignments = derived(assignmentsStore, ($assignments) =>
	$assignments.filter((assignment) => !assignment.isPublished)
);

export const upcomingAssignments = derived(publishedAssignments, ($assignments) => {
	const now = new Date();
	return $assignments
		.filter((assignment) => {
			if (!assignment.dueDate) return false;
			return new Date(assignment.dueDate) > now;
		})
		.sort((a, b) => {
			if (!a.dueDate || !b.dueDate) return 0;
			return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
		});
});

export const overdueAssignments = derived(publishedAssignments, ($assignments) => {
	const now = new Date();
	return $assignments.filter((assignment) => {
		if (!assignment.dueDate) return false;
		return new Date(assignment.dueDate) < now;
	});
});

export const mySubmissions = derived(submissionsStore, ($submissions) =>
	$submissions.reduce((acc, submission) => {
		acc[submission.assignmentId] = submission;
		return acc;
	}, {} as Record<string, Submission>)
);

export const gradedSubmissions = derived(submissionsStore, ($submissions) =>
	$submissions.filter((submission) => submission.status === 'GRADED')
);

export const assignmentActions = {
	setAssignments: (assignments: Assignment[]) => 
		assignmentsStore.set(assignments),
	
	addAssignment: (assignment: Assignment) => 
		assignmentsStore.update(assignments => [...assignments, assignment]),
	
	updateAssignment: (updatedAssignment: Assignment) =>
		assignmentsStore.update(assignments => 
			assignments.map(assignment => 
				assignment.id === updatedAssignment.id ? updatedAssignment : assignment
			)
		),
	
	removeAssignment: (assignmentId: string) =>
		assignmentsStore.update(assignments => 
			assignments.filter(assignment => assignment.id !== assignmentId)
		),

	setSubmissions: (submissions: Submission[]) => 
		submissionsStore.set(submissions),
	
	addSubmission: (submission: Submission) =>
		submissionsStore.update(submissions => [...submissions, submission]),
	
	updateSubmission: (updatedSubmission: Submission) =>
		submissionsStore.update(submissions => 
			submissions.map(submission => 
				submission.id === updatedSubmission.id ? updatedSubmission : submission
			)
		),
	
	removeSubmission: (submissionId: string) =>
		submissionsStore.update(submissions =>
			submissions.filter(submission => submission.id !== submissionId)
		),

	setSelectedAssignment: (assignment: Assignment | null) => 
		selectedAssignmentStore.set(assignment),
	
	setLoading: (loading: boolean) => 
		assignmentsLoadingStore.set(loading),
	
	setError: (error: string | null) => 
		assignmentsErrorStore.set(error),
	
	clearError: () => 
		assignmentsErrorStore.set(null)
};