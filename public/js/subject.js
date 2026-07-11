/**
 * Subject Details Page Logic
 * 
 * Extracts subject query parameter ID from location url.
 * Retrieves subject detailed JSON information and list of topics.
 * Renders lists dynamically on the screen.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Protect authenticated route state
  if (!requireAuth()) return;

  // Extract Subject ID from query param
  const urlParams = new URLSearchParams(window.location.search);
  const subjectId = urlParams.get('id');

  if (!subjectId) {
    showToast('Invalid Subject ID. Redirecting to dashboard...', 'error');
    setTimeout(() => {
      window.location.href = '/student/dashboard.html';
    }, 1500);
    return;
  }

  // Bind Logout & Side Navigation
  initHeaderAndSidebar();

  // Load subject dataset
  loadSubjectDetails(subjectId);
});

// ---------------------
// Initialize Header and Navigation Links
// ---------------------

function initHeaderAndSidebar() {
  const user = getUser();
  if (user) {
    if (getEl('navbarAvatar')) getEl('navbarAvatar').textContent = getInitials(user.name);
    if (getEl('navbarName')) getEl('navbarName').textContent = escapeHtml(user.name);
  }

  const logoutBtn = getEl('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
  }

  // Double trigger small screen sidebar panels toggles
  const toggleBtn = getEl('toggleSidebar');
  const sidebar = getEl('sidebarContainer');
  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('active');
    });
  }

  // Load subjects dynamically in sidebar
  loadSidebarSubjects();
}

async function loadSidebarSubjects() {
  const sidebarList = getEl('sidebarSubjectsList');
  if (!sidebarList) return;

  try {
    const response = await apiRequest('/subjects');
    if (response.success) {
      sidebarList.innerHTML = '';
      response.data.forEach((subj) => {
        // Extract Subject ID from URL to match active states
        const urlParams = new URLSearchParams(window.location.search);
        const currentSubId = urlParams.get('id');
        const isActive = subj._id === currentSubId ? 'active' : '';

        sidebarList.innerHTML += `
          <li class="nav-item">
            <a href="/student/subject.html?id=${subj._id}" class="nav-link font-small ${isActive}">
              <i class="bi ${escapeHtml(subj.icon || 'bi-journal')}"></i>
              <span style="font-size: 0.8rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(subj.name)}</span>
            </a>
          </li>
        `;
      });
    }
  } catch (error) {
    console.error('Error loading sidebar subjects:', error);
  }
}

// ---------------------
// Load Subject Details
// ---------------------

async function loadSubjectDetails(subjectId) {
  const loader = getEl('subjectLoader');
  const container = getEl('subjectContent');

  try {
    const response = await apiRequest(`/subjects/${subjectId}`);

    if (loader) loader.style.display = 'none';

    if (response.success) {
      const { subject, topics } = response.data;

      // Populate layout text fields
      getEl('subjectCode').textContent = escapeHtml(subject.code);
      getEl('subjectName').textContent = escapeHtml(subject.name);
      getEl('subjectDescription').textContent = escapeHtml(subject.description);

      // Populate statistics labels
      getEl('statTopics').textContent = topics.length;

      // Populate list of topics
      renderTopicsList(topics);

      // Bind global question bank URL
      const qbBtn = getEl('overviewQuestionBankBtn');
      if (qbBtn) qbBtn.href = `/student/question-bank.html?subject=${subject._id}`;

      if (container) container.style.display = 'block';
    } else {
      showToast(response.message || 'Failed to load subject metadata.', 'error');
    }
  } catch (error) {
    console.error('Error loading subject details:', error);
    if (loader) loader.style.display = 'none';
  }
}

/**
 * Renders topic objects list
 * @param {Array} topics 
 */
function renderTopicsList(topics) {
  const container = getEl('topicsContainer');
  if (!container) return;

  container.innerHTML = '';

  if (topics.length === 0) {
    container.innerHTML = `
      <div class="text-center py-5 text-muted-custom border border-custom rounded">
        <i class="bi bi-file-earmark-lock2 fs-2 d-block mb-2"></i>
        <span>No topics pre-computed for this ECE course syllabus.</span>
      </div>
    `;
    return;
  }

  topics.forEach((topic, index) => {
    container.innerHTML += `
      <div class="topic-list-card p-3 d-flex align-items-center justify-content-between" onclick="window.location.href='/student/topic.html?id=${topic._id}'">
        <div class="d-flex align-items-center gap-3">
          <div class="topic-number">${index + 1}</div>
          <div>
            <h3 class="h6 mb-1 text-white font-display">${escapeHtml(topic.name)}</h3>
            <p class="mb-0 text-muted-custom font-small" style="font-size: 0.85rem;">${escapeHtml(topic.description || 'View resource notes and practice quizzes.')}</p>
          </div>
        </div>
        <div class="text-primary-custom">
          <i class="bi bi-arrow-right fs-5"></i>
        </div>
      </div>
    `;
  });
}
