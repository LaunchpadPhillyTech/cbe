<script lang="ts">
  import type { PageData, ActionData } from './$types';
  import { enhance } from '$app/forms';
  import { AdminDataTable, AdminModal, AdminStats } from '$lib/components/admin/index.js';
  
  let { data, form }: { data: PageData; form: ActionData } = $props();
  
  let selectedUser = $state<any>(null);
  let showUserModal = $state(false);
  let showDeleteConfirm = $state(false);
  let userToDelete = $state<any>(null);
  let bulkAction = $state('');

  // Statistics for the dashboard
  let userStats = $derived([
    {
      label: 'Total Users',
      value: data.statistics.total,
      icon: '👥',
      color: 'blue' as const
    },
    {
      label: 'Administrators',
      value: data.statistics.admins,
      icon: '🛡️',
      color: 'red' as const
    },
    {
      label: 'Instructors',
      value: data.statistics.instructors,
      icon: '👨‍🏫',
      color: 'purple' as const
    },
    {
      label: 'Students',
      value: data.statistics.students,
      icon: '🎓',
      color: 'green' as const
    }
  ]);

  // Table columns configuration
  let columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'role', label: 'Role', sortable: true, type: 'badge' as const },
    { key: 'createdAt', label: 'Joined', sortable: true, type: 'date' as const },
    { key: 'stats.coursesOwned', label: 'Courses', sortable: true, 
      render: (value: number) => value?.toString() || '0' },
    { key: 'stats.submissions', label: 'Submissions', sortable: true,
      render: (value: number) => value?.toString() || '0' },
    { 
      key: 'actions', 
      label: 'Actions', 
      type: 'actions' as const,
      render: (value: any, row: any) => {
        return `
          <div class="flex space-x-2">
            <button onclick="window.openUserModal('${row.id}')" class="text-blue-600 hover:text-blue-900 text-sm">Edit</button>
            <button onclick="window.confirmDelete('${row.id}')" class="text-red-600 hover:text-red-900 text-sm">Delete</button>
          </div>
        `;
      }
    }
  ];

  // Bulk actions configuration
  let bulkActions = [
    {
      label: 'Make Students',
      action: (selectedIds: string[]) => handleBulkRoleUpdate(selectedIds, 'STUDENT')
    },
    {
      label: 'Make Instructors',
      action: (selectedIds: string[]) => handleBulkRoleUpdate(selectedIds, 'INSTRUCTOR')
    },
    {
      label: 'Make Admins',
      action: (selectedIds: string[]) => handleBulkRoleUpdate(selectedIds, 'ADMIN')
    }
  ];

  function openUserModal(userId: string) {
    selectedUser = data.users.find(u => u.id === userId);
    showUserModal = true;
  }

  function closeUserModal() {
    showUserModal = false;
    selectedUser = null;
  }

  function confirmDelete(userId: string) {
    userToDelete = data.users.find(u => u.id === userId);
    showDeleteConfirm = true;
  }

  function closeDeleteConfirm() {
    showDeleteConfirm = false;
    userToDelete = null;
  }

  function handleBulkRoleUpdate(selectedIds: string[], role: string) {
    // Create a form and submit it
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = '?/bulkUpdateRoles';
    
    selectedIds.forEach(id => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = 'userIds';
      input.value = id;
      form.appendChild(input);
    });
    
    const roleInput = document.createElement('input');
    roleInput.type = 'hidden';
    roleInput.name = 'role';
    roleInput.value = role;
    form.appendChild(roleInput);
    
    document.body.appendChild(form);
    form.submit();
    document.body.removeChild(form);
  }

  // Global functions for the rendered action buttons
  if (typeof window !== 'undefined') {
    (window as any).openUserModal = openUserModal;
    (window as any).confirmDelete = confirmDelete;
  }
</script>

