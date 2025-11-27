'use client';

import { useEffect, useState } from 'react';
import { classesApi } from '@/lib/api';
import type { Class, Material } from '@/types';
import { Plus, Calendar, Trash2, Edit2, BookOpen, Link as LinkIcon } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function ClasesPage() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [formData, setFormData] = useState<{
    title: string;
    subject: string;
    date: string;
    notes: string;
    materials: Material[];
  }>({
    title: '',
    subject: '',
    date: '',
    notes: '',
    materials: [{ type: 'note', content: '', title: '' }],
  });

  useEffect(() => {
    loadClasses();
  }, []);

  const loadClasses = async () => {
    try {
      const data = await classesApi.getAll();
      setClasses(data);
    } catch (error) {
      toast.error('Error al cargar clases');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const materials = formData.materials.filter((m) => m.content.trim() !== '');
      if (editingClass) {
        await classesApi.update(editingClass._id, { ...formData, materials });
        toast.success('Clase actualizada');
      } else {
        await classesApi.create({ ...formData, materials });
        toast.success('Clase creada');
      }
      setShowModal(false);
      setEditingClass(null);
      setFormData({
        title: '',
        subject: '',
        date: '',
        notes: '',
        materials: [{ type: 'note', content: '', title: '' }],
      });
      loadClasses();
    } catch (error: any) {
      toast.error(error.message || 'Error al guardar clase');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar esta clase?')) return;
    try {
      await classesApi.delete(id);
      toast.success('Clase eliminada');
      loadClasses();
    } catch (error) {
      toast.error('Error al eliminar clase');
    }
  };

  const handleEdit = (classItem: Class) => {
    setEditingClass(classItem);
    setFormData({
      title: classItem.title,
      subject: classItem.subject,
      date: classItem.date.split('T')[0],
      notes: classItem.notes,
      materials: classItem.materials.length > 0 
        ? classItem.materials 
        : [{ type: 'note', content: '', title: '' }],
    });
    setShowModal(true);
  };

  const addMaterial = () => {
    setFormData({
      ...formData,
      materials: [...formData.materials, { type: 'note' as const, content: '', title: '' }],
    });
  };

  const removeMaterial = (index: number) => {
    setFormData({
      ...formData,
      materials: formData.materials.filter((_, i) => i !== index),
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Clases</h1>
          <p className="text-gray-600">Registra y gestiona tus clases</p>
        </div>
        <button
          onClick={() => {
            setEditingClass(null);
            setFormData({
              title: '',
              subject: '',
              date: '',
              notes: '',
              materials: [{ type: 'note', content: '', title: '' }],
            });
            setShowModal(true);
          }}
          className="flex items-center space-x-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Nueva Clase</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {classes.map((classItem) => (
          <div
            key={classItem._id}
            className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1">{classItem.title}</h3>
                <p className="text-sm text-primary-600 mb-2">{classItem.subject}</p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleEdit(classItem)}
                  className="text-gray-400 hover:text-primary-600"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(classItem._id)}
                  className="text-gray-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center text-xs text-gray-500 mb-4">
              <Calendar className="w-4 h-4 mr-1" />
              {format(new Date(classItem.date), "d 'de' MMMM, yyyy")}
            </div>

            {classItem.notes && (
              <p className="text-sm text-gray-600 mb-4 line-clamp-3">{classItem.notes}</p>
            )}

            {classItem.materials.length > 0 && (
              <div className="border-t border-gray-200 pt-4">
                <p className="text-xs font-medium text-gray-700 mb-2">Materiales:</p>
                <div className="space-y-1">
                  {classItem.materials.map((material, idx) => (
                    <div key={idx} className="flex items-center text-xs text-gray-600">
                      {material.type === 'link' ? (
                        <LinkIcon className="w-3 h-3 mr-1" />
                      ) : (
                        <BookOpen className="w-3 h-3 mr-1" />
                      )}
                      <span className="truncate">{material.title || material.content}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {classes.length === 0 && (
        <p className="text-gray-500 text-center py-12">No hay clases registradas</p>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6 my-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              {editingClass ? 'Editar Clase' : 'Nueva Clase'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Título
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900 bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Materia
                  </label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900 bg-white"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fecha
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900 bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notas
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900 bg-white"
                  rows={4}
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Materiales
                  </label>
                  <button
                    type="button"
                    onClick={addMaterial}
                    className="text-sm text-primary-600 hover:text-primary-700"
                  >
                    + Agregar material
                  </button>
                </div>
                <div className="space-y-2">
                  {formData.materials.map((material, index) => (
                    <div key={index} className="flex space-x-2">
                      <select
                        value={material.type}
                        onChange={(e) => {
                          const newMaterials = [...formData.materials];
                          newMaterials[index].type = e.target.value as 'link' | 'note';
                          setFormData({ ...formData, materials: newMaterials });
                        }}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-gray-900 bg-white"
                      >
                        <option value="note">Nota</option>
                        <option value="link">Enlace</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Título (opcional)"
                        value={material.title || ''}
                        onChange={(e) => {
                          const newMaterials = [...formData.materials];
                          newMaterials[index].title = e.target.value;
                          setFormData({ ...formData, materials: newMaterials });
                        }}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-900 bg-white"
                      />
                      <input
                        type="text"
                        placeholder="Contenido"
                        value={material.content}
                        onChange={(e) => {
                          const newMaterials = [...formData.materials];
                          newMaterials[index].content = e.target.value;
                          setFormData({ ...formData, materials: newMaterials });
                        }}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-900 bg-white"
                        required
                      />
                      {formData.materials.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeMaterial(index)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700"
                >
                  {editingClass ? 'Actualizar' : 'Crear'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingClass(null);
                    setFormData({
                      title: '',
                      subject: '',
                      date: '',
                      notes: '',
                      materials: [{ type: 'note', content: '', title: '' }],
                    });
                  }}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

