import React, { useState, useEffect } from 'react';
import { Users, UserPlus, Edit2, ToggleLeft, ToggleRight, X, AlertCircle } from 'lucide-react';
import api from '../services/api';
import type { ClienteResponse, CriarClienteRequest } from '../types';

export default function Clientes() {
  const [clientes, setClientes] = useState<ClienteResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form / Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [endereco, setEndereco] = useState('');
  const [formErrors, setFormErrors] = useState<{ nome?: string; email?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchClientes = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get<ClienteResponse[]>('/clientes');
      setClientes(response.data);
    } catch (err: any) {
      setError('Não foi possível carregar a lista de clientes. Verifique sua conexão.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClientes();
  }, []);

  const openAddModal = () => {
    setIsEditing(false);
    setSelectedId(null);
    setNome('');
    setEmail('');
    setTelefone('');
    setEndereco('');
    setFormErrors({});
    setSubmitError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (cliente: ClienteResponse) => {
    setIsEditing(true);
    setSelectedId(cliente.id);
    setNome(cliente.nome);
    setEmail(cliente.email || '');
    setTelefone(cliente.telefone || '');
    setEndereco(cliente.endereco || '');
    setFormErrors({});
    setSubmitError(null);
    setIsModalOpen(true);
  };

  const validateForm = () => {
    const errors: { nome?: string; email?: string } = {};
    if (!nome.trim()) {
      errors.nome = 'O nome é obrigatório.';
    }
    if (email.trim() && !/\S+@\S+\.\S+/.test(email)) {
      errors.email = 'Digite um e-mail válido.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validateForm()) return;

    setIsSubmitting(true);
    const payload: CriarClienteRequest = {
      nome: nome.trim(),
      telefone: telefone.trim() || undefined,
      email: email.trim() || undefined,
      endereco: endereco.trim() || undefined,
    };

    try {
      if (isEditing && selectedId !== null) {
        await api.put(`/clientes/${selectedId}`, payload);
      } else {
        await api.post('/clientes', payload);
      }
      setIsModalOpen(false);
      fetchClientes();
    } catch (err: any) {
      if (err.response?.data?.mensagem) {
        setSubmitError(err.response.data.mensagem);
      } else {
        setSubmitError('Erro ao salvar os dados do cliente. Tente novamente.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (cliente: ClienteResponse) => {
    try {
      if (cliente.ativo) {
        await api.put(`/clientes/${cliente.id}/inativar`);
      } else {
        await api.put(`/clientes/${cliente.id}/ativar`);
      }
      fetchClientes();
    } catch (err) {
      alert('Não foi possível alterar o status do cliente.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Clientes</h1>
          <p className="text-sm text-gray-500 mt-0.5">Gerencie os clientes cadastrados no sistema.</p>
        </div>
        <button
          onClick={openAddModal}
          className="px-4 py-2.5 rounded-xl bg-ice-600 text-white text-sm font-semibold
            hover:bg-ice-700 active:bg-ice-800 transition-colors flex items-center gap-2 shadow-sm"
        >
          <UserPlus size={16} />
          Novo Cliente
        </button>
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 flex flex-col items-center justify-center">
          <div className="w-8 h-8 border-3 border-ice-200 border-t-ice-600 rounded-full animate-spin mb-3" />
          <p className="text-sm text-gray-500">Carregando clientes...</p>
        </div>
      ) : error ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center max-w-lg mx-auto">
          <AlertCircle className="mx-auto text-red-500 mb-3" size={40} strokeWidth={1.5} />
          <h3 className="text-base font-semibold text-gray-800">Falha ao carregar dados</h3>
          <p className="text-sm text-gray-500 mt-1">{error}</p>
          <button
            onClick={fetchClientes}
            className="mt-4 px-4 py-2 text-xs font-semibold text-ice-700 bg-ice-50 rounded-xl hover:bg-ice-100 transition-colors"
          >
            Tentar Novamente
          </button>
        </div>
      ) : clientes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center">
          <Users size={48} className="mx-auto text-ice-300 mb-4" strokeWidth={1.2} />
          <p className="text-gray-500 text-sm font-medium">Nenhum cliente cadastrado.</p>
          <p className="text-xs text-gray-400 mt-1">Clique em "Novo Cliente" para começar.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/75 border-b border-gray-100 text-gray-400 text-xs font-semibold uppercase tracking-wider">
                  <th className="px-6 py-4">Nome</th>
                  <th className="px-6 py-4">E-mail</th>
                  <th className="px-6 py-4">Telefone</th>
                  <th className="px-6 py-4">Endereço</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-sm text-gray-700">
                {clientes.map((cliente) => (
                  <tr key={cliente.id} className="hover:bg-ice-50/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{cliente.nome}</td>
                    <td className="px-6 py-4 text-gray-500">{cliente.email || '—'}</td>
                    <td className="px-6 py-4 text-gray-500">{cliente.telefone || '—'}</td>
                    <td className="px-6 py-4 text-gray-500 max-w-xs truncate">{cliente.endereco || '—'}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border
                        ${cliente.ativo
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : 'bg-gray-100 text-gray-600 border-gray-200'
                        }`}
                      >
                        {cliente.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(cliente)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-ice-700 hover:bg-ice-50 transition-colors"
                          title="Editar"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(cliente)}
                          className={`p-1.5 rounded-lg transition-colors
                            ${cliente.ativo
                              ? 'text-gray-400 hover:text-red-600 hover:bg-red-50'
                              : 'text-gray-400 hover:text-emerald-600 hover:bg-emerald-50'
                            }`}
                          title={cliente.ativo ? 'Inativar' : 'Ativar'}
                        >
                          {cliente.ativo ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile/Tablet Card View */}
          <div className="md:hidden divide-y divide-gray-50">
            {clientes.map((cliente) => (
              <div key={cliente.id} className="p-4 space-y-3 hover:bg-ice-50/20 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h4 className="font-semibold text-gray-900">{cliente.nome}</h4>
                    <p className="text-xs text-gray-400 mt-0.5">ID: {cliente.id}</p>
                  </div>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border
                    ${cliente.ativo
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                      : 'bg-gray-100 text-gray-600 border-gray-200'
                    }`}
                  >
                    {cliente.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase font-semibold">E-mail</p>
                    <p className="truncate mt-0.5">{cliente.email || '—'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase font-semibold">Telefone</p>
                    <p className="mt-0.5">{cliente.telefone || '—'}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-[10px] text-gray-400 uppercase font-semibold">Endereço</p>
                    <p className="truncate mt-0.5">{cliente.endereco || '—'}</p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-50">
                  <button
                    onClick={() => openEditModal(cliente)}
                    className="flex items-center gap-1 text-xs font-semibold text-ice-700 hover:text-ice-800"
                  >
                    <Edit2 size={14} />
                    Editar
                  </button>
                  <button
                    onClick={() => handleToggleStatus(cliente)}
                    className={`flex items-center gap-1 text-xs font-semibold
                      ${cliente.ativo ? 'text-red-600 hover:text-red-700' : 'text-emerald-600 hover:text-emerald-700'}`}
                  >
                    {cliente.ativo ? 'Inativar' : 'Ativar'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal - Criar/Editar Cliente */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-base font-bold text-gray-800">
                {isEditing ? 'Editar Cliente' : 'Novo Cliente'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {submitError && (
                <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-xs flex items-start gap-2">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  value={nome}
                  onChange={(e) => {
                    setNome(e.target.value);
                    if (formErrors.nome) setFormErrors((prev) => ({ ...prev, nome: undefined }));
                  }}
                  placeholder="Ex: João da Silva"
                  className={`w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-ice-500/30
                    ${formErrors.nome ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200 focus:border-ice-500'}`}
                  disabled={isSubmitting}
                />
                {formErrors.nome && (
                  <span className="text-[10px] text-red-500 mt-1 block pl-1">{formErrors.nome}</span>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                  E-mail
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (formErrors.email) setFormErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="exemplo@email.com"
                  className={`w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-ice-500/30
                    ${formErrors.email ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200 focus:border-ice-500'}`}
                  disabled={isSubmitting}
                />
                {formErrors.email && (
                  <span className="text-[10px] text-red-500 mt-1 block pl-1">{formErrors.email}</span>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                  Telefone
                </label>
                <input
                  type="text"
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                  placeholder="Ex: (11) 99999-9999"
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-ice-500/30 focus:border-ice-500"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                  Endereço
                </label>
                <input
                  type="text"
                  value={endereco}
                  onChange={(e) => setEndereco(e.target.value)}
                  placeholder="Rua, número, bairro, cidade"
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-ice-500/30 focus:border-ice-500"
                  disabled={isSubmitting}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50 transition-colors"
                  disabled={isSubmitting}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-ice-600 text-white text-sm font-semibold hover:bg-ice-700 active:bg-ice-800 transition-colors flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    'Salvar'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
