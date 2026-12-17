Pages['/quizzes'] = {
  async init() {
    const list = document.getElementById('quiz-list');
    const select = document.getElementById('category-filter');

    try {
      const categories = await Api.get('/categories');
      const names = Object.fromEntries(categories.map((c) => [c.id, c.name]));

      select.innerHTML =
        '<option value="">All categories</option>' +
        categories.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');

      const loadQuizzes = async () => {
        const query = select.value ? `?category_id=${select.value}` : '';
        const quizzes = await Api.get('/quizzes' + query);

        if (quizzes.length === 0) {
          list.innerHTML = '<p class="text-muted">No quizzes in this category yet.</p>';
          return;
        }

        list.innerHTML = quizzes
          .map(
            (q) => `
            <div class="col-md-4">
              <div class="card h-100">
                <div class="card-body">
                  <span class="badge bg-secondary mb-2">${escapeHtml(names[q.category_id] ?? 'Uncategorized')}</span>
                  <h5 class="card-title">${escapeHtml(q.title)}</h5>
                  <p class="card-text">${escapeHtml(q.description ?? '')}</p>
                  <a href="#/quiz?id=${q.id}" class="btn btn-primary">Start</a>
                </div>
              </div>
            </div>`
          )
          .join('');
      };

      select.addEventListener('change', () => loadQuizzes().catch(handleError));
      await loadQuizzes();
    } catch (error) {
      handleError(error);
    }
  }
};