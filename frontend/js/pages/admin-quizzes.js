Pages['/admin/quizzes'] = {
  async init() {
    const quizForm = document.getElementById('quiz-form');
    const quizBody = document.getElementById('quizzes-body');
    const quizSubmit = document.getElementById('quiz-submit');
    const quizCancel = document.getElementById('quiz-cancel');
    const panel = document.getElementById('questions-panel');
    const panelTitle = document.getElementById('questions-title');
    const questionForm = document.getElementById('question-form');
    const questionList = document.getElementById('question-list');

    let categories = [];
    let quizzes = [];
    let questions = []; // questions of the selected quiz
    let answers = {}; // question id -> its answers
    let selectedQuiz = null;

    // Runs an action and shows any error that was not already shown by api.js
    const run = async (action) => {
      try {
        await action();
      } catch (error) {
        handleError(error);
      }
    };

    // ---------- Quizzes ----------
    const resetQuizForm = () => {
      quizForm.reset();
      quizSubmit.textContent = 'Add quiz';
      quizCancel.classList.add('d-none');
    };

    const loadQuizzes = async () => {
      quizzes = await Api.get('/quizzes');
      const names = Object.fromEntries(categories.map((c) => [c.id, c.name]));

      if (quizzes.length === 0) {
        quizBody.innerHTML = '<tr><td colspan="4" class="text-muted">No quizzes yet.</td></tr>';
        return;
      }

      quizBody.innerHTML = quizzes
        .map(
          (q) => `
          <tr>
            <td>${q.id}</td>
            <td>${escapeHtml(q.title)}</td>
            <td>${escapeHtml(names[q.category_id] ?? '')}</td>
            <td class="text-end">
              <button class="btn btn-sm btn-success" data-action="questions" data-id="${q.id}">Questions</button>
              <button class="btn btn-sm btn-outline-primary" data-action="edit" data-id="${q.id}">Edit</button>
              <button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${q.id}">Delete</button>
            </td>
          </tr>`
        )
        .join('');
    };

    quizBody.addEventListener('click', (event) =>
      run(async () => {
        const button = event.target.closest('button');
        if (!button) return;
        const quiz = quizzes.find((q) => q.id === Number(button.dataset.id));

        if (button.dataset.action === 'questions') {
          await selectQuiz(quiz);
        }

        if (button.dataset.action === 'edit') {
          quizForm.elements.id.value = quiz.id;
          quizForm.elements.title.value = quiz.title;
          quizForm.elements.description.value = quiz.description ?? '';
          quizForm.elements.category_id.value = quiz.category_id;
          quizSubmit.textContent = 'Update quiz';
          quizCancel.classList.remove('d-none');
          quizForm.scrollIntoView({ behavior: 'smooth' });
        }

        if (button.dataset.action === 'delete') {
          if (!confirm(`Delete quiz "${quiz.title}"?`)) return;
          await Api.delete(`/quizzes/${quiz.id}`);
          showAlert('Quiz deleted.', 'success');
          if (selectedQuiz && selectedQuiz.id === quiz.id) {
            selectedQuiz = null;
            panel.classList.add('d-none');
          }
          await loadQuizzes();
        }
      })
    );

    quizCancel.addEventListener('click', resetQuizForm);

    quizForm.addEventListener('submit', (event) => {
      event.preventDefault();
      run(async () => {
        const id = quizForm.elements.id.value;
        const existing = quizzes.find((q) => q.id === Number(id));
        const body = {
          title: quizForm.elements.title.value.trim(),
          description: quizForm.elements.description.value.trim(),
          category_id: Number(quizForm.elements.category_id.value),
          created_by: existing ? existing.created_by : Number(Auth.getUser().id)
        };

        if (id) {
          await Api.put(`/quizzes/${id}`, body);
          showAlert('Quiz updated.', 'success');
        } else {
          await Api.post('/quizzes', body);
          showAlert('Quiz added.', 'success');
        }
        resetQuizForm();
        await loadQuizzes();
      });
    });

    // ---------- Questions and answers of the selected quiz ----------
    const renderQuestions = () => {
      if (questions.length === 0) {
        questionList.innerHTML = '<p class="text-muted">This quiz has no questions yet.</p>';
        return;
      }

      questionList.innerHTML = questions
        .map((q, i) => {
          const answerRows = answers[q.id]
            .map((a) => {
              const correct = Number(a.is_correct) === 1;
              return `
              <li class="list-group-item d-flex justify-content-between align-items-center">
                <span>${escapeHtml(a.text)}
                  ${correct ? '<span class="badge bg-success ms-2">correct</span>' : ''}
                </span>
                <span>
                  <button class="btn btn-sm btn-outline-success" data-action="toggle-answer" data-id="${a.id}" data-question="${q.id}">${correct ? 'Unmark' : 'Mark correct'}</button>
                  <button class="btn btn-sm btn-outline-primary" data-action="edit-answer" data-id="${a.id}" data-question="${q.id}">Edit</button>
                  <button class="btn btn-sm btn-outline-danger" data-action="delete-answer" data-id="${a.id}" data-question="${q.id}">Delete</button>
                </span>
              </li>`;
            })
            .join('');

          return `
          <div class="card mb-3">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start mb-2">
                <h6 class="mb-0">${i + 1}. ${escapeHtml(q.text)}</h6>
                <div>
                  <button class="btn btn-sm btn-outline-primary" data-action="edit-question" data-id="${q.id}">Edit</button>
                  <button class="btn btn-sm btn-outline-danger" data-action="delete-question" data-id="${q.id}">Delete</button>
                </div>
              </div>
              <ul class="list-group mb-2">${answerRows}</ul>
              <form class="row g-2 align-items-center answer-form" data-question="${q.id}">
                <div class="col">
                  <input type="text" class="form-control form-control-sm" name="text" placeholder="New answer" required>
                </div>
                <div class="col-auto form-check">
                  <input type="checkbox" class="form-check-input" name="is_correct" id="correct-${q.id}">
                  <label class="form-check-label" for="correct-${q.id}">Correct</label>
                </div>
                <div class="col-auto">
                  <button type="submit" class="btn btn-sm btn-primary">Add answer</button>
                </div>
              </form>
            </div>
          </div>`;
        })
        .join('');
    };

    const loadQuestions = async () => {
      questions = await Api.get(`/quizzes/${selectedQuiz.id}/questions`);
      const lists = await Promise.all(questions.map((q) => Api.get(`/questions/${q.id}/answers`)));
      answers = {};
      questions.forEach((q, i) => {
        answers[q.id] = lists[i];
      });
      renderQuestions();
    };

    const selectQuiz = async (quiz) => {
      selectedQuiz = quiz;
      panelTitle.textContent = `Questions: ${quiz.title}`;
      panel.classList.remove('d-none');
      await loadQuestions();
      panel.scrollIntoView({ behavior: 'smooth' });
    };

    document.getElementById('questions-close').addEventListener('click', () => {
      selectedQuiz = null;
      panel.classList.add('d-none');
    });

    questionForm.addEventListener('submit', (event) => {
      event.preventDefault();
      run(async () => {
        await Api.post('/questions', {
          quiz_id: selectedQuiz.id,
          text: questionForm.elements.text.value.trim()
        });
        questionForm.reset();
        showAlert('Question added.', 'success');
        await loadQuestions();
      });
    });

    // Add answer (forms are created dynamically, so we listen on the container)
    questionList.addEventListener('submit', (event) => {
      event.preventDefault();
      const form = event.target;
      if (!form.classList.contains('answer-form')) return;
      run(async () => {
        await Api.post('/answers', {
          question_id: Number(form.dataset.question),
          text: form.elements.text.value.trim(),
          is_correct: form.elements.is_correct.checked ? 1 : 0
        });
        showAlert('Answer added.', 'success');
        await loadQuestions();
      });
    });

    // Edit / delete / mark correct
    questionList.addEventListener('click', (event) =>
      run(async () => {
        const button = event.target.closest('button');
        if (!button || !button.dataset.action) return;
        const id = Number(button.dataset.id);
        const action = button.dataset.action;

        if (action === 'edit-question') {
          const question = questions.find((q) => q.id === id);
          const text = prompt('Edit question:', question.text);
          if (text === null || text.trim() === '') return;
          await Api.put(`/questions/${id}`, { quiz_id: question.quiz_id, text: text.trim() });
          await loadQuestions();
        }

        if (action === 'delete-question') {
          if (!confirm('Delete this question?')) return;
          await Api.delete(`/questions/${id}`);
          showAlert('Question deleted.', 'success');
          await loadQuestions();
        }

        if (action.endsWith('-answer')) {
          const questionId = Number(button.dataset.question);
          const answer = answers[questionId].find((a) => a.id === id);
          const isCorrect = Number(answer.is_correct);

          if (action === 'toggle-answer') {
            await Api.put(`/answers/${id}`, {
              question_id: questionId,
              text: answer.text,
              is_correct: isCorrect === 1 ? 0 : 1
            });
          }

          if (action === 'edit-answer') {
            const text = prompt('Edit answer:', answer.text);
            if (text === null || text.trim() === '') return;
            await Api.put(`/answers/${id}`, {
              question_id: questionId,
              text: text.trim(),
              is_correct: isCorrect
            });
          }

          if (action === 'delete-answer') {
            if (!confirm('Delete this answer?')) return;
            await Api.delete(`/answers/${id}`);
            showAlert('Answer deleted.', 'success');
          }

          await loadQuestions();
        }
      })
    );

    // ---------- Start ----------
    await run(async () => {
      categories = await Api.get('/categories');
      quizForm.elements.category_id.innerHTML = categories
        .map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`)
        .join('');
      await loadQuizzes();
    });
  }
};