'use client';

import { useState, useEffect } from 'react';
import { summariesApi } from '@/lib/api';
import type { Summary } from '@/types';
import { Brain, Sparkles, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ResumenesPage() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [summaries, setSummaries] = useState<Summary[]>([]);
  const [loadingSummaries, setLoadingSummaries] = useState(true);

  useEffect(() => {
    loadSummaries();
  }, []);

  const loadSummaries = async () => {
    try {
      const data = await summariesApi.getAll();
      setSummaries(data);
      if (data.length > 0) {
        setSummary(data[0]);
      }
    } catch (error) {
      console.error('Error loading summaries:', error);
    } finally {
      setLoadingSummaries(false);
    }
  };

  const handleGenerate = async (type: 'general' | 'task' | 'class' | 'custom' = 'general') => {
    if (!query.trim() && type === 'custom') {
      toast.error('Por favor ingresa una consulta');
      return;
    }

    setLoading(true);
    try {
      let finalQuery = query;
      
      if (type === 'general') {
        finalQuery = 'Genera un resumen general de todas mis tareas y clases';
      } else if (type === 'task') {
        finalQuery = 'Genera un resumen de todas mis tareas pendientes y completadas';
      } else if (type === 'class') {
        finalQuery = 'Genera un resumen de todas mis clases registradas';
      }

      const result = await summariesApi.generate(finalQuery, type);
      setSummary(result);
      setSummaries([result, ...summaries]);
      setQuery('');
      toast.success('Resumen generado exitosamente');
      // Recargar lista completa
      await loadSummaries();
    } catch (error: any) {
      toast.error(error.message || 'Error al generar resumen');
    } finally {
      setLoading(false);
    }
  };

  const quickQueries = [
    { label: 'Resumen General', type: 'general' as const, query: '' },
    { label: 'Resumen de Tareas', type: 'task' as const, query: '' },
    { label: 'Resumen de Clases', type: 'class' as const, query: '' },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Resúmenes con IA</h1>
        <p className="text-gray-600">Genera resúmenes inteligentes de tu actividad académica</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <Brain className="w-6 h-6 mr-2 text-primary-600" />
              Generar Resumen
            </h2>

            {/* Quick Actions */}
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-3">Consultas rápidas:</p>
              <div className="grid grid-cols-1 gap-2">
                {quickQueries.map((item) => (
                  <button
                    key={item.type}
                    onClick={() => handleGenerate(item.type)}
                    disabled={loading}
                    className="text-left px-4 py-3 bg-gray-50 hover:bg-primary-50 border border-gray-200 rounded-lg transition-colors disabled:opacity-50"
                  >
                    <div className="flex items-center">
                      <Sparkles className="w-4 h-4 mr-2 text-primary-600" />
                      <span className="font-medium text-gray-900">{item.label}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Query */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Consulta personalizada
              </label>
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ej: ¿Cuáles son mis próximas tareas pendientes? ¿Qué temas he cubierto en mis clases?"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 bg-white"
                rows={4}
                disabled={loading}
              />
              <button
                onClick={() => handleGenerate('custom')}
                disabled={loading || !query.trim()}
                className="mt-3 w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Generando...
                  </>
                ) : (
                  <>
                    <Brain className="w-5 h-5 mr-2" />
                    Generar Resumen
                  </>
                )}
              </button>
            </div>
          </div>

          {/* History */}
          {summaries.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Historial</h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {summaries.map((s) => (
                  <button
                    key={s._id}
                    onClick={() => setSummary(s)}
                    className="w-full text-left p-3 bg-gray-50 hover:bg-primary-50 rounded-lg transition-colors"
                  >
                    <p className="text-sm font-medium text-gray-900 mb-1">
                      {s.type === 'general' && 'Resumen General'}
                      {s.type === 'task' && 'Resumen de Tareas'}
                      {s.type === 'class' && 'Resumen de Clases'}
                      {s.type === 'custom' && 'Consulta Personalizada'}
                    </p>
                    {s.query && (
                      <p className="text-xs text-gray-600 mb-2 line-clamp-1">{s.query}</p>
                    )}
                    <p className="text-xs text-gray-500">
                      {new Date(s.createdAt).toLocaleDateString('es-ES')}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Result Section */}
        <div>
          {summary ? (
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                  <Sparkles className="w-6 h-6 mr-2 text-primary-600" />
                  Resumen Generado
                </h2>
                <span className="text-xs text-gray-500">
                  {new Date(summary.createdAt).toLocaleDateString('es-ES')}
                </span>
              </div>
              <div className="prose max-w-none">
                <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {summary.content}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 flex items-center justify-center h-96">
              <div className="text-center">
                <Brain className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Selecciona una opción o ingresa una consulta</p>
                <p className="text-sm text-gray-400 mt-2">
                  La IA analizará tus tareas y clases para generar un resumen
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


