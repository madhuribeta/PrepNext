/**
 * Topic Details and Study Guide Controller
 * 
 * Fetches topic data (notes, Q&A, textbooks, video guides) via API.
 * Renders categorized media tabs dynamically.
 * Binds toggle event handlers to collapsible Q&A cards.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Validate student user credentials
  if (!requireAuth()) return;

  // Track topic ID
  const urlParams = new URLSearchParams(window.location.search);
  const topicId = urlParams.get('id');

  if (!topicId) {
    showToast('Invalid Topic ID reference.', 'error');
    setTimeout(() => {
      window.location.href = '/student/dashboard.html';
    }, 1500);
    return;
  }

  // Load standard page assets
  initHeaderAndSidebar();

  // Retrieve files and descriptions of target topic
  loadTopicDetails(topicId);
});

// ---------------------
// Initialize Header and Sidebar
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

  const toggleBtn = getEl('toggleSidebar');
  const sidebar = getEl('sidebarContainer');
  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('active');
    });
  }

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
  } catch (error) {
    console.error('Error loading sidebar subjects:', error);
  }
}

// ---------------------
// Load Topic Details and Resources
// ---------------------

async function loadTopicDetails(topicId) {
  const loader = getEl('topicLoader');
  const content = getEl('topicContent');

  try {
    const response = await apiRequest(`/topics/${topicId}`);

    if (loader) loader.style.display = 'none';

    if (response.success) {
      const { topic, resources } = response.data;

      // Populate titles & description
      getEl('topicName').textContent = escapeHtml(topic.name);
      getEl('topicDescription').textContent = escapeHtml(topic.description || 'Practice guide and references.');

      // Update breadcrumbs indicators
      getEl('crumbSubject').textContent = escapeHtml(topic.subject?.name || 'Subject');
      getEl('crumbSubject').href = `/student/subject.html?id=${topic.subject?._id}`;
      getEl('crumbTopic').textContent = escapeHtml(topic.name);

      // Bind back button destination link
      getEl('backToSubjectBtn').href = `/student/subject.html?id=${topic.subject?._id}`;

      // 1. Render Notes Tab
      renderNotes(resources.notes);

      // 2. Render Q&A Tab (Short, Long and list)
      renderQA(resources);

      // 3. Render Papers Tab
      renderPapers(resources.papers);

      // 4. Render Books & Videos Tab
      renderBooksAndVideos(resources.books, resources.videos);

      // 5. Setup MCQ Practice launcher
      setupMCQ(topicId, resources.mcqCount);

      if (content) content.style.display = 'block';
    } else {
      showToast(response.message || 'Failed to read resources.', 'error');
    }
  } catch (error) {
    console.error('Error fetching topic details:', error);
    if (loader) loader.style.display = 'none';
  }
}

// ---------------------
// Render Tab Sub-contents
// ---------------------

function renderNotes(notes) {
  const container = getEl('notesContainer');
  if (!container) return;

  container.innerHTML = '';

  if (!notes || notes.length === 0) {
    container.innerHTML = createEmptyStateHTML('No Lecture Notes available for this syllabus module.');
    return;
  }

  notes.forEach((note) => {
    container.innerHTML += `
      <div class="col-12 col-md-6">
        <div class="resource-card d-flex flex-column h-100">
          <div class="d-flex align-items-start justify-content-between mb-2">
            <span class="fs-1 text-primary-custom"><i class="bi bi-file-earmark-pdf-fill"></i></span>
            <span class="badge bg-dark-custom text-primary-custom" style="font-size:0.75rem;">Lecture Notes</span>
          </div>
          <h4 class="h6 text-white mb-2">${escapeHtml(note.title)}</h4>
          <p class="text-muted-custom font-small mb-4" style="font-size:0.85rem;">${escapeHtml(note.details || 'Classroom study sheets and notes.')}</p>
          <a href="${escapeHtml(note.fileUrl || '#')}" target="_blank" class="btn btn-outline-custom btn-sm mt-auto w-100">
            <i class="bi bi-eye me-1"></i>View notes document
          </a>
        </div>
      </div>
    `;
  });
}

function renderQA(resources) {
  const longContainer = getEl('longQAContainer');
  const shortContainer = getEl('shortQAContainer');
  const checklistContainer = getEl('impQuestionsList');

  // Clear previous data
  if (longContainer) longContainer.innerHTML = '';
  if (shortContainer) shortContainer.innerHTML = '';
  if (checklistContainer) checklistContainer.innerHTML = '';

  // A. Rent Long Answers
  const longAnswers = resources.long_answers;
  if (!longAnswers || longAnswers.length === 0) {
    if (longContainer) longContainer.innerHTML = '<p class="text-muted-custom font-small">No long answers detailed yet.</p>';
  } else {
    longAnswers.forEach((ans, idx) => {
      // Formulate unique IDs to toggle
      const collapseId = `longCollapse_${idx}`;
      if (longContainer) {
        longContainer.innerHTML += `
          <div class="mb-3">
            <div class="qa-header" onclick="toggleQA('${collapseId}', this)">
              <span class="text-white h6 mb-0 font-display">${idx + 1}. ${escapeHtml(ans.title)}</span>
              <div class="d-flex align-items-center gap-2">
                <span class="badge-marks">10/16 Marks</span>
                <i class="bi bi-chevron-down text-muted"></i>
              </div>
            </div>
            <div class="qa-body" id="${collapseId}">
              <div class="qa-answer-content text-secondary-custom" style="white-space: pre-line;">
                ${escapeHtml(ans.content || 'Analytical description file.')}
              </div>
            </div>
          </div>
        `;
      }
    });
  }

  // B. Render Short Answers
  const shortAnswers = resources.short_answers;
  if (!shortAnswers || shortAnswers.length === 0) {
    if (shortContainer) shortContainer.innerHTML = '<p class="text-muted-custom font-small">No short answers defined yet.</p>';
  } else {
    shortAnswers.forEach((ans, idx) => {
      const collapseId = `shortCollapse_${idx}`;
      if (shortContainer) {
        shortContainer.innerHTML += `
          <div class="mb-3">
            <div class="qa-header" onclick="toggleQA('${collapseId}', this)">
              <span class="text-white h6 mb-0 font-display">${idx + 1}. ${escapeHtml(ans.title)}</span>
              <div class="d-flex align-items-center gap-2">
                <span class="badge-marks" style="color:var(--accent-cyan); background:rgba(6,214,160,0.1)">2 Marks</span>
                <i class="bi bi-chevron-down text-muted"></i>
              </div>
            </div>
            <div class="qa-body" id="${collapseId}">
              <div class="qa-answer-content text-secondary-custom" style="white-space: pre-line;">
                ${escapeHtml(ans.content)}
              </div>
            </div>
          </div>
        `;
      }
    });
  }

  // C. Render Important Questions checklist
  const questions = resources.questions;
  if (!questions || questions.length === 0) {
    if (checklistContainer) {
      checklistContainer.innerHTML = `
        <li class="list-group-item bg-transparent text-muted-custom border-0 p-0 fs-7">
          No syllabus questions mapped to this module yet.
        </li>
      `;
    }
  } else {
    questions.forEach((q, idx) => {
      if (checklistContainer) {
        checklistContainer.innerHTML += `
          <li class="list-group-item bg-transparent text-secondary border-custom d-flex gap-3 align-items-start px-0 py-3">
            <div class="form-check mt-1">
              <input class="form-check-input" type="checkbox" id="qCheck_${idx}">
            </div>
            <div>
              <label class="form-check-label text-white h6 mb-1" for="qCheck_${idx}">${escapeHtml(q.title)}</label>
              <div class="text-muted font-small" style="font-size:0.8rem;">${escapeHtml(q.details || 'Frequently asked class item.')}</div>
            </div>
          </li>
        `;
      }
    });
  }
}

function renderPapers(papers) {
  const container = getEl('papersContainer');
  if (!container) return;

  container.innerHTML = '';

  if (!papers || papers.length === 0) {
    container.innerHTML = createEmptyStateHTML('No previous university question papers uploaded for this course yet.');
    return;
  }

  papers.forEach((paper) => {
    container.innerHTML += `
      <div class="col-12 col-md-6">
        <div class="resource-card d-flex flex-column h-100">
          <div class="d-flex align-items-start justify-content-between mb-2">
            <span class="fs-1 text-warning"><i class="bi bi-file-earmark-text-fill"></i></span>
            <span class="badge bg-dark-custom text-warning" style="font-size: 0.75rem;">University Paper</span>
          </div>
          <h4 class="h6 text-white mb-2">${escapeHtml(paper.title)}</h4>
          <p class="text-muted-custom font-small mb-4" style="font-size: 0.85rem;">Source: ${escapeHtml(paper.details || 'Previous semester examination card.')}</p>
          <a href="${escapeHtml(paper.fileUrl || '#')}" target="_blank" class="btn btn-outline-custom btn-sm mt-auto w-100">
            <i class="bi bi-download me-1"></i>Download Paper PDF
          </a>
        </div>
      </div>
    `;
  });
}

function renderBooksAndVideos(books, videos) {
  const videosContainer = getEl('videosContainer');
  const booksContainer = getEl('booksContainer');

  // Render Videos
  if (videosContainer) {
    videosContainer.innerHTML = '';
    if (!videos || videos.length === 0) {
      videosContainer.innerHTML = '<p class="text-muted-custom font-small">No YouTube lecture references links attached.</p>';
    } else {
      videos.forEach((vid) => {
        videosContainer.innerHTML += `
          <div class="border border-custom p-3 rounded" style="background:rgba(26,29,53,0.3);">
            <div class="video-container">
              <iframe 
                src="${escapeHtml(vid.url)}" 
                title="YouTube video player" 
                frameborder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                allowfullscreen>
              </iframe>
            </div>
            <h4 class="h6 text-white mb-1">${escapeHtml(vid.title)}</h4>
            <p class="mb-0 text-muted-custom font-small">${escapeHtml(vid.details || 'Recommended external video tutorial guide.')}</p>
          </div>
        `;
      });
    }
  }

  // Render Books
  if (booksContainer) {
    booksContainer.innerHTML = '';
    if (!books || books.length === 0) {
      booksContainer.innerHTML = '<p class="text-muted-custom font-small">No recommended textbook references listed.</p>';
    } else {
      books.forEach((book) => {
        booksContainer.innerHTML += `
          <div class="border border-custom p-3 rounded h-100" style="background:rgba(26,29,53,0.3);">
            <div class="fs-1 text-primary mb-2"><i class="bi bi-book-half"></i></div>
            <h4 class="h6 text-white mb-1">${escapeHtml(book.title)}</h4>
            <p class="mb-3 text-muted" style="font-size:0.8rem;">${escapeHtml(book.details || 'Refer to reading list.')}</p>
            <a href="${escapeHtml(book.url || 'https://books.google.com')}" target="_blank" class="text-primary-custom font-small fw-semibold d-inline-flex align-items-center gap-1">
              Read Reference <i class="bi bi-box-arrow-up-right"></i>
            </a>
          </div>
        `;
      });
    }
  }
}

function setupMCQ(topicId, count) {
  const badge = getEl('mcqCountBadge');
  const btn = getEl('startQuizBtn');

  if (badge) {
    badge.textContent = `${count} Practice Questions Available`;
  }

  if (btn) {
    btn.onclick = () => {
      // Placeholder quiz alert until Module 4 is designed
      showToast('Redirecting to Quiz Arena...', 'success');
      setTimeout(() => {
        // Will go to quiz.html?id=<topicId>
        window.location.href = `/student/quiz.html?id=${topicId}`;
      }, 700);
    };
  }
}

// ---------------------
// Collapsible Q&A Card Toggles
// ---------------------

window.toggleQA = function (collapseId, headerEl) {
  const body = getEl(collapseId);
  const icon = headerEl.querySelector('.bi-chevron-down, .bi-chevron-up');

  if (body) {
    const isShowing = body.classList.contains('show');
    
    // Toggle body class
    if (isShowing) {
      body.classList.remove('show');
      if (icon) {
        icon.classList.remove('bi-chevron-up');
        icon.classList.add('bi-chevron-down');
      }
    } else {
      body.classList.add('show');
      if (icon) {
        icon.classList.remove('bi-chevron-down');
        icon.classList.add('bi-chevron-up');
      }
    }
  }
};

// ---------------------
// Empty State HTML Helper
// ---------------------
function createEmptyStateHTML(message) {
  return `
    <div class="col-12 py-5 text-center text-muted-custom border border-custom rounded" style="background: rgba(35, 39, 66, 0.2);">
      <div class="fs-2 mb-2 text-muted-custom"><i class="bi bi-folder-symlink"></i></div>
      <span class="font-small">${escapeHtml(message)}</span>
    </div>
  `;
}
