import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, GraduationCap, Users } from 'lucide-react';
import { classAPI } from '../services/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import { Card } from '../components/ui/Card';

const emptyForm = { name: '', section: '', subject: '', schedule: '' };

export default function Classes() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchClasses = async () => {
    setLoading(true);
    try {
      const { data } = await classAPI.getAll();
      setClasses(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (cls) => {
    setEditing(cls);
    setForm({
      name: cls.name,
      section: cls.section,
      subject: cls.subject,
      schedule: cls.schedule || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await classAPI.update(editing._id, form);
      } else {
        await classAPI.create(form);
      }
      setModalOpen(false);
      fetchClasses();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save class');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this class?')) return;
    try {
      await classAPI.delete(id);
      fetchClasses();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete class');
    }
  };

  return (
    <div className="page-container space-y-6">
      <div className="flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Class
        </Button>
      </div>

      {loading ? (
        <Spinner />
      ) : classes.length === 0 ? (
        <Card>
          <EmptyState
            icon={GraduationCap}
            title="No classes yet"
            description="Create your first class to start managing attendance"
            action={<Button onClick={openCreate}>Add Class</Button>}
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {classes.map((cls) => (
            <Card key={cls._id} className="group transition-shadow hover:shadow-md">
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100">
                    <GraduationCap className="h-6 w-6 text-primary-600" />
                  </div>
                  <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      onClick={() => openEdit(cls)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-primary-600"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(cls._id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">
                  {cls.name} — Section {cls.section}
                </h3>
                <p className="mt-1 text-sm text-slate-500">{cls.subject}</p>
                {cls.schedule && (
                  <p className="mt-2 text-xs text-slate-400">{cls.schedule}</p>
                )}
                <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-1.5 text-sm text-slate-600">
                    <Users className="h-4 w-4 text-slate-400" />
                    {cls.studentCount} students
                  </div>
                  {cls.teacher && (
                    <p className="text-sm text-slate-500">{cls.teacher.name}</p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Class' : 'Add Class'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Class Name"
            placeholder="e.g. Computer Science"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            label="Section"
            placeholder="e.g. A"
            value={form.section}
            onChange={(e) => setForm({ ...form, section: e.target.value })}
            required
          />
          <Input
            label="Subject"
            placeholder="e.g. Data Structures"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            required
          />
          <Input
            label="Schedule"
            placeholder="e.g. Mon-Fri 9:00 AM"
            value={form.schedule}
            onChange={(e) => setForm({ ...form, schedule: e.target.value })}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
