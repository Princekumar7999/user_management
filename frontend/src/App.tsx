import { useEffect, useMemo, useState, useTransition } from 'react';
import { userApi } from './api';
import type { User, UserInput } from './types';

const emptyForm: UserInput = {
  name: '',
  email: '',
  primaryMobile: '',
  secondaryMobile: '',
  aadhaar: '',
  pan: '',
  dateOfBirth: '',
  placeOfBirth: '',
  currentAddress: '',
  permanentAddress: ''
};

const formatDate = (value: string) => new Date(value).toLocaleDateString();

export default function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState<UserInput>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [search, setSearch] = useState('');
  const [meta, setMeta] = useState({ page: 1, limit: 5, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    userApi
      .list({ page, limit, search })
      .then((response) => {
        if (!active) {
          return;
        }
        setUsers(response.data);
        setMeta(response.meta);
      })
      .catch((requestError: Error) => {
        if (active) {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [page, limit, search]);

  const title = useMemo(() => (editingId ? 'Edit user' : 'Create user'), [editingId]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    try {
      if (editingId) {
        await userApi.update(editingId, form);
        setSuccess('User updated successfully');
      } else {
        await userApi.create(form);
        setSuccess('User created successfully');
      }

      resetForm();
      startTransition(() => setPage(1));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Something went wrong');
    }
  };

  const onEdit = (user: User) => {
    setEditingId(user.id);
    setForm({
      name: user.name,
      email: user.email,
      primaryMobile: user.primaryMobile,
      secondaryMobile: user.secondaryMobile ?? '',
      aadhaar: user.aadhaar,
      pan: user.pan,
      dateOfBirth: user.dateOfBirth.slice(0, 10),
      placeOfBirth: user.placeOfBirth,
      currentAddress: user.currentAddress,
      permanentAddress: user.permanentAddress
    });
  };

  const onDelete = async (id: string) => {
    if (!window.confirm('Delete this user?')) {
      return;
    }

    setError(null);
    setSuccess(null);

    try {
      await userApi.remove(id);
      setSuccess('User deleted successfully');
      setPage(1);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Something went wrong');
    }
  };

  return (
    <div className="shell">
      <div className="backdrop backdrop-a" />
      <div className="backdrop backdrop-b" />

      <header className="hero">
        <p className="eyebrow">Requip assignment</p>
        <h1>User management with MySQL, Prisma, and React</h1>
        <p className="hero-copy">
          Create, update, search, paginate, and soft delete user records with a UI designed for
          fast review and easy testing.
        </p>
        <div className="hero-stats">
          <div>
            <strong>{meta.total}</strong>
            <span>Total users</span>
          </div>
          <div>
            <strong>{meta.totalPages}</strong>
            <span>Pages</span>
          </div>
          <div>
            <strong>{isPending ? 'Updating' : 'Ready'}</strong>
            <span>UI state</span>
          </div>
        </div>
      </header>

      <main className="layout">
        <section className="panel form-panel">
          <div className="panel-header">
            <div>
              <p className="panel-kicker">User form</p>
              <h2>{title}</h2>
            </div>
            <button className="ghost-button" type="button" onClick={resetForm}>
              Clear
            </button>
          </div>

          <form className="form-grid" onSubmit={onSubmit}>
            {([
              ['name', 'Name'],
              ['email', 'Email'],
              ['primaryMobile', 'Primary Mobile'],
              ['secondaryMobile', 'Secondary Mobile'],
              ['aadhaar', 'Aadhaar'],
              ['pan', 'PAN'],
              ['dateOfBirth', 'Date of Birth'],
              ['placeOfBirth', 'Place of Birth'],
              ['currentAddress', 'Current Address'],
              ['permanentAddress', 'Permanent Address']
            ] as const).map(([key, label]) => (
              <label key={key} className={key.includes('Address') ? 'field field-wide' : 'field'}>
                <span>{label}</span>
                {key.includes('Address') ? (
                  <textarea
                    value={form[key]}
                    onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))}
                    rows={3}
                  />
                ) : (
                  <input
                    type={key === 'dateOfBirth' ? 'date' : 'text'}
                    value={form[key]}
                    onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))}
                  />
                )}
              </label>
            ))}

            <div className="form-actions">
              <button className="primary-button" type="submit">
                {editingId ? 'Update user' : 'Create user'}
              </button>
              {editingId ? (
                <button className="secondary-button" type="button" onClick={resetForm}>
                  Cancel edit
                </button>
              ) : null}
            </div>
          </form>

          {error ? <p className="message error">{error}</p> : null}
          {success ? <p className="message success">{success}</p> : null}
        </section>

        <section className="panel table-panel">
          <div className="panel-header table-toolbar">
            <div>
              <p className="panel-kicker">User list</p>
              <h2>Records</h2>
            </div>
            <div className="toolbar-controls">
              <input
                className="search-input"
                value={search}
                placeholder="Search by name, email, Aadhaar, PAN"
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
              />
              <select value={limit} onChange={(event) => setLimit(Number(event.target.value))}>
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>Identity</th>
                  <th>DOB</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5}>Loading users...</td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={5}>No users found.</td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <strong>{user.name}</strong>
                        <div className="muted">{user.email}</div>
                      </td>
                      <td>
                        <div>{user.primaryMobile}</div>
                        <div className="muted">{user.secondaryMobile ?? 'No secondary mobile'}</div>
                      </td>
                      <td>
                        <div>{user.aadhaar}</div>
                        <div className="muted">{user.pan}</div>
                      </td>
                      <td>{formatDate(user.dateOfBirth)}</td>
                      <td>
                        <div className="row-actions">
                          <button type="button" onClick={() => onEdit(user)}>
                            Edit
                          </button>
                          <button type="button" className="danger" onClick={() => onDelete(user.id)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1}>
              Previous
            </button>
            <span>
              Page {meta.page} of {meta.totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((current) => Math.min(meta.totalPages, current + 1))}
              disabled={page >= meta.totalPages}
            >
              Next
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}