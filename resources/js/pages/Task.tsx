import { router, useForm } from "@inertiajs/react";
import { useState } from "react";

export interface Task {
    id: number;
    title: string;
    description: string;
    status: string;
    due_date: string;
    user_id: number;
}

interface PaginatedTasks {
    data: Task[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
}

export default function Task({ tasks }: { tasks: PaginatedTasks }) {
    const [editingId, setEditingId] = useState<number | null>(null);

    const form = useForm({
        title: '',
        description: '',
        status: 'pending',
        due_date: '2025-10-27'
    })

    const handleSubmit = () => {
        if (editingId) {
            form.put(`/tasks/${editingId}`, {
                onSuccess: () => {
                    console.log('Task atualizada com sucesso!')
                    form.reset()
                    setEditingId(null)
                },
                onError: (errors) => {
                    console.error('Erros de validação:', errors)
                }
            })
        } else {
            form.post('/tasks', {
                onSuccess: () => {
                    console.log('Task criada com sucesso!')
                    form.reset()
                },
                onError: (errors) => {
                    console.error('Erros de validação:', errors)
                }
            })
        }
    }

    const handleDelete = (id: number) => {
        if (confirm('Tem certeza que deseja deletar esta task?')) {
            router.delete(`/tasks/${id}`, {
                onSuccess: () => {
                    console.log('Task deletada com sucesso!')
                },
                onError: (errors) => {
                    console.error('Erro ao deletar:', errors)
                }
            })
        }
    }

    const startEdit = (task: Task) => {
        setEditingId(task.id);
        form.setData({
            title: task.title,
            description: task.description || '',
            status: task.status || 'pending',
            due_date: task.due_date || '2025-10-27'
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    const cancelEdit = () => {
        setEditingId(null);
        form.reset();
    }
    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '30px', color: '#1f2937' }}>
                📋 Task Manager
            </h1>

            <div style={{
                backgroundColor: editingId ? '#fef3c7' : '#f9fafb',
                padding: '20px',
                borderRadius: '8px',
                marginBottom: '30px',
                border: editingId ? '2px solid #f59e0b' : '1px solid #e5e7eb'
            }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '15px', color: '#374151' }}>
                    {editingId ? '✏️ Editar Task' : '➕ Nova Task'}
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <input
                        type="text"
                        placeholder="Título da task"
                        value={form.data.title}
                        onChange={(e) => form.setData('title', e.target.value)}
                        style={{
                            padding: '10px 12px',
                            borderRadius: '6px',
                            border: '1px solid #d1d5db',
                            fontSize: '14px',
                            outline: 'none'
                        }}
                    />
                    <textarea
                        placeholder="Descrição (opcional)"
                        value={form.data.description}
                        onChange={(e) => form.setData('description', e.target.value)}
                        rows={3}
                        style={{
                            padding: '10px 12px',
                            borderRadius: '6px',
                            border: '1px solid #d1d5db',
                            fontSize: '14px',
                            outline: 'none',
                            resize: 'vertical'
                        }}
                    />
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                            onClick={handleSubmit}
                            disabled={form.processing}
                            style={{
                                flex: 1,
                                padding: '10px 20px',
                                backgroundColor: form.processing ? '#9ca3af' : (editingId ? '#10b981' : '#3b82f6'),
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                fontSize: '14px',
                                fontWeight: '600',
                                cursor: form.processing ? 'not-allowed' : 'pointer',
                                transition: 'background-color 0.2s'
                            }}
                        >
                            {form.processing ? '⏳ Processando...' : (editingId ? '✅ Atualizar' : '✅ Adicionar')}
                        </button>
                        {editingId && (
                            <button
                                onClick={cancelEdit}
                                style={{
                                    padding: '10px 20px',
                                    backgroundColor: '#6b7280',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '6px',
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    cursor: 'pointer'
                                }}
                            >
                                ❌ Cancelar
                            </button>
                        )}
                    </div>
                </div>

                {Object.keys(form.errors).length > 0 && (
                    <div style={{
                        marginTop: '15px',
                        padding: '12px',
                        backgroundColor: '#fef2f2',
                        border: '1px solid #fecaca',
                        borderRadius: '6px',
                        color: '#dc2626'
                    }}>
                        <strong>❌ Erros:</strong>
                        <ul style={{ margin: '8px 0 0 20px', padding: 0 }}>
                            {Object.entries(form.errors).map(([field, error]) => (
                                <li key={field}>{field}: {error}</li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>

            <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '15px', color: '#374151' }}>
                    📝 Minhas Tasks ({tasks.total})
                </h2>

                {tasks.data.length === 0 ? (
                    <div style={{
                        textAlign: 'center',
                        padding: '40px',
                        backgroundColor: '#f9fafb',
                        borderRadius: '8px',
                        color: '#6b7280'
                    }}>
                        <p style={{ fontSize: '1.1rem' }}>📭 Nenhuma task encontrada</p>
                        <p style={{ fontSize: '0.9rem', marginTop: '8px' }}>Crie sua primeira task acima!</p>
                    </div>
                ) : (
                    <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {tasks.data.map(task => (
                            <div
                                key={task.id}
                                style={{
                                    backgroundColor: editingId === task.id ? '#fef3c7' : 'white',
                                    padding: '16px',
                                    borderRadius: '8px',
                                    border: editingId === task.id ? '2px solid #f59e0b' : '1px solid #e5e7eb',
                                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                    <div style={{ flex: 1 }}>
                                        <h3 style={{
                                            fontSize: '1.1rem',
                                            fontWeight: '600',
                                            color: '#1f2937',
                                            marginBottom: '8px'
                                        }}>
                                            {task.title}
                                        </h3>
                                        {task.description && (
                                            <p style={{
                                                color: '#6b7280',
                                                fontSize: '0.9rem',
                                                marginBottom: '8px'
                                            }}>
                                                {task.description}
                                            </p>
                                        )}
                                        <div style={{ display: 'flex', gap: '12px', fontSize: '0.85rem', color: '#9ca3af' }}>
                                            {task.status && (
                                                <span>🏷️ Status: <strong>{task.status}</strong></span>
                                            )}
                                            {task.due_date && (
                                                <span>📅 {task.due_date}</span>
                                            )}
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px', marginLeft: '16px' }}>
                                        <button
                                            onClick={() => startEdit(task)}
                                            style={{
                                                padding: '6px 12px',
                                                backgroundColor: '#f59e0b',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '4px',
                                                fontSize: '0.85rem',
                                                cursor: 'pointer',
                                                fontWeight: '500'
                                            }}
                                        >
                                            ✏️ Editar
                                        </button>
                                        <button
                                            onClick={() => handleDelete(task.id)}
                                            style={{
                                                padding: '6px 12px',
                                                backgroundColor: '#ef4444',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '4px',
                                                fontSize: '0.85rem',
                                                cursor: 'pointer',
                                                fontWeight: '500'
                                            }}
                                        >
                                            🗑️ Deletar
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    {/* Paginação */}
                    {tasks.last_page > 1 && (
                        <div style={{ 
                            display: 'flex', 
                            justifyContent: 'center', 
                            gap: '8px', 
                            marginTop: '20px',
                            alignItems: 'center'
                        }}>
                            {tasks.links.map((link, index) => (
                                <button
                                    key={index}
                                    onClick={() => link.url && router.get(link.url)}
                                    disabled={!link.url || link.active}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    style={{
                                        padding: '8px 12px',
                                        backgroundColor: link.active ? '#3b82f6' : 'white',
                                        color: link.active ? 'white' : '#374151',
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '6px',
                                        cursor: link.url ? 'pointer' : 'not-allowed',
                                        fontSize: '14px',
                                        fontWeight: link.active ? '600' : '400',
                                        opacity: !link.url ? 0.5 : 1,
                                        minWidth: '40px'
                                    }}
                                />
                            ))}
                        </div>
                    )}
                    </>
                )}
            </div>
        </div>
    );
}
