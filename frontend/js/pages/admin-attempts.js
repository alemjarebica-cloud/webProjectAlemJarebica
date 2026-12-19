Pages['/admin/attempts'] = {
  async init() {
    const body = document.getElementById('attempts-admin-body');
    let attempts = [];
    let userNames = {};
    let quizTitles = {};

    const loadAttempts = async () => {
      attempts = await Api.get('/attempts');

      if (attempts.length === 0) {
        body.innerHTML = '<tr><td colspan="6" class="text-muted">No attempts yet.</td></tr>';
        return;
      }

      body.innerHTML = [...attempts]
        .sort((a, b) => b.id - a.id)
        .map(
          (a) => `
          <tr>
            <td>${a.id}</td>
            <td>${escapeHtml(userNames[a.user_id] ?? 'User #' + a.user_id)}</td>
            <td>${escapeHtml(quizTitles[a.quiz_id] ?? 'Quiz #' + a.quiz_id)}</td>
            <td>${a.score}</td>
            <td>${escapeHtml(String(a.created_at ?? '').slice(0, 16))}</td>
            <td class="text-end">
              <button class="btn btn-sm btn-outline-primary" data-action="edit" data-id="${a.id}">Edit score</button>
              <button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${a.id}">Delete</button>
            </td>
          </tr>`
        )
        .join('');
    };

    body.addEventListener('click', async (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      const attempt = attempts.find((a) => a.id === Number(button.dataset.id));

      try {
        if (button.dataset.action === 'edit') {
          const input = prompt('New score:', attempt.score);
          if (input === null) return;
          const score = Number(input);
          if (input.trim() === '' || !Number.isInteger(score) || score < 0) {
            showAlert('Score must be a whole number, 0 or more.', 'warning');
            return;
          }
          await Api.put(`/attempts/${attempt.id}`, {
            user_id: attempt.user_id,
            quiz_id: attempt.quiz_id,
            score
          });
          showAlert('Attempt updated.', 'success');
          await loadAttempts();
        }

        if (button.dataset.action === 'delete') {
          if (!confirm(`Delete attempt #${attempt.id}?`)) return;
          await Api.delete(`/attempts/${attempt.id}`);
          showAlert('Attempt deleted.', 'success');
          await loadAttempts();
        }
      } catch (error) {
        handleError(error);
      }
    });

    try {
      const [userList, quizList] = await Promise.all([Api.get('/users'), Api.get('/quizzes')]);
      userNames = Object.fromEntries(userList.map((u) => [u.id, u.name]));
      quizTitles = Object.fromEntries(quizList.map((q) => [q.id, q.title]));
      await loadAttempts();
    } catch (error) {
      handleError(error);
    }
  }
};