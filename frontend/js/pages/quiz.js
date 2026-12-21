Pages['/quiz'] = {
  async init(params) {
    const quizId = Number(params.get('id'));
    const box = document.getElementById('quiz-box');

    if (!quizId) {
      box.innerHTML = '<p>No quiz selected. <a href="#/quizzes">Choose one</a>.</p>';
      return;
    }

    try {
      const quiz = await Api.get(`/quizzes/${quizId}`);
      const questions = await Api.get(`/quizzes/${quizId}/questions`);
      document.getElementById('quiz-title').textContent = quiz.title;

      if (questions.length === 0) {
        box.innerHTML = '<p class="text-muted">This quiz has no questions yet.</p>';
        return;
      }

      const answers = await Promise.all(
        questions.map((q) => Api.get(`/questions/${q.id}/answers`))
      );

      let index = 0;
      let score = 0;

      const showQuestion = () => {
        const options = answers[index]
          .map(
            (a, i) => `
            <div class="form-check mb-2">
              <input class="form-check-input" type="radio" name="answer" id="opt-${i}" value="${i}">
              <label class="form-check-label" for="opt-${i}">${escapeHtml(a.text)}</label>
            </div>`
          )
          .join('');

        const isLast = index === questions.length - 1;
        box.innerHTML = `
          <div class="card">
            <div class="card-body">
              <p class="text-muted mb-1">Question ${index + 1} of ${questions.length}</p>
              <h5 class="mb-3">${escapeHtml(questions[index].text)}</h5>
              ${options}
              <button id="next-btn" class="btn btn-primary mt-2">${isLast ? 'Finish' : 'Next'}</button>
            </div>
          </div>`;

        document.getElementById('next-btn').addEventListener('click', onNext);
      };

      const onNext = async (event) => {
        const chosen = box.querySelector('input[name="answer"]:checked');
        if (!chosen) {
          showAlert('Please choose an answer.', 'warning');
          return;
        }

        if (Number(answers[index][Number(chosen.value)].is_correct) === 1) {
          score++;
        }
        index++;

        if (index < questions.length) {
          showQuestion();
          return;
        }

        event.target.disabled = true; // prevents saving the same result twice
        try {
          await Api.post('/attempts', {
            user_id: Auth.getUser().id,
            quiz_id: quizId,
            score
          });
          location.hash = `#/result?quiz=${quizId}&score=${score}&total=${questions.length}`;
        } catch (error) {
          event.target.disabled = false;
          handleError(error);
        }
      };

      showQuestion();
    } catch (error) {
      handleError(error);
    }
  }
};

Pages['/result'] = {
  async init(params) {
    const box = document.getElementById('result-box');
    const quizId = Number(params.get('quiz'));
    const score = Number(params.get('score'));
    const total = Number(params.get('total'));

    if (!quizId || !total) {
      box.innerHTML = '<p>No result to show. <a href="#/quizzes">Play a quiz</a>.</p>';
      return;
    }

    let title = 'Quiz';
    try {
      title = (await Api.get(`/quizzes/${quizId}`)).title;
    } catch (error) {
      handleError(error);
    }

    const percent = Math.round((score / total) * 100);
    box.innerHTML = `
      <h2>Your result</h2>
      <p class="text-muted">${escapeHtml(title)}</p>
      <p class="display-4 mb-1">${score} / ${total}</p>
      <p class="mb-4">${percent}% correct</p>
      <a href="#/quiz?id=${quizId}" class="btn btn-primary">Try again</a>
      <a href="#/quizzes" class="btn btn-outline-primary">Other quizzes</a>
      <a href="#/leaderboard" class="btn btn-outline-secondary">Leaderboard</a>`;
  }
};