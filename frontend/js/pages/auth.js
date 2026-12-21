function showFormError(id, message) {
  const box = document.getElementById(id);
  box.textContent = message;
  box.classList.remove('d-none');
}

Pages['/login'] = {
  init() {
    document.getElementById('login-form').addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.target;
      try {
        const result = await Api.post('/auth/login', {
          email: form.elements.email.value.trim(),
          password: form.elements.password.value
        });
        Auth.save(result.token, result.user);
        updateNav();
        location.hash = '#/dashboard';
      } catch (error) {
        showFormError('login-error', error.message);
      }
    });
  }
};

Pages['/register'] = {
  init() {
    document.getElementById('register-form').addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.target;
      try {
        const result = await Api.post('/auth/register', {
          name: form.elements.name.value.trim(),
          email: form.elements.email.value.trim(),
          password: form.elements.password.value
        });
        Auth.save(result.token, result.user);
        updateNav();
        location.hash = '#/dashboard';
      } catch (error) {
        showFormError('register-error', error.message);
      }
    });
  }
};