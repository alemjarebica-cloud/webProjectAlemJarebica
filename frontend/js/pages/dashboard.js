Pages['/dashboard'] = {
  async init() {
    const user = Auth.getUser();
    document.getElementById('dash-welcome').textContent = `Welcome, ${user.name}`;
    document.getElementById('dash-admin').classList.toggle('d-none', !Auth.isAdmin());

    try {
      const [attempts, quizzes] = await Promise.all([
        Api.get(`/users/${user.id}/attempts`),
        Api.get('/quizzes')
      ]);
      const titles = Object.fromEntries(quizzes.map((q) => [q.id, q.title]));

      const scores = attempts.map((a) => Number(a.score));
      document.getElementById('stat-played').textContent = attempts.length;
      document.getElementById('stat-total').textContent = scores.reduce((sum, s) => sum + s, 0);
      document.getElementById('stat-best').textContent = scores.length ? Math.max(...scores) : 0;

      const body = document.getElementById('attempts-body');
      const chartBox = document.getElementById('chart-box');

      if (attempts.length === 0) {
        body.innerHTML = '<tr><td colspan="3" class="text-muted">You have not played any quiz yet.</td></tr>';
        chartBox.innerHTML = '<p class="text-muted mb-0">Play a quiz to see your progress.</p>';
        return;
      }

      // Oldest first for the chart, newest first for the table
      const byId = [...attempts].sort((a, b) => a.id - b.id);
      const dateKey = Object.keys(attempts[0]).find((k) => /(_at|date)$/.test(k));

      body.innerHTML = [...byId]
        .reverse()
        .slice(0, 10)
        .map(
          (a) => `
          <tr>
            <td>${escapeHtml(titles[a.quiz_id] ?? 'Quiz #' + a.quiz_id)}</td>
            <td>${a.score}</td>
            <td>${dateKey ? escapeHtml(String(a[dateKey]).slice(0, 16)) : ''}</td>
          </tr>`
        )
        .join('');

      new Chart(document.getElementById('score-chart'), {
        type: 'bar',
        data: {
          labels: byId.map((a) => titles[a.quiz_id] ?? 'Quiz #' + a.quiz_id),
          datasets: [{ label: 'Score', data: byId.map((a) => Number(a.score)), backgroundColor: '#0d6efd' }]
        },
        options: { scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }
      });
    } catch (error) {
      handleError(error);
    }
  }
};