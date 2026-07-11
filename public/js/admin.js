// admin.js - Handles Admin Dashboard and Resource Management

// Auth key constants matching utils.js
const ADMIN_TOKEN_KEY = 'examprep_token';
const ADMIN_USER_KEY  = 'examprep_user';

let editModalInstance = null;
let deleteModalInstance = null;
let activeDeleteId = null;

/**
 * Admin-specific API fetch wrapper using the correct token key
 */
async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(endpoint, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  return res.json();
}

document.addEventListener('DOMContentLoaded', () => {
  // Check if admin is logged in
  const userStr = localStorage.getItem(ADMIN_USER_KEY);
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  
  if (!userStr || !token) {
    window.location.href = '../login.html';
    return;
  }
  
  const user = JSON.parse(userStr);
  if (user.role !== 'admin') {
    alert('Access Denied. Admins only.');
    window.location.href = '../student/dashboard.html';
    return;
  }

  // Handle Logout
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      localStorage.removeItem(ADMIN_USER_KEY);
      window.location.href = '../login.html';
    });
  }

  // If on Dashboard
  const statsContainer = document.getElementById('statsContainer');
  if (statsContainer) {
    fetchAdminStats();
  }

  // If on Manage Resources
  const addResourceForm = document.getElementById('addResourceForm');
  if (addResourceForm) {
    initManageResources();
  }
});

async function fetchAdminStats() {
  try {
    const data = await apiFetch('/api/admin/stats');
    if (data.success) {
      document.getElementById('subjectCount').innerText = data.data.subjects;
      document.getElementById('topicCount').innerText = data.data.topics;
      document.getElementById('resourceCount').innerText = data.data.resources;
    }
  } catch (error) {
    showToast('Failed to load stats', 'error');
  }
}

