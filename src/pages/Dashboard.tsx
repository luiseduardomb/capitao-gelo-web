import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  Eye,
  X,
  CreditCard,
  User,
  Calendar,
  AlertCircle,
  CheckCircle,
  Ban,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import type { VendaResponse } from '../types';

interface VendaDashboardResponse {
  id: number;
  cliente: string;
  total: number;
  formaPagamento: string;
  criadoEm: string;
  status: string;
}

interface DashboardResponse {
  quantidadeVendas: number;
  faturamento: number;
  totalClientes: number;
  vendasRecentes: VendaDashboardResponse[];
}

export default function Dashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal de detalhes da venda
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedVenda, setSelectedVenda] = useState<VendaResponse | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.get<DashboardResponse>('/dashboard');

      setDashboard(response.data);
    } catch (err) {
      console.error('Erro ao carregar dashboard:', err);
      setError('Não foi possível carregar os dados do dashboard.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewDetails = async (id: number) => {
    setIsLoadingDetail(true);
    setDetailError(null);

    try {
      const response = await api.get<VendaResponse>(`/vendas/${id}`);

      setSelectedVenda(response.data);
      setIsDetailOpen(true);
    } catch (err) {
      console.error('Erro ao carregar detalhes da venda:', err);
      setDetailError('Não foi possível carregar os detalhes da venda.');
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleCloseDetails = () => {
    setIsDetailOpen(false);
    setSelectedVenda(null);
    setDetailError(null);
  };

  const handleMarcarComoPaga = async (id: number) => {
    try {
      const response = await api.patch<VendaResponse>(
        `/vendas/${id}/pagar`
      );

      setSelectedVenda(response.data);

      // Atualiza a listagem do dashboard
      setDashboard((prev) => {
        if (!prev) return prev;

        return {
          ...prev,
          vendasRecentes: prev.vendasRecentes.map((venda) =>
            venda.id === response.data.id
              ? {
                ...venda,
                status: response.data.status,
              }
              : venda
          ),
        };
      });
    } catch (err: any) {
      alert(
        err.response?.data?.mensagem ??
        'Não foi possível marcar a venda como paga.'
      );
    }
  };

  const handleCancelarVenda = async (id: number) => {
    try {
      const response = await api.patch<VendaResponse>(
        `/vendas/${id}/cancelar`
      );

      setSelectedVenda(response.data);

      // Atualiza a listagem do dashboard
      setDashboard((prev) => {
        if (!prev) return prev;

        return {
          ...prev,
          vendasRecentes: prev.vendasRecentes.map((venda) =>
            venda.id === response.data.id
              ? {
                ...venda,
                status: response.data.status,
              }
              : venda
          ),
        };
      });
    } catch (err: any) {
      alert(
        err.response?.data?.mensagem ??
        'Não foi possível cancelar a venda.'
      );
    }
  };
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);

    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const formatFormaPagamento = (formaPagamento: string) => {
    return formaPagamento.replace('_', ' ');
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Bem-vindo ao Capitão Gelo
          </h1>

          <p className="text-gray-500 mt-1">
            Acompanhe seus dados de vendas e clientes.
          </p>
        </div>

        <div>
          <button
            onClick={() => navigate('/vendas')}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-ice-600 text-white text-sm font-semibold
              hover:bg-ice-700 active:bg-ice-800 transition-colors
              flex items-center justify-center gap-2 shadow-sm"
          >
            <ShoppingCart size={16} />
            Nova Venda
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-white rounded-2xl border border-red-100 p-5 flex items-start gap-3">
          <AlertCircle
            size={20}
            className="text-red-500 shrink-0 mt-0.5"
          />

          <div>
            <p className="text-sm font-semibold text-gray-800">
              Falha ao carregar o dashboard
            </p>

            <p className="text-xs text-gray-500 mt-1">
              {error}
            </p>

            <button
              onClick={fetchDashboard}
              className="mt-3 text-xs font-semibold text-ice-700 hover:text-ice-800"
            >
              Tentar novamente
            </button>
          </div>
        </div>
      )}

      {/* Loading */}
      {isLoading ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-gray-100 bg-white p-5 animate-pulse"
              >
                <div className="h-4 w-32 bg-gray-100 rounded mb-3" />
                <div className="h-8 w-24 bg-gray-100 rounded" />
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse">
            <div className="h-5 w-36 bg-gray-100 rounded mb-5" />

            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((item) => (
                <div
                  key={item}
                  className="h-12 bg-gray-50 rounded-xl"
                />
              ))}
            </div>
          </div>
        </>
      ) : dashboard ? (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

            {/* Quantidade de vendas */}
            <div className="rounded-2xl border border-ice-200 bg-ice-50 p-5 transition-shadow hover:shadow-md">
              <p className="text-sm font-medium text-gray-500">
                Vendas nos últimos 7 dias
              </p>

              <p className="text-2xl font-bold text-ice-800 mt-2">
                {dashboard.quantidadeVendas}
              </p>
            </div>

            {/* Faturamento */}
            <div className="rounded-2xl border border-ice-200 bg-ice-50 p-5 transition-shadow hover:shadow-md">
              <p className="text-sm font-medium text-gray-500">
                Faturamento nos últimos 7 dias
              </p>

              <p className="text-2xl font-bold text-ice-800 mt-2">
                {formatCurrency(dashboard.faturamento)}
              </p>
            </div>

            {/* Clientes */}
            <div className="rounded-2xl border border-ice-200 bg-ice-50 p-5 transition-shadow hover:shadow-md">
              <p className="text-sm font-medium text-gray-500">
                Total de Clientes
              </p>

              <p className="text-2xl font-bold text-ice-800 mt-2">
                {dashboard.totalClientes}
              </p>
            </div>
          </div>

          {/* Vendas Recentes */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <div>
                <h3 className="text-base font-semibold text-gray-800">
                  Vendas Recentes
                </h3>

                <p className="text-xs text-gray-400 mt-0.5">
                  Últimas vendas realizadas
                </p>
              </div>

              <button
                onClick={() => navigate('/vendas')}
                className="text-xs font-semibold text-ice-700 hover:text-ice-800 transition-colors"
              >
                Ver todas
              </button>
            </div>

            {/* Empty */}
            {dashboard.vendasRecentes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <LayoutDashboard
                  size={40}
                  strokeWidth={1.2}
                  className="mb-3 text-ice-300"
                />

                <p className="text-sm">
                  Nenhuma venda registrada.
                </p>
              </div>
            ) : (
              <>
                {/* Desktop */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50/75 border-b border-gray-100 text-gray-400 text-xs font-semibold uppercase tracking-wider">
                        <th className="px-6 py-4">
                          ID
                        </th>

                        <th className="px-6 py-4">
                          Cliente
                        </th>

                        <th className="px-6 py-4">
                          Data
                        </th>

                        <th className="px-6 py-4">
                          Forma de Pagamento
                        </th>

                        <th className="px-6 py-4">
                          Status
                        </th>

                        <th className="px-6 py-4 text-right">
                          Valor
                        </th>

                        <th className="px-6 py-4 text-right">
                          Ações
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-50 text-sm text-gray-700">
                      {dashboard.vendasRecentes.map((venda) => (
                        <tr
                          key={venda.id}
                          className="hover:bg-ice-50/30 transition-colors"
                        >
                          <td className="px-6 py-4 text-gray-500 font-mono">
                            #{venda.id}
                          </td>

                          <td className="px-6 py-4 font-medium text-gray-900">
                            {venda.cliente || 'Cliente Final'}
                          </td>

                          <td className="px-6 py-4 text-gray-500">
                            {formatDate(venda.criadoEm)}
                          </td>

                          <td className="px-6 py-4 text-gray-500">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-ice-50 text-ice-800 border border-ice-100">
                              {venda.formaPagamento.replace('_', ' ')}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${venda.status === 'PENDENTE'
                                ? 'bg-yellow-50 text-yellow-700 border-yellow-100'
                                : venda.status === 'PAGA'
                                  ? 'bg-green-50 text-green-700 border-green-100'
                                  : 'bg-red-50 text-red-700 border-red-100'
                                }`}
                            >
                              {venda.status}
                            </span>
                          </td>

                          <td className="px-6 py-4 text-right font-semibold text-gray-900">
                            {formatCurrency(venda.total)}
                          </td>

                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1">

                              {/* Visualizar */}
                              <button
                                onClick={() => handleViewDetails(venda.id)}
                                disabled={isLoadingDetail}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-ice-700 hover:bg-ice-50 transition-colors disabled:opacity-50"
                                title="Visualizar detalhes"
                              >
                                <Eye size={16} />
                              </button>

                              {/* Marcar como paga */}
                              {venda.status === 'PENDENTE' && (
                                <button
                                  onClick={() => handleMarcarComoPaga(venda.id)}
                                  className="p-1.5 rounded-lg text-green-500 hover:text-green-700 hover:bg-green-50 transition-colors"
                                  title="Marcar como paga"
                                >
                                  <CheckCircle size={16} />
                                </button>
                              )}

                              {/* Cancelar */}
                              {venda.status !== 'CANCELADA' && (
                                <button
                                  onClick={() => handleCancelarVenda(venda.id)}
                                  className="p-1.5 rounded-lg text-red-400 hover:text-red-700 hover:bg-red-50 transition-colors"
                                  title="Cancelar venda"
                                >
                                  <Ban size={16} />
                                </button>
                              )}

                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile */}
                <div className="md:hidden divide-y divide-gray-50">
                  {dashboard.vendasRecentes.map((venda) => (
                    <div
                      key={venda.id}
                      className="p-4 space-y-3 hover:bg-ice-50/20 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h4 className="font-semibold text-gray-900">
                            {venda.cliente || 'Cliente Final'}
                          </h4>

                          <p className="text-xs text-gray-400 mt-0.5 font-mono">
                            ID: #{venda.id}
                          </p>
                        </div>

                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-ice-50 text-ice-800 border border-ice-100">
                          {formatFormaPagamento(venda.formaPagamento)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>
                          {formatDate(venda.criadoEm)}
                        </span>

                        <span className="font-bold text-gray-900 text-sm">
                          {formatCurrency(venda.total)}
                        </span>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-50">

                        <button
                          onClick={() => handleViewDetails(venda.id)}
                          disabled={isLoadingDetail}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-ice-700 hover:bg-ice-50 transition-colors"
                          title="Visualizar detalhes"
                        >
                          <Eye size={16} />
                        </button>

                        {venda.status === 'PENDENTE' && (
                          <button
                            onClick={() => handleMarcarComoPaga(venda.id)}
                            className="p-1.5 rounded-lg text-green-500 hover:text-green-700 hover:bg-green-50 transition-colors"
                            title="Marcar como paga"
                          >
                            <CheckCircle size={16} />
                          </button>
                        )}

                        {venda.status !== 'CANCELADA' && (
                          <button
                            onClick={() => handleCancelarVenda(venda.id)}
                            className="p-1.5 rounded-lg text-red-400 hover:text-red-700 hover:bg-red-50 transition-colors"
                            title="Cancelar venda"
                          >
                            <Ban size={16} />
                          </button>
                        )}

                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </>
      ) : null}

      {/* Modal - Detalhes da Venda */}
      {isDetailOpen && selectedVenda && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]">

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
              <div>
                <h3 className="text-base font-bold text-gray-800">
                  Detalhes da Venda
                </h3>

                <p className="text-[10px] text-gray-400 mt-0.5 font-mono">
                  ID: #{selectedVenda.id}
                </p>
              </div>

              <button
                onClick={handleCloseDetails}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Erro */}
            {detailError && (
              <div className="mx-6 mt-5 p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-xs flex items-start gap-2">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{detailError}</span>
              </div>
            )}

            {/* Content */}
            <div className="p-6 space-y-5 overflow-y-auto">

              {/* Informações principais */}
              <div className="grid grid-cols-2 gap-4 text-xs">

                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                    <User size={11} />
                    Cliente
                  </p>

                  <p className="font-semibold text-gray-800 mt-0.5">
                    {selectedVenda.cliente?.nome ?? 'Cliente Final'}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                    <Calendar size={11} />
                    Data da Operação
                  </p>

                  <p className="text-gray-600 mt-0.5">
                    {formatDate(selectedVenda.criadoEm)}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                    <CreditCard size={11} />
                    Forma de Pagamento
                  </p>

                  <p className="mt-0.5">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-ice-50 text-ice-850 border border-ice-100">
                      {formatFormaPagamento(selectedVenda.formaPagamento)}
                    </span>
                  </p>
                </div>

                {/* Status */}
                <div>

                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                    Status
                  </p>

                  <p className="mt-0.5">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${selectedVenda.status === 'PENDENTE'
                        ? 'bg-yellow-50 text-yellow-700 border-yellow-100'
                        : selectedVenda.status === 'PAGA'
                          ? 'bg-green-50 text-green-700 border-green-100'
                          : 'bg-red-50 text-red-700 border-red-100'
                        }`}
                    >
                      {selectedVenda.status}
                    </span>
                  </p>

                </div>

                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                    Total Geral
                  </p>

                  <p className="font-bold text-gray-900 text-sm mt-0.5">
                    {formatCurrency(selectedVenda.total)}
                  </p>
                </div>
              </div>

              {/* Itens */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-gray-450 uppercase tracking-wider">
                  Itens Vendidos
                </p>

                <div className="border border-gray-100 rounded-2xl overflow-hidden">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-gray-50/75 border-b border-gray-100 text-gray-400 font-semibold">
                        <th className="px-4 py-3">
                          Produto
                        </th>

                        <th className="px-4 py-3 text-center">
                          Qtd
                        </th>

                        <th className="px-4 py-3 text-right">
                          Preço Unit.
                        </th>

                        <th className="px-4 py-3 text-right">
                          Subtotal
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-50 text-gray-700">
                      {selectedVenda.itens.map((item, idx) => (
                        <tr key={idx}>
                          <td className="px-4 py-2.5 font-medium">
                            {item.produtoNome}
                          </td>

                          <td className="px-4 py-2.5 text-center">
                            {item.quantidade}
                          </td>

                          <td className="px-4 py-2.5 text-right">
                            {formatCurrency(item.precoUnitario)}
                          </td>

                          <td className="px-4 py-2.5 text-right font-bold text-gray-900">
                            {formatCurrency(item.subtotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-gray-100 shrink-0">

              <div className="flex items-center gap-2">

                {/* Cancelar */}
                {selectedVenda.status !== 'CANCELADA' && (
                  <button
                    type="button"
                    onClick={() => handleCancelarVenda(selectedVenda.id)}
                    className="px-4 py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors"
                  >
                    Cancelar Venda
                  </button>
                )}

                {/* Marcar como paga */}
                {selectedVenda.status === 'PENDENTE' && (
                  <button
                    type="button"
                    onClick={() => handleMarcarComoPaga(selectedVenda.id)}
                    className="px-4 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-semibold transition-colors"
                  >
                    Marcar como Paga
                  </button>
                )}

              </div>

              <button
                type="button"
                onClick={handleCloseDetails}
                className="px-5 py-2.5 rounded-xl bg-ice-600 hover:bg-ice-700 text-white text-xs font-semibold transition-colors"
              >
                Fechar
              </button>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}