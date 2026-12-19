Pages['/admin/categories-users'] = {
  async init() {
    const myId = Number(Auth.getUser().id);

    // ---------- Categories ----------
    const catForm = document.getElementById('category-form');
    const catBody = document.getElementById('categories-body');
    const catSubmit = document.getElementById('category-submit');
    const catCancel = document.getElementById('category-cancel');
    let categories = [];

    const resetCategoryForm = () => {
      catForm.reset();
      catSubmit.textContent = 'Add';
      catCancel.classList.add('d-none');
    };

    const loadCategories = async () => {
      categories = await Api.get('/categories');
      catBody.innerHTML = categories
        .map(
          (c) => `
          <tr>
            <td>${c.id}</td>
            <td>${escapeHtml(c.name)}</td>
            <td class="text-end">
              <button class="btn btn-sm btn-outline-primary" data-action="edit" data-id="${c.id}">Edit</button>
              <button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${c.id}">Delete</button>
            </td>
          </tr>`
        )
        .join('');
    };

    catBody.addEventListener('click', async (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      const category = categories.find((c) => c.id === Number(button.dataset.id));

      if (button.dataset.action === 'edit') {
        catForm.elements.id.value = category.id;
        catForm.elements.name.value = category.name;
        catSubmit.textContent = 'Update';
        catCancel.classList.remove('d-none');
      }

      if (button.dataset.action === 'delete') {
        if (!confirm(`Delete category "${category.name}"?`)) return;
        try {
          await Api.delete(`/categories/${category.id}`);
          showAlert('Category deleted.', 'success');
          await loadCategories();
        } catch (error) {
          handleError(error);
        }
      }
    });

    catCancel.addEventListener('click', resetCategoryForm);

    catForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const id = catForm.elements.id.value;
      const body = { name: catForm.elements.name.value.trim() };
      try {
        if (id) {
          await Api.put(`/categories/${id}`, body);
          showAlert('Category updated.', 'success');
        } else {
          await Api.post('/categories', body);
          showAlert('Category added.', 'success');
        }
        resetCategoryForm();
        await loadCategories();
      } catch (error) {
        handleError(error);
      }
    });

    // ---------- Users ----------
    const userForm = document.getElementById('user-form');
    const userBody = document.getElementById('users-body');
    const userSubmit = document.getElementById('user-submit');
    const userCancel = document.getElementById('user-cancel');
    const passwordGroup = document.getElementById('user-password-group');
    let users = [];

    const resetUserForm = () => {
      userForm.reset();
      userSubmit.textContent = 'Add user';
      userCancel.classList.add('d-none');
      passwordGroup.classList.remove('d-none');
      userForm.elements.password.required = true;
    };

    const loadUsers = async () => {
      users = await Api.get('/users');
      userBody.innerHTML = users
        .map(
          (u) => `
          <tr>
            <td>${u.id}</td>
            <td>${escapeHtml(u.name)}</td>
            <td>${escapeHtml(u.email)}</td>
            <td><span class="badge ${u.role === 'admin' ? 'bg-danger' : 'bg-secondary'}">${escapeHtml(u.role)}</span></td>
            <td class="text-end">
              <button class="btn btn-sm btn-outline-primary" data-action="edit" data-id="${u.id}">Edit</button>
              ${
                u.id === myId
                  ? ''
                  : `<button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${u.id}">Delete</button>`
              }
            </td>
          </tr>`
        )
        .join('');
    };

    userBody.addEventListener('click', async (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      const user = users.find((u) => u.id === Number(button.dataset.id));

      if (button.dataset.action === 'edit') {
        userForm.elements.id.value = user.id;
        userForm.elements.name.value = user.name;
        userForm.elements.email.value = user.email;
        userForm.elements.role.value = user.role;
        passwordGroup.classList.add('d-none'); // password is only set when creating
        userForm.elements.password.required = false;
        userSubmit.textContent = 'Update user';
        userCancel.classList.remove('d-none');
      }

      if (button.dataset.action === 'delete') {
        if (!confirm(`Delete user "${user.name}"?`)) return;
        try {
          await Api.delete(`/users/${user.id}`);
          showAlert('User deleted.', 'success');
          await loadUsers();
        } catch (error) {
          handleError(error);
        }
      }
    });

    userCancel.addEventListener('click', resetUserForm);

    userForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const id = userForm.elements.id.value;
      const body = {
        name: userForm.elements.name.value.trim(),
        email: userForm.elements.email.value.trim(),
        role: userForm.elements.role.value
      };
      try {
        if (id) {
          await Api.put(`/users/${id}`, body);
          showAlert('User updated.', 'success');
        } else {
          body.password = userForm.elements.password.value;
          await Api.post('/users', body);
          showAlert('User added.', 'success');
        }
        resetUserForm();
        await loadUsers();
      } catch (error) {
        handleError(error);
      }
    });

    try {
      await Promise.all([loadCategories(), loadUsers()]);
    } catch (error) {
      handleError(error);
    }
  }
};