async function initManageResources() {
  const subjectSelect = document.getElementById('subjectSelect');
  const topicSelect = document.getElementById('topicSelect');
  const typeSelect = document.getElementById('type');
  const fileGroup = document.getElementById('fileGroup');
  const urlGroup = document.getElementById('urlGroup');
  const contentGroup = document.getElementById('contentGroup');
  const addResourceForm = document.getElementById('addResourceForm');
  const filterSubject = document.getElementById('filterSubject');

  // Initialize modals
  editModalInstance = new bootstrap.Modal(document.getElementById('editModal'));
  deleteModalInstance = new bootstrap.Modal(document.getElementById('deleteModal'));

  // Toggle URL/File/Content based on type
  typeSelect.addEventListener('change', (e) => {
    const val = e.target.value;
    fileGroup.style.display = 'none';
    urlGroup.style.display = 'none';
    contentGroup.style.display = 'none';
    document.getElementById('resourceFile').removeAttribute('required');
    document.getElementById('resourceUrl').removeAttribute('required');
    document.getElementById('resourceContent').removeAttribute('required');

    if (val === 'video') {
      urlGroup.style.display = 'block';
      document.getElementById('resourceUrl').setAttribute('required', 'true');
    } else if (val === 'short_answer' || val === 'question') {
      contentGroup.style.display = 'block';
      document.getElementById('resourceContent').setAttribute('required', 'true');
    } else if (val === 'book') {
      urlGroup.style.display = 'block';
      document.getElementById('resourceUrl').setAttribute('required', 'true');
    } else {
      // note / paper — file upload
      fileGroup.style.display = 'block';
      document.getElementById('resourceFile').setAttribute('required', 'true');
    }
  });

  // Fetch subjects for dropdown and filters
  try {
    const res = await apiFetch('/api/subjects');
    if (res.success) {
      res.data.forEach(sub => {
        // Form subject select
        const option = document.createElement('option');
        option.value = sub._id;
        option.textContent = sub.name;
        subjectSelect.appendChild(option);

        // Filter subject select
        const filterOpt = document.createElement('option');
        filterOpt.value = sub._id;
        filterOpt.textContent = sub.name;
        filterSubject.appendChild(filterOpt);
      });
    }
  } catch (err) {
    showToast('Failed to load subjects', 'error');
  }

  // Fetch topics when subject changes
  subjectSelect.addEventListener('change', async (e) => {
    topicSelect.innerHTML = '<option value="">Select Topic...</option>';
    const subjectId = e.target.value;
    if (!subjectId) return;

    try {
      const res = await apiFetch(`/api/subjects/${subjectId}`);
      if (res.success && res.data.topics) {
        res.data.topics.forEach(top => {
          const option = document.createElement('option');
          option.value = top._id;
          option.textContent = top.name;
          topicSelect.appendChild(option);
        });
      }
    } catch (err) {
      showToast('Failed to load topics', 'error');
    }
  });

  // Handle Filtration change
  filterSubject.addEventListener('change', () => {
    loadResources();
  });

  // Handle Resource Form creation submission
  addResourceForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = e.target.querySelector("button");
    submitBtn.disabled = true;
    submitBtn.textContent = 'Saving...';

    const type = typeSelect.value;
    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    let response;

    try {
      if (type === 'short_answer' || type === 'question') {
        const bodyContent = {
          subject: subjectSelect.value,
          topic: topicSelect.value,
          title: document.getElementById('title').value,
          type: type,
          content: document.getElementById('resourceContent').value
        };
        response = await fetch('/api/admin/resources', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(bodyContent)
        });
      } else {
        const formData = new FormData();
        formData.append('subject', subjectSelect.value);
        formData.append('topic', topicSelect.value);
        formData.append('title', document.getElementById('title').value);
        formData.append('type', type);

        if (type === 'video' || type === 'book') {
          formData.append('url', document.getElementById('resourceUrl').value);
        } else {
          const file = document.getElementById('resourceFile').files[0];
          if (file) formData.append('file', file);
        }

        response = await fetch('/api/admin/resources', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
          body: formData
        });
      }

      const data = await response.json();
      if (data.success) {
        showToast('Resource added successfully!', 'success');
        addResourceForm.reset();
        // Reset visible groups back to default
        fileGroup.style.display = 'block';
        urlGroup.style.display = 'none';
        contentGroup.style.display = 'none';
        loadResources();
      } else {
        showToast(data.message || 'Failed to save resource', 'error');
      }
    } catch (err) {
      showToast('Error saving resource', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Save Resource';
    }
  });

  // Handle edit modal confirmation
  document.getElementById('saveEditBtn').addEventListener('click', async () => {
    const id = document.getElementById('editId').value;
    const title = document.getElementById('editTitle').value.trim();
    const type = document.getElementById('editType').value;
    const content = document.getElementById('editContent').value.trim();
    const url = document.getElementById('editUrl').value.trim();

    if (!title) {
      showToast('Title is required', 'warning');
      return;
    }

    const payload = { title, type, content, url };

    try {
      const res = await apiFetch(`/api/admin/resources/${id}`, {
        method: 'PUT',
        body: payload
      });

      if (res.success) {
        showToast('Resource updated successfully!', 'success');
        editModalInstance.hide();
        loadResources();
      } else {
        showToast(res.message || 'Failed to update resource', 'error');
      }
    } catch (err) {
      showToast('Network error updating resource', 'error');
    }
  });

  // Handle delete modal confirmation
  document.getElementById('confirmDeleteBtn').addEventListener('click', async () => {
    if (!activeDeleteId) return;

    try {
      const res = await apiFetch(`/api/admin/resources/${activeDeleteId}`, {
        method: 'DELETE'
      });

      if (res.success) {
        showToast('Resource deleted successfully!', 'success');
        deleteModalInstance.hide();
        loadResources();
      } else {
        showToast(res.message || 'Failed to delete resource', 'error');
      }
    } catch (err) {
      showToast('Network error deleting resource', 'error');
    }
  });

  // Load resources initially
  loadResources();
}

