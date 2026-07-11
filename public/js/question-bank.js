/**
 * Question Bank Controller for Students
 */

document.addEventListener('DOMContentLoaded', () => {
  if (!requireAuth()) return;

  const urlParams = new URLSearchParams(window.location.search);
  const subjectId = urlParams.get('subject');

  if (!subjectId) {
    showToast('Invalid Subject reference', 'error');
    window.location.href = '/student/dashboard.html';
    return;
  }

  getEl('backBtn').href = `/student/subject.html?id=${subjectId}`;
  loadQuestionBank(subjectId);
});

async function loadQuestionBank(subjectId) {
  try {
    const res = await apiRequest(`/subjects/${subjectId}/question-bank`);
    if (res.success) {
      const data = res.data;
      
      // Update Title
      getEl('subjectTitle').textContent = escapeHtml(data.subject.name);

      // Render Syllabus
      renderSyllabus(data.topics);

      // Render Questions
      const shortAnswers = data.questions.filter(q => q.type === 'short_answer');
      const importantQs = data.questions.filter(q => q.type === 'long_answer' || q.type === 'question');

      renderTwoMarks(shortAnswers);
      renderImportant(importantQs);
    }
  } catch (err) {
    showToast('Error loading question bank.', 'error');
  }
}

function renderSyllabus(topics) {
  const container = getEl('syllabusContainer');
  container.innerHTML = '';
  
  if (topics.length === 0) {
    container.innerHTML = '<p class="text-muted-custom">Syllabus is empty.</p>';
    return;
  }

  topics.forEach((topic, idx) => {
    container.innerHTML += `
      <div class="syllabus-topic d-flex justify-content-between align-items-center">
        <div>
          <h4 class="h5 text-white mb-1">Module ${idx + 1}: ${escapeHtml(topic.name)}</h4>
          <p class="text-muted-custom font-small mb-0">${escapeHtml(topic.description || '')}</p>
        </div>
        <a href="/student/topic.html?id=${topic._id}" class="btn btn-sm btn-outline-custom">Review Content</a>
      </div>
    `;
  });
}

function renderTwoMarks(questions) {
  const container = getEl('twomarksContainer');
  container.innerHTML = '';
  
  if (questions.length === 0) {
    container.innerHTML = '<p class="text-muted-custom">No 2-mark questions available yet.</p>';
    return;
  }

  questions.forEach(q => {
    // Topic tag if populating works
    const topicTag = q.topic ? `<span class="badge bg-dark-custom text-muted mb-2 border border-custom">${escapeHtml(q.topic.name)}</span>` : '';
    
    container.innerHTML += `
      <div class="col-12 col-md-6 mb-3">
        <div class="flashcard" onclick="this.classList.toggle('reveal')">
          ${topicTag}
          <h5 class="text-white mb-0" style="font-size: 1.1rem;"><span class="text-accent-cyan me-2 fw-bold">Q:</span>${escapeHtml(q.title)}</h5>
          <div class="answer-panel">
            <span class="text-primary-light fw-bold me-2">A:</span>${escapeHtml(q.content || 'Detailed answer not provided.')}
          </div>
        </div>
      </div>
    `;
  });
}

function renderImportant(questions) {
  const container = getEl('importantContainer');
  container.innerHTML = '';

  if (questions.length === 0) {
    container.innerHTML = '<p class="text-muted-custom">No important syllabus questions available yet.</p>';
    return;
  }

  questions.forEach((q, i) => {
    const topicTag = q.topic ? `<span class="badge bg-dark-custom text-muted mb-2 border border-custom">${escapeHtml(q.topic.name)}</span>` : '';
    
    container.innerHTML += `
      <div class="col-12 mb-3">
        <div class="card-custom bg-transparent border-custom">
          ${topicTag}
          <h4 class="text-white h5 mb-3">${i+1}. ${escapeHtml(q.title)} <span class="badge bg-warning text-dark float-end p-2 px-3 rounded-pill"><i class="bi bi-star-fill me-1"></i>Important</span></h4>
          <p class="text-muted-custom mb-0" style="white-space: pre-line;">${escapeHtml(q.content || 'Important examination question.')}</p>
        </div>
      </div>
    `;
  });
}
