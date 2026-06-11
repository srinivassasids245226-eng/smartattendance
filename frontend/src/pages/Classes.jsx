import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { classesAPI, usersAPI } from '../services/api';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Modal from '../components/ui/Modal';

const emptyForm = { name: '', code: '', department: '', teacher: '', schedule: '', description: '' };

export default function Classes() {
  const { isAdmin } = useAuth();
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchClasses = async () => {
    try {
      const { data } = await classesAPI.getAll();
      setClasses(data.data);
    } catch (err) {
      console.error('Fetch classes error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
    if (isAdmin) {
      usersAPI.getAll({ role: 'teacher' }).then((res) => setTeachers(res.data.data));
    }
  }, [isAdmin]);

  const openCreate = () => {
    setEditingClass(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (cls) => {
    setEditingClass(cls);
    setForm({
      name: cls.name,
      code: cls.code,
      department: cls.department,
      teacher: cls.teacher?._id || '',
      schedule: cls.schedule || '',
      description: cls.description || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (!payload.teacher) delete payload.teacher;

      if (editingClass) {
        await classesAPI.update(editingClass._id, payload);
      } else {
        await classesAPI.create(payload);
      }
      setModalOpen(false);
      fetchClasses();
    } catch (err) {
      alert(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to deactivate this class?')) return;
    try {
      await classesAPI.delete(id);
      fetchClasses();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div className="space-y-6">
      {isAdmin && (
        <div className="flex justify-end">
          <button onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" /> Add Class
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {classes.map((cls) => (
          <div key={cls._id} className="card group relative transition-shadow hover:shadow-md">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{cls.name}</h3>
                <span className="mt-1 inline-block rounded-md bg-primary-100 px-2 py-0.5 text-xs font-medium text-primary-700">
                  {cls.code}
                </span>
              </div>
              {isAdmin && (
                <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <button onClick={() => openEdit(cls)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-primary-600">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleDelete(cls._id)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2 text-sm text-gray-500">
              <p><span className="font-medium text-gray-700">Department:</span> {cls.department}</p>
              <p><span className="font-medium text-gray-700">Teacher:</span> {cls.teacher?.name || 'Unassigned'}</p>
              {cls.schedule && <p><span className="font-medium text-gray-700">Schedule:</span> {cls.schedule}</p>}
            </div>

            <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-4">
              <Users className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-500">{cls.studentCount || 0} students enrolled</span>
            </div>
          </div>
        ))}
      </div>

      {classes.length === 0 && (
        <div className="card py-12 text-center text-gray-500">No classes found</div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingClass ? 'Edit Class' : 'Add Class'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Class Name</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="label">Class Code</label>
              <input className="input" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
            </div>
            <div>
              <label className="label">Department</label>
              <input className="input" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} required />
            </div>
            <div>
              <label className="label">Teacher</label>
              <select className="input" value={form.teacher} onChange={(e) => setForm({ ...form, teacher: e.target.value })}>
                <option value="">Select teacher...</option>
                {teachers.map((t) => (
                  <option key={t._id} value={t._id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label">Schedule</label>
              <input className="input" value={form.schedule} onChange={(e) => setForm({ ...form, schedule: e.target.value })} placeholder="e.g. Mon-Fri 9:00 AM - 5:00 PM" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description</label>
              <textarea className="input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{editingClass ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