<div class="px-4 py-6 sm:px-0">
  <!-- Header -->
  <div class="mb-8">
    <div class="md:flex md:items-center md:justify-between">
      <div class="min-w-0 flex-1">
        <h1 class="text-3xl font-bold leading-7 text-gray-900 sm:truncate sm:text-4xl sm:tracking-tight">
          User Management
        </h1>
        <p class="mt-1 text-sm text-gray-500">
          Manage platform users, roles, and permissions
        </p>
      </div>
    </div>
  </div>

  <!-- Statistics -->
  <div class="mb-8">
    <AdminStats stats={userStats} columns={4} />
  </div>

  <!-- Success/Error Messages -->
  {#if form?.success}
    <div class="mb-4 bg-green-50 border border-green-200 rounded-md p-4">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div class="ml-3">
          <p class="text-sm font-medium text-green-800">
            {form.message}
          </p>
        </div>
      </div>
    </div>
  {/if}

  {#if form?.error}
    <div class="mb-4 bg-red-50 border border-red-200 rounded-md p-4">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <div class="ml-3">
          <p class="text-sm font-medium text-red-800">
            {form.error}
          </p>
        </div>
      </div>
    </div>
  {/if}

  <!-- Users Table -->
  <AdminDataTable
    data={data.users}
    {columns}
    {bulkActions}
    searchPlaceholder="Search users by name, email, or role..."
    onRowClick={openUserModal}
  />
</div>

<!-- User Edit Modal -->
{#if selectedUser}
  <AdminModal
    isOpen={showUserModal}
    title="Edit User: {selectedUser.name || selectedUser.email}"
    size="md"
    onClose={closeUserModal}
  >
    <form method="POST" action="?/updateUserRole" use:enhance>
      <input type="hidden" name="userId" value={selectedUser.id} />
      
      <div class="space-y-6">
        <!-- User Information -->
        <div>
          <h4 class="text-sm font-medium text-gray-900 mb-4">User Information</h4>
          <div class="grid grid-cols-1 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700">Email</label>
              <p class="mt-1 text-sm text-gray-900">{selectedUser.email}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Name</label>
              <p class="mt-1 text-sm text-gray-900">{selectedUser.name || 'Not provided'}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Joined</label>
              <p class="mt-1 text-sm text-gray-900">{new Date(selectedUser.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        <!-- Role Selection -->
        <div>
          <label for="role" class="block text-sm font-medium text-gray-700">Role</label>
          <select
            id="role"
            name="role"
            value={selectedUser.role}
            class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
          >
            <option value="STUDENT">Student</option>
            <option value="INSTRUCTOR">Instructor</option>
            <option value="ADMIN">Administrator</option>
          </select>
        </div>

        <!-- User Statistics -->
        <div>
          <h4 class="text-sm font-medium text-gray-900 mb-4">Activity Statistics</h4>
          <div class="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span class="text-gray-500">Courses Owned:</span>
              <span class="font-medium">{selectedUser.stats.coursesOwned}</span>
            </div>
            <div>
              <span class="text-gray-500">Course Enrollments:</span>
              <span class="font-medium">{selectedUser.stats.enrollments}</span>
            </div>
            <div>
              <span class="text-gray-500">Assignments Created:</span>
              <span class="font-medium">{selectedUser.stats.assignments}</span>
            </div>
            <div>
              <span class="text-gray-500">Submissions:</span>
              <span class="font-medium">{selectedUser.stats.submissions}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Actions -->
      <div class="mt-6 flex items-center justify-end space-x-3">
        <button
          type="button"
          onclick={closeUserModal}
          class="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Cancel
        </button>
        <button
          type="submit"
          class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Update Role
        </button>
      </div>
    </form>
  </AdminModal>
{/if}

<!-- Delete Confirmation Modal -->
{#if userToDelete}
  <AdminModal
    isOpen={showDeleteConfirm}
    title="Delete User"
    size="sm"
    onClose={closeDeleteConfirm}
  >
    <form method="POST" action="?/deleteUser" use:enhance>
      <input type="hidden" name="userId" value={userToDelete.id} />
      
      <div class="mb-4">
        <p class="text-sm text-gray-900">
          Are you sure you want to delete <strong>{userToDelete.name || userToDelete.email}</strong>? 
          This action cannot be undone and will remove all associated data including courses, assignments, and submissions.
        </p>
      </div>

      <div class="flex items-center justify-end space-x-3">
        <button
          type="button"
          onclick={closeDeleteConfirm}
          class="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Cancel
        </button>
        <button
          type="submit"
          class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
        >
          Delete User
        </button>
      </div>
    </form>
  </AdminModal>
{/if}