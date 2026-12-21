Pages['/profile'] = {
  async init() {
    const form = document.getElementById('profile-form');
    const id = Auth.getUser().id;

    try {
      const user = await Api.get(`/users/${id}`);
      form.elements.name.value = user.name;
      form.elements.email.value = user.email;
      document.getElementById('profile-role').textContent = user.role;
    } catch (error) {
      handleError(error);
      return;
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const name = form.elements.name.value.trim();
      const email = form.elements.email.value.trim();
      try {
        await Api.put(`/users/${id}`, { name, email });
        Auth.save(Auth.getToken(), { ...Auth.getUser(), name, email });
        updateNav();
        showAlert('Profile updated.', 'success');
      } catch (error) {
        handleError(error);
      }
    });
  }
};