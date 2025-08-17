<script lang="ts">
  import { enhance } from '$app/forms';
  import Modal from '$lib/components/Modal.svelte';
  
  interface ActionData {
    success?: boolean;
    message?: string;
    error?: string;
    preferences?: {
      emailNotifications: boolean;
      assignmentReminders: boolean;
      gradeNotifications: boolean;
      courseUpdates: boolean;
    };
  }

  interface User {
    id: string;
    name: string | null;
    email: string;
    role: 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';
    createdAt: string | Date;
    updatedAt: string | Date;
  }

  interface Preferences {
    emailNotifications: boolean;
    assignmentReminders: boolean;
    gradeNotifications: boolean;
    courseUpdates: boolean;
  }

  interface Stats {
    totalCourses?: number;
    totalAssignments?: number;
    averageScore?: number;
    totalSubmissions?: number;
    recentGrades?: Array<{
      assignment: { title: string };
      score: number | null;
      maxScore: number | null;
      gradedAt: string | Date | null;
    }>;
  }

  interface Props {
    user: User;
    preferences: Preferences;
    stats?: Stats;
    form?: ActionData;
    baseUrl: string;
  }

  let { user, preferences, stats, form, baseUrl }: Props = $props();

  // Form states
  let showPasswordModal = $state(false);
  let showDeleteModal = $state(false);
  let isSubmitting = $state(false);

  // Profile form
  let profileName = $state(user.name || '');
  let profileBio = $state('');

  // Preferences
  let emailNotifications = $state(preferences.emailNotifications);
  let assignmentReminders = $state(preferences.assignmentReminders);
  let gradeNotifications = $state(preferences.gradeNotifications);
  let courseUpdates = $state(preferences.courseUpdates);

  // Password form
  let currentPassword = $state('');
  let newPassword = $state('');
  let confirmPassword = $state('');

  // Delete account form
  let confirmEmail = $state('');
  let deleteConfirmPassword = $state('');

  function formatDate(date: string | Date | null) {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  }

  function getScoreColor(score: number, maxScore: number) {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 80) return 'text-blue-600';
    if (percentage >= 70) return 'text-yellow-600';
    return 'text-red-600';
  }

  function handleFormSubmit(action: string) {
    return ({ formData, submitter, action: actionUrl, cancel, formElement, controller }: any) => {
      isSubmitting = true;
      return async ({ result, update }: any) => {
        isSubmitting = false;
        if (result.type === 'success') {
          await update();
          if (action === 'changePassword') {
            showPasswordModal = false;
            currentPassword = '';
            newPassword = '';
            confirmPassword = '';
          } else if (action === 'deleteAccount') {
            showDeleteModal = false;
            confirmEmail = '';
            deleteConfirmPassword = '';
          }
        }
      };
    };
  }

  function getRoleLabel(role: string) {
    switch (role) {
      case 'STUDENT': return 'Student';
      case 'INSTRUCTOR': return 'Instructor';
      case 'ADMIN': return 'Administrator';
      default: return role;
    }
  }

  // Update preferences from form data if available
  if (form?.preferences) {
    emailNotifications = form.preferences.emailNotifications;
    assignmentReminders = form.preferences.assignmentReminders;
    gradeNotifications = form.preferences.gradeNotifications;
    courseUpdates = form.preferences.courseUpdates;
  }
</script>

<div class="min-h-screen bg-gray-50">
  <!-- Header -->
  <div class="bg-white shadow-sm border-b">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="py-6">
        <nav class="flex items-center space-x-2 text-sm text-gray-600 mb-4">
          <a href={baseUrl} class="hover:text-blue-600">Dashboard</a>
          <span>/</span>
          <span class="text-gray-900">Account Settings</span>
        </nav>

        <div>
          <h1 class="text-2xl font-bold text-gray-900">Account Settings</h1>
          <p class="text-sm text-gray-600 mt-1">
            Manage your profile, preferences, and account security
          </p>
        </div>
      </div>
    </div>
  </div>

  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Success/Error Messages -->
    {#if form?.success}
      <div class="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
        <div class="flex">
          <svg class="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
          </svg>
          <p class="ml-3 text-sm text-green-800">{form.message}</p>
        </div>
      </div>
    {/if}

    {#if form?.error}
      <div class="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
        <div class="flex">
          <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
          </svg>
          <p class="ml-3 text-sm text-red-800">{form.error}</p>
        </div>
      </div>
    {/if}

    <div class="space-y-8">
      <!-- Profile Overview -->
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-6">Profile Overview</h2>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Profile Info -->
          <div>
            <div class="flex items-center space-x-4 mb-4">
              <div class="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center">
                <span class="text-2xl font-bold text-white">
                  {user.name?.charAt(0)?.toUpperCase() || user.role.charAt(0)}
                </span>
              </div>
              <div>
                <h3 class="text-lg font-medium text-gray-900">{user.name || getRoleLabel(user.role)}</h3>
                <p class="text-sm text-gray-600">{user.email}</p>
                <p class="text-xs text-gray-500">Role: {getRoleLabel(user.role)}</p>
              </div>
            </div>
            
            <div class="text-sm text-gray-600 space-y-1">
              <p>Member since: {formatDate(user.createdAt)}</p>
              <p>Last updated: {formatDate(user.updatedAt)}</p>
            </div>
          </div>

          <!-- Statistics -->
          {#if stats}
            <div class="grid grid-cols-2 gap-4">
              {#if stats.totalCourses !== undefined}
                <div class="bg-blue-50 rounded-lg p-4 text-center">
                  <p class="text-2xl font-bold text-blue-600">{stats.totalCourses}</p>
                  <p class="text-xs text-blue-700">{user.role === 'STUDENT' ? 'Enrolled' : 'Created'} Courses</p>
                </div>
              {/if}
              {#if stats.totalAssignments !== undefined}
                <div class="bg-green-50 rounded-lg p-4 text-center">
                  <p class="text-2xl font-bold text-green-600">{stats.totalAssignments}</p>
                  <p class="text-xs text-green-700">{user.role === 'STUDENT' ? 'Completed' : 'Created'}</p>
                </div>
              {/if}
              {#if stats.averageScore !== undefined}
                <div class="bg-purple-50 rounded-lg p-4 text-center">
                  <p class="text-2xl font-bold text-purple-600">{stats.averageScore}%</p>
                  <p class="text-xs text-purple-700">Average Score</p>
                </div>
              {/if}
              {#if stats.recentGrades}
                <div class="bg-orange-50 rounded-lg p-4 text-center">
                  <p class="text-2xl font-bold text-orange-600">{stats.recentGrades.length}</p>
                  <p class="text-xs text-orange-700">Recent Grades</p>
                </div>
              {/if}
            </div>
          {/if}
        </div>
      </div>

      <!-- Edit Profile -->
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-6">Edit Profile</h2>
        
        <form method="POST" action="?/updateProfile" use:enhance={handleFormSubmit('updateProfile')}>
          <div class="space-y-4">
            <div>
              <label for="name" class="block text-sm font-medium text-gray-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                bind:value={profileName}
                class="w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            
            <div>
              <label for="bio" class="block text-sm font-medium text-gray-700 mb-1">
                Bio (Optional)
              </label>
              <textarea
                id="bio"
                name="bio"
                rows="3"
                bind:value={profileBio}
                placeholder="Tell us a bit about yourself..."
                class="w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
              ></textarea>
            </div>
          </div>

          <div class="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>

      <!-- Notification Preferences -->
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-6">Notification Preferences</h2>
        
        <form method="POST" action="?/updatePreferences" use:enhance={handleFormSubmit('updatePreferences')}>
          <div class="space-y-4">
            <div class="flex items-center">
              <input
                type="checkbox"
                id="emailNotifications"
                name="emailNotifications"
                bind:checked={emailNotifications}
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label for="emailNotifications" class="ml-3 text-sm text-gray-700">
                <span class="font-medium">Email Notifications</span>
                <br />
                <span class="text-gray-500">Receive email notifications for important updates</span>
              </label>
            </div>

            <div class="flex items-center">
              <input
                type="checkbox"
                id="assignmentReminders"
                name="assignmentReminders"
                bind:checked={assignmentReminders}
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label for="assignmentReminders" class="ml-3 text-sm text-gray-700">
                <span class="font-medium">Assignment Reminders</span>
                <br />
                <span class="text-gray-500">Get reminded about {user.role === 'STUDENT' ? 'upcoming assignment due dates' : 'assignment deadlines and submissions'}</span>
              </label>
            </div>

            <div class="flex items-center">
              <input
                type="checkbox"
                id="gradeNotifications"
                name="gradeNotifications"
                bind:checked={gradeNotifications}
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label for="gradeNotifications" class="ml-3 text-sm text-gray-700">
                <span class="font-medium">Grade Notifications</span>
                <br />
                <span class="text-gray-500">Be notified when {user.role === 'STUDENT' ? 'assignments are graded' : 'you grade assignments'}</span>
              </label>
            </div>

            <div class="flex items-center">
              <input
                type="checkbox"
                id="courseUpdates"
                name="courseUpdates"
                bind:checked={courseUpdates}
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label for="courseUpdates" class="ml-3 text-sm text-gray-700">
                <span class="font-medium">Course Updates</span>
                <br />
                <span class="text-gray-500">Receive updates about course content and announcements</span>
              </label>
            </div>
          </div>

          <div class="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save Preferences'}
            </button>
          </div>
        </form>
      </div>

      <!-- Recent Grades (Student Only) -->
      {#if user.role === 'STUDENT' && stats?.recentGrades && stats.recentGrades.length > 0}
        <div class="bg-white rounded-lg shadow-sm border p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-6">Recent Grades</h2>
          
          <div class="space-y-3">
            {#each stats.recentGrades as grade}
              <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p class="text-sm font-medium text-gray-900">{grade.assignment.title}</p>
                  <p class="text-xs text-gray-500">Graded on {formatDate(grade.gradedAt!)}</p>
                </div>
                <div class="text-right">
                  <p class="text-sm font-medium {getScoreColor(grade.score!, grade.maxScore!)}">
                    {grade.score}/{grade.maxScore}
                  </p>
                  <p class="text-xs text-gray-500">
                    {Math.round((grade.score! / grade.maxScore!) * 100)}%
                  </p>
                </div>
              </div>
            {/each}
          </div>
        </div>
      {/if}

      <!-- Security Settings -->
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-6">Security Settings</h2>
        
        <div class="space-y-4">
          <div class="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h3 class="text-sm font-medium text-gray-900">Password</h3>
              <p class="text-sm text-gray-500">Last updated: {formatDate(user.updatedAt)}</p>
            </div>
            <button
              onclick={() => showPasswordModal = true}
              class="px-3 py-2 text-sm font-medium text-blue-600 hover:text-blue-800"
            >
              Change Password
            </button>
          </div>

          <div class="flex items-center justify-between p-4 border border-red-200 rounded-lg bg-red-50">
            <div>
              <h3 class="text-sm font-medium text-red-900">Delete Account</h3>
              <p class="text-sm text-red-700">Permanently delete your account and all associated data</p>
            </div>
            <button
              onclick={() => showDeleteModal = true}
              class="px-3 py-2 text-sm font-medium text-red-600 hover:text-red-800"
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Change Password Modal -->
<Modal show={showPasswordModal} title="Change Password" onclose={() => showPasswordModal = false}>
  <form method="POST" action="?/changePassword" use:enhance={handleFormSubmit('changePassword')}>
    <div class="space-y-4">
      <div>
        <label for="currentPassword" class="block text-sm font-medium text-gray-700 mb-1">
          Current Password
        </label>
        <input
          type="password"
          id="currentPassword"
          name="currentPassword"
          bind:value={currentPassword}
          class="w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
          required
        />
      </div>

      <div>
        <label for="newPassword" class="block text-sm font-medium text-gray-700 mb-1">
          New Password
        </label>
        <input
          type="password"
          id="newPassword"
          name="newPassword"
          bind:value={newPassword}
          class="w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
          required
        />
      </div>

      <div>
        <label for="confirmPassword" class="block text-sm font-medium text-gray-700 mb-1">
          Confirm New Password
        </label>
        <input
          type="password"
          id="confirmPassword"
          name="confirmPassword"
          bind:value={confirmPassword}
          class="w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
          required
        />
      </div>
    </div>

    <div class="flex space-x-3 pt-6">
      <button
        type="button"
        onclick={() => showPasswordModal = false}
        class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 bg-white rounded-md hover:bg-gray-50"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={isSubmitting}
        class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
      >
        {isSubmitting ? 'Changing...' : 'Change Password'}
      </button>
    </div>
  </form>
</Modal>

<!-- Delete Account Modal -->
<Modal show={showDeleteModal} title="Delete Account" onclose={() => showDeleteModal = false}>
  <div class="space-y-4">
    <div class="bg-red-50 border border-red-200 rounded-lg p-4">
      <div class="flex">
        <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
        </svg>
        <div class="ml-3">
          <h3 class="text-sm font-medium text-red-800">
            This action cannot be undone
          </h3>
          <p class="text-sm text-red-700 mt-1">
            Deleting your account will permanently remove all your data, including course {user.role === 'STUDENT' ? 'enrollments, submissions, and grades' : 'creations, assignments, and student data'}. This action cannot be reversed.
          </p>
        </div>
      </div>
    </div>

    <form method="POST" action="?/deleteAccount" use:enhance={handleFormSubmit('deleteAccount')}>
      <div class="space-y-4">
        <div>
          <label for="confirmEmail" class="block text-sm font-medium text-gray-700 mb-1">
            Confirm your email address
          </label>
          <input
            type="email"
            id="confirmEmail"
            name="confirmEmail"
            bind:value={confirmEmail}
            placeholder={user.email}
            class="w-full rounded-md border-gray-300 shadow-sm focus:ring-red-500 focus:border-red-500"
            required
          />
        </div>

        <div>
          <label for="confirmPasswordDelete" class="block text-sm font-medium text-gray-700 mb-1">
            Confirm your password
          </label>
          <input
            type="password"
            id="confirmPasswordDelete"
            name="confirmPassword"
            bind:value={deleteConfirmPassword}
            class="w-full rounded-md border-gray-300 shadow-sm focus:ring-red-500 focus:border-red-500"
            required
          />
        </div>
      </div>

      <div class="flex space-x-3 pt-6">
        <button
          type="button"
          onclick={() => showDeleteModal = false}
          class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 bg-white rounded-md hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          class="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
        >
          {isSubmitting ? 'Deleting...' : 'Delete Account'}
        </button>
      </div>
    </form>
  </div>
</Modal>