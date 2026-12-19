Pages['/admin/import'] = {
  async init() {
    const form = document.getElementById('import-form');
    const fetchBtn = document.getElementById('fetch-btn');
    const importBtn = document.getElementById('import-btn');
    const preview = document.getElementById('import-preview');
    const list = document.getElementById('import-list');
    const quizSelect = document.getElementById('import-quiz');
    let fetched = [];

    const shuffle = (items) => {
      for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
      }
      return items;
    };

    try {
      const [categories, quizzes] = await Promise.all([
        Api.get('/external/trivia/categories'),
        Api.get('/quizzes')
      ]);
      form.elements.category.innerHTML =
        '<option value="">Any category</option>' +
        categories.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
      quizSelect.innerHTML = quizzes
        .map((q) => `<option value="${q.id}">${escapeHtml(q.title)}</option>`)
        .join('');
    } catch (error) {
      handleError(error);
      return;
    }

    const renderPreview = () => {
      preview.classList.remove('d-none');
      if (fetched.length === 0) {
        list.innerHTML = '<li class="list-group-item text-muted">No questions found.</li>';
        return;
      }
      list.innerHTML = fetched
        .map(
          (item, i) => `
          <li class="list-group-item">
            <div class="form-check">
              <input class="form-check-input" type="checkbox" value="${i}" id="item-${i}" checked>
              <label class="form-check-label" for="item-${i}">
                ${escapeHtml(item.question)}
                <div class="small mt-1">
                  <span class="badge bg-secondary">${escapeHtml(item.category)}</span>
                  <span class="badge bg-info text-dark">${escapeHtml(item.difficulty)}</span>
                  <span class="text-success ms-2">Correct: ${escapeHtml(item.correct_answer)}</span>
                </div>
              </label>
            </div>
          </li>`
        )
        .join('');
    };

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const params = new URLSearchParams({ amount: form.elements.amount.value });
      if (form.elements.category.value) params.set('category', form.elements.category.value);
      if (form.elements.difficulty.value) params.set('difficulty', form.elements.difficulty.value);

      fetchBtn.disabled = true;
      try {
        fetched = await Api.get('/external/trivia/questions?' + params.toString());
        renderPreview();
      } catch (error) {
        handleError(error);
      } finally {
        fetchBtn.disabled = false;
      }
    });

    importBtn.addEventListener('click', async () => {
      const quizId = Number(quizSelect.value);
      if (!quizId) {
        showAlert('Choose a quiz first.', 'warning');
        return;
      }
      const selected = [...list.querySelectorAll('input[type=checkbox]:checked')].map(
        (box) => fetched[Number(box.value)]
      );
      if (selected.length === 0) {
        showAlert('Select at least one question.', 'warning');
        return;
      }

      importBtn.disabled = true;
      let done = 0;
      try {
        for (const item of selected) {
          const question = await Api.post('/questions', { quiz_id: quizId, text: item.question });
          const options = shuffle([
            { text: item.correct_answer, correct: 1 },
            ...item.incorrect_answers.map((text) => ({ text, correct: 0 }))
          ]);
          for (const option of options) {
            await Api.post('/answers', {
              question_id: question.id,
              text: option.text,
              is_correct: option.correct
            });
          }
          done++;
        }
        showAlert(`Imported ${done} question(s) into the quiz.`, 'success');
        fetched = [];
        preview.classList.add('d-none');
      } catch (error) {
        handleError(error);
        if (done > 0) {
          showAlert(`${done} question(s) were imported before the error.`, 'warning');
        }
      } finally {
        importBtn.disabled = false;
      }
    });
  }
};