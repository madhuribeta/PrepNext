/**
 * Student Dashboard Controller
 * 
 * Fetches and renders subjects lists.
 * Interfaces with global search API and dynamically updates UI panels.
 * Handles sidebar toggling and profile avatar generation.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Guard logged-in state
  if (!requireAuth()) return;

  // Initialize Header profile UI
  initProfileUI();

  // Load ECE Subjects
  loadSubjects();

  // Bind Sidebar Toggle for smaller screens
  const toggleBtn = getEl('toggleSidebar');
  const sidebar = getEl('sidebarContainer');
  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('active');
    });
  }

  // Bind Logout
  const logoutBtn = getEl('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
  }

  // Bind Search events
  initSearch();

  // Render current date string
  const dateEl = getEl('currentDateStr');
  if (dateEl) {
    const today = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateEl.textContent = today.toLocaleDateString('en-US', options);
  }
});

// ---------------------
// Profile User UI Loader
// ---------------------

function initProfileUI() {
  const user = getUser();
  if (!user) return;

  // Set avatar initials
  const avatarEl = getEl('navbarAvatar');
  if (avatarEl) {
    avatarEl.textContent = getInitials(user.name);
  }

  // Set username in header
  const nameEl = getEl('navbarName');
  if (nameEl) {
    nameEl.textContent = escapeHtml(user.name);
  }
}

// ---------------------
// Load Subjects from API
// ---------------------

async function loadSubjects() {
  const loader = getEl('subjectsLoader');
  const grid = getEl('subjectsGrid');
  const emptyState = getEl('subjectsEmpty');

  try {
    const response = await apiRequest('/subjects');

    if (loader) loader.style.display = 'none';

    if (response.success && response.data.length > 0) {
      if (grid) {
        grid.innerHTML = '';
        response.data.forEach((subject) => {
          grid.innerHTML += createSubjectCard(subject);
        });
        grid.style.display = 'flex';
      }

      // Populate sidebar subject navigation links
      populateSidebarSubjects(response.data);
    } else {
      if (emptyState) emptyState.style.display = 'block';
    }
  } catch (error) {
    console.error('Error fetching subjects:', error);
    if (loader) loader.style.display = 'none';
    if (emptyState) emptyState.style.display = 'block';
  }
}

/**
 * Creates Subject Card HTML template
 * @param {Object} item - Subject details object
 * @returns {string} Card HTML string
 */
function createSubjectCard(item) {
  return `
    <div class="col-12 col-md-6 col-lg-4">
      <div class="card-custom h-100 d-flex flex-column" onclick="window.location.href='/student/subject.html?id=${item._id}'" style="cursor: pointer;">
        <div class="subject-icon">
          <i class="bi ${escapeHtml(item.icon || 'bi-journal-bookmark-fill')}"></i>
        </div>
        <span class="subject-code">${escapeHtml(item.code)}</span>
        <h3 class="subject-title">${escapeHtml(item.name)}</h3>
        <p class="subject-description">${escapeHtml(item.description)}</p>
        <div class="subject-meta mt-auto">
          <span><i class="bi bi-folder2-open me-1"></i>${item.topicCount} Topics</span>
          <span class="text-primary-custom">Learn More <i class="bi bi-arrow-right-short ms-1"></i></span>
        </div>
      </div>
    </div>
  `;
}

/**
 * Populates sidebar links of subjects
 * @param {Array} subjects - List of ECE subjects
 */
function populateSidebarSubjects(subjects) {
  const sidebarList = getEl('sidebarSubjectsList');
  if (!sidebarList) return;

  sidebarList.innerHTML = '';
  subjects.forEach((subj) => {
    sidebarList.innerHTML += `
      <li class="nav-item">
        <a href="/student/subject.html?id=${subj._id}" class="nav-link font-small">
          <i class="bi ${escapeHtml(subj.icon || 'bi-journal')}"></i>
          <span style="font-size: 0.8rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(subj.name)}</span>
        </a>
      </li>
    `;
  });
}

// ---------------------
// Search Event Bindings and Injection
// ---------------------

function initSearch() {
  const navSearch = getEl('navSearchInput');
  const mobileSearch = getEl('mobileSearchInput');
  const closeBtn = getEl('closeSearchBtn');

  const handleSearchEvent = async (e) => {
    const query = e.target.value.trim();

    if (query.length > 1) {
      // Toggle visibility between Dashboard grid and search results panel
      getEl('dashboardSection').style.display = 'none';
      getEl('searchSection').style.display = 'block';

      // Keep both search input sync'd
      if (e.target === navSearch && mobileSearch) mobileSearch.value = query;
      if (e.target === mobileSearch && navSearch) navSearch.value = query;

      getEl('searchTitle').textContent = `Search results for: "${escapeHtml(query)}"`;
      await executeSearch(query);
    } else {
      clearSearchResultState();
    }
  };

  if (navSearch) navSearch.addEventListener('input', debounce(handleSearchEvent, 300));
  if (mobileSearch) mobileSearch.addEventListener('input', debounce(handleSearchEvent, 300));

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      if (navSearch) navSearch.value = '';
      if (mobileSearch) mobileSearch.value = '';
      clearSearchResultState();
    });
  }
}

function clearSearchResultState() {
  getEl('dashboardSection').style.display = 'block';
  getEl('searchSection').style.display = 'none';
}

/**
 * Execute search controller fetch & rendering
 * @param {string} query 
 */
async function executeSearch(query) {
  const subList = getEl('searchSubjectsList');
  const topList = getEl('searchTopicsList');
  const resList = getEl('searchResourcesList');

  // Loading placeholders
  subList.innerHTML = '<div class="text-muted text-center py-3">Searching...</div>';
  topList.innerHTML = '<div class="text-muted text-center py-3">Searching...</div>';
  resList.innerHTML = '<div class="text-muted text-center py-3">Searching...</div>';

  try {
    const response = await apiRequest(`/search?q=${encodeURIComponent(query)}`);

    if (response.success) {
      const { subjects, topics, resources } = response.data;

      // 1. Render Subjects matching
      subList.innerHTML = '';
      if (subjects.length > 0) {
        subjects.forEach((subj) => {
          subList.innerHTML += `
            <div class="border border-custom p-3 rounded var-radius" onclick="window.location.href='/student/subject.html?id=${subj._id}'" style="cursor: pointer;">
              <span class="subject-code mb-1">${escapeHtml(subj.code)}</span>
              <h4 class="h6 mb-1 text-primary-custom">${escapeHtml(subj.name)}</h4>
              <p class="mb-0 text-muted font-small" style="font-size: 0.8rem;">${escapeHtml(subj.description)}</p>
            </div>
          `;
        });
      } else {
        subList.innerHTML = '<div class="text-muted text-center py-3">No matching subjects</div>';
      }

      // 2. Render Topics matching
      topList.innerHTML = '';
      if (topics.length > 0) {
        topics.forEach((topic) => {
          topList.innerHTML += `
            <div class="border border-custom p-3 rounded" onclick="window.location.href='/student/topic.html?id=${topic._id}'" style="cursor: pointer;">
              <h4 class="h6 mb-1 text-accent-cyan">${escapeHtml(topic.name)}</h4>
              <span class="badge bg-dark-custom text-muted font-small" style="font-size: 0.75rem;">Under ${escapeHtml(topic.subject?.name || 'Syllabus')}</span>
            </div>
          `;
        });
      } else {
        topList.innerHTML = '<div class="text-muted text-center py-3">No matching topics</div>';
      }

      // 3. Render Resources matching
      resList.innerHTML = '';
      if (resources.length > 0) {
        resources.forEach((res) => {
          const typeTags = {
            note: '<span class="badge bg-primary">Note PDF</span>',
            question: '<span class="badge bg-info">Questions</span>',
            long_answer: '<span class="badge bg-success">Long Q&A</span>',
            short_answer: '<span class="badge bg-success">Short Q&A</span>',
            paper: '<span class="badge bg-warning text-dark">Exam Paper</span>',
            book: '<span class="badge bg-secondary">Book Ref</span>',
            video: '<span class="badge bg-danger">YouTube</span>'
          };

          resList.innerHTML += `
            <div class="border border-custom p-3 rounded" onclick="window.location.href='/student/topic.html?id=${res.topic?._id || ''}'" style="cursor: pointer;">
              <div class="d-flex align-items-center justify-content-between mb-1">
                <h4 class="h6 mb-0 text-white">${escapeHtml(res.title)}</h4>
                ${typeTags[res.type] || ''}
              </div>
              <p class="mb-0 text-muted font-small" style="font-size: 0.8rem;">Topic: ${escapeHtml(res.topic?.name || 'Study Module')}</p>
            </div>
          `;
        });
      } else {
        resList.innerHTML = '<div class="text-muted text-center py-3">No matching resources</div>';
      }
    }
  } catch (error) {
    console.error('Search error:', error);
    subList.innerHTML = '<div class="text-danger text-center py-3">Failed to load</div>';
    topList.innerHTML = '<div class="text-danger text-center py-3">Failed to load</div>';
    resList.innerHTML = '<div class="text-danger text-center py-3">Failed to load</div>';
  }
}

// ---------------------
// Debounce Helper
// ---------------------
function debounce(func, delay) {
  let timeoutId;
  return function (...args) {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(this, args);
    }, delay);
  };
}