async function loadResources() {
  const container = document.getElementById('resourceTableWrapper');
  const subjectFilter = document.getElementById('filterSubject').value;

  let queryUrl = '/api/admin/resources';
  if (subjectFilter) {
    queryUrl += `?subject=${subjectFilter}`;
  }

  try {
    const res = await apiFetch(queryUrl);
    if (!res.success) {
      container.innerHTML = `<div class="alert alert-danger">Error: ${res.message}</div>`;
      return;
    }

    const resources = res.data;
    if (!resources || resources.length === 0) {
      container.innerHTML = `<p class="text-center text-secondary py-4"><i class="bi bi-info-circle me-1"></i>No resources found.</p>`;
      return;
    }

    let html = `
      <div class="table-responsive">
        <table class="table table-dark table-striped table-hover table-dark-custom">
          <thead>
            <tr>
              <th>Title</th>
              <th>Subject</th>
              <th>Topic</th>
              <th>Type</th>
              <th>Context Details</th>
              <th class="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
    `;

    resources.forEach(item => {
      const subjectName = item.subject ? item.subject.name : 'Unknown';
      const topicName = item.topic ? item.topic.name : 'Unknown';
      
      const typeLabels = {
        note: 'Lecture Notes',
        paper: 'Previous Paper',
        video: 'YouTube Video',
        short_answer: '2-Mark Q',
        question: 'Important Q',
        long_answer: 'Long Answer',
        book: 'Book Reference'
      };

      const typeLabel = typeLabels[item.type] || item.type;
      
      // Determine context preview
      let contextPreview = '';
      if (item.fileUrl) {
        contextPreview = `<a href="${item.fileUrl}" target="_blank" class="text-info"><i class="bi bi-file-pdf me-1"></i>View PDF</a>`;
      } else if (item.url) {
        contextPreview = `<a href="${item.url}" target="_blank" class="text-warning text-truncate d-inline-block" style="max-width:180px;"><i class="bi bi-link-45deg me-1"></i>${item.url}</a>`;
      } else if (item.content) {
        const text = escapeHtml(item.content);
        contextPreview = `<span class="text-truncate d-inline-block text-secondary" style="max-width:200px;" title="${text}">${text}</span>`;
      } else {
        contextPreview = `<span class="text-muted">-</span>`;
      }

      // Convert details to string safely
      const detailsJson = JSON.stringify(item).replace(/"/g, '&quot;');

      html += `
        <tr>
          <td><strong class="text-white">${escapeHtml(item.title)}</strong></td>
          <td>${escapeHtml(subjectName)}</td>
          <td>${escapeHtml(topicName)}</td>
          <td><span class="badge-type type-${item.type}">${escapeHtml(typeLabel)}</span></td>
          <td>${contextPreview}</td>
          <td class="text-end">
            <button class="btn btn-edit me-1" onclick="openEditModal('${item._id}', '${escapeHtml(item.title)}', '${item.type}', '${escapeHtml(item.content || "")}', '${escapeHtml(item.url || "")}')">
              <i class="bi bi-pencil-fill"></i>
            </button>
            <button class="btn btn-del" onclick="openDeleteModal('${item._id}', '${escapeHtml(item.title)}')">
              <i class="bi bi-trash-fill"></i>
            </button>
          </td>
        </tr>
      `;
    });

    html += `
          </tbody>
        </table>
      </div>
    `;

    container.innerHTML = html;
  } catch (err) {
    container.innerHTML = `<div class="alert alert-danger">Failed to connect to resources API.</div>`;
  }
}

// Global modal helpers
window.openEditModal = function(id, title, type, content, url) {
  document.getElementById('editId').value = id;
  document.getElementById('editTitle').value = title;
  document.getElementById('editType').value = type;
  document.getElementById('editContent').value = content;
  document.getElementById('editUrl').value = url;
  
  if (editModalInstance) {
    editModalInstance.show();
  }
};

window.openDeleteModal = function(id, title) {
  activeDeleteId = id;
  document.getElementById('deleteModalBody').innerHTML = `Are you sure you want to delete <strong>${escapeHtml(title)}</strong>? This action cannot be undone.`;
  if (deleteModalInstance) {
    deleteModalInstance.show();
  }
};
