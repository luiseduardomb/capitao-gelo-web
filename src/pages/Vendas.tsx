import React, { useState, useEffect } from 'react';
import {
  ShoppingCart,
  Plus,
  Eye,
  X,
  AlertCircle,
  Calendar,
  CreditCard,
  User,
  ChevronLeft,
  ChevronRight,
  Check,
  Ban,
} from 'lucide-react';
import api from '../services/api';
import type {
  VendaResponse,
  ClienteResponse,
  ProdutoResponse,
  PageResponse,
} from '../types';
import { useSearchParams } from 'react-router-dom';

export default function Vendas() {
  const [vendasPage, setVendasPage] =
    useState<PageResponse<VendaResponse> | null>(null);

  const [clientes, setClientes] = useState<ClienteResponse[]>([]);
  const [produtos, setProdutos] = useState<ProdutoResponse[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchParams, setSearchParams] = useSearchParams();

  // Pagination & Filter States
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);

  const [filtroCliente, setFiltroCliente] = useState('');
  const [filtroFormaPagamento, setFiltroFormaPagamento] = useState('');
  const [filtroDataInicio, setFiltroDataInicio] = useState('');
  const [filtroDataFim, setFiltroDataFim] = useState('');

  // Modal / Form States
  const [isNewVendaOpen, setIsNewVendaOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const [selectedVenda, setSelectedVenda] =
    useState<VendaResponse | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Form Fields
  const [formClienteId, setFormClienteId] = useState('');
  const [formFormaPagamento, setFormFormaPagamento] = useState('');

  const [formItens, setFormItens] = useState<
    {
      produtoId: number;
      quantidade: number;
      precoUnitario: number;
      nome: string;
    }[]
  >([]);

  const [selectedProdutoId, setSelectedProdutoId] = useState('');
  const [selectedProdutoQtd, setSelectedProdutoQtd] = useState('1');

  const [formErrors, setFormErrors] = useState<{
    clienteId?: string;
    formaPagamento?: string;
    itens?: string;
  }>({});

  // ============================================================
  // LISTAGEM DE VENDAS
  // ============================================================

  const fetchVendas = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params: Record<string, any> = {
        page: currentPage,
        size: pageSize,
        sort: 'criadoEm,desc',
      };

      if (filtroCliente === 'cliente-final') {
        params.clienteFinal = true;
      } else if (filtroCliente) {
        params.clienteId = filtroCliente;
      }

      if (filtroFormaPagamento) {
        params.formaPagamento = filtroFormaPagamento;
      }

      if (filtroDataInicio) {
        params.dataInicio = filtroDataInicio;
      }

      if (filtroDataFim) {
        params.dataFim = filtroDataFim;
      }

      const response = await api.get<PageResponse<VendaResponse>>(
        '/vendas',
        { params }
      );

      setVendasPage(response.data);
    } catch (err: any) {
      setError(
        'Não foi possível carregar a lista de vendas. Verifique sua conexão.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================================
  // CLIENTES E PRODUTOS
  // ============================================================

  const fetchFiltersAndData = async () => {
    try {
      const [clientesRes, produtosRes] = await Promise.all([
        api.get<ClienteResponse[]>('/clientes?ativo=true'),
        api.get<ProdutoResponse[]>('/produtos?ativo=true'),
      ]);

      setClientes(clientesRes.data);
      setProdutos(produtosRes.data);
    } catch (err) {
      console.error(
        'Erro ao carregar dados de apoio para vendas.'
      );
    }
  };

  useEffect(() => {
    fetchVendas();
  }, [
    currentPage,
    filtroCliente,
    filtroFormaPagamento,
    filtroDataInicio,
    filtroDataFim,
  ]);

  useEffect(() => {
    fetchFiltersAndData();
  }, []);

  // ============================================================
  // ABRIR VENDA PELO ID DA URL
  // ============================================================

  useEffect(() => {
    const vendaIdParam = searchParams.get('vendaId');

    if (!vendaIdParam) {
      return;
    }

    const vendaId = Number(vendaIdParam);

    if (Number.isNaN(vendaId)) {
      return;
    }

    const carregarVendaDaUrl = async () => {
      try {
        const response = await api.get<VendaResponse>(
          `/vendas/${vendaId}`
        );

        setSelectedVenda(response.data);
        setIsDetailOpen(true);
      } catch (err) {
        console.error(
          'Não foi possível carregar os detalhes da venda.',
          err
        );
      }
    };

    carregarVendaDaUrl();
  }, [searchParams]);

  // ============================================================
  // NOVA VENDA
  // ============================================================

  const handleOpenNewVenda = () => {
    setFormClienteId('');
    setFormFormaPagamento('');
    setFormItens([]);
    setSelectedProdutoId('');
    setSelectedProdutoQtd('1');
    setFormErrors({});
    setSubmitError(null);

    setIsNewVendaOpen(true);
  };

  // ============================================================
  // PRODUTOS
  // ============================================================

  const handleAddProduto = () => {
    if (!selectedProdutoId) return;

    const prod = produtos.find(
      (p) => p.id === parseInt(selectedProdutoId)
    );

    if (!prod) return;

    const qty = parseInt(selectedProdutoQtd);

    if (isNaN(qty) || qty <= 0) return;

    const existingIndex = formItens.findIndex(
      (item) => item.produtoId === prod.id
    );

    if (existingIndex > -1) {
      const updated = [...formItens];

      updated[existingIndex].quantidade += qty;

      setFormItens(updated);
    } else {
      setFormItens([
        ...formItens,
        {
          produtoId: prod.id,
          nome: prod.nome,
          quantidade: qty,
          precoUnitario: prod.precoPadrao,
        },
      ]);
    }

    setSelectedProdutoId('');
    setSelectedProdutoQtd('1');

    if (formErrors.itens) {
      setFormErrors((prev) => ({
        ...prev,
        itens: undefined,
      }));
    }
  };

  const handleAlterarPreco = (
    index: number,
    novoPreco: string
  ) => {
    const preco = Number(novoPreco);

    if (isNaN(preco) || preco < 0) {
      return;
    }

    setFormItens((itens) =>
      itens.map((item, i) =>
        i === index
          ? {
            ...item,
            precoUnitario: preco,
          }
          : item
      )
    );
  };

  const handleRemoveProduto = (index: number) => {
    setFormItens(
      formItens.filter((_, i) => i !== index)
    );
  };

  const calculateTotal = () => {
    return formItens.reduce(
      (acc, item) =>
        acc + item.precoUnitario * item.quantidade,
      0
    );
  };

  // ============================================================
  // VALIDAÇÃO
  // ============================================================

  const validateForm = () => {
    const errors: {
      clienteId?: string;
      formaPagamento?: string;
      itens?: string;
    } = {};

    if (!formFormaPagamento) {
      errors.formaPagamento =
        'Selecione a forma de pagamento.';
    }

    if (formItens.length === 0) {
      errors.itens =
        'Adicione ao menos um produto na venda.';
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  };

  // ============================================================
  // CRIAR VENDA
  // ============================================================

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validateForm()) return;

    setIsSubmitting(true);

    const payload = {
      clienteId: formClienteId
        ? parseInt(formClienteId)
        : null,

      formaPagamento: formFormaPagamento,

      itens: formItens.map((item) => ({
        produtoId: item.produtoId,
        quantidade: item.quantidade,
        precoUnitario: item.precoUnitario,
      })),
    };

    try {
      await api.post('/vendas', payload);

      setIsNewVendaOpen(false);
      setCurrentPage(0);

      fetchVendas();
    } catch (err: any) {
      if (err.response?.data?.mensagem) {
        setSubmitError(
          err.response.data.mensagem
        );
      } else {
        setSubmitError(
          'Erro ao finalizar venda. Tente novamente.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============================================================
  // DETALHES DA VENDA
  // ============================================================

  const handleViewDetails = async (id: number) => {
    try {
      const response = await api.get<VendaResponse>(
        `/vendas/${id}`
      );

      setSelectedVenda(response.data);
      setIsDetailOpen(true);

      // Mantém a venda aberta identificada na URL.
      setSearchParams({
        vendaId: String(id),
      });
    } catch (err) {
      alert(
        'Não foi possível carregar os detalhes da venda.'
      );
    }
  };

  const handleCloseDetails = () => {
    setIsDetailOpen(false);
    setSelectedVenda(null);

    // Remove o ID da venda da URL.
    setSearchParams({});
  };

  const handleMarcarComoPaga = async (id: number) => {
    try {
      const response = await api.patch<VendaResponse>(
        `/vendas/${id}/pagar`
      );

      setVendasPage((prev) => {
        if (!prev) return prev;

        return {
          ...prev,
          content: prev.content.map((venda) =>
            venda.id === response.data.id
              ? response.data
              : venda
          ),
        };
      });

      // Se a venda estiver aberta no modal, atualiza também
      if (selectedVenda?.id === response.data.id) {
        setSelectedVenda(response.data);
      }
    } catch (err: any) {
      alert(
        err.response?.data?.mensagem ??
        'Não foi possível marcar a venda como paga.'
      );
    }
  };

  const handleCancelarVenda = async (id: number) => {
    const confirmar = window.confirm(
      'Tem certeza que deseja cancelar esta venda?'
    );

    if (!confirmar) return;

    try {
      const response = await api.patch<VendaResponse>(
        `/vendas/${id}/cancelar`
      );

      setVendasPage((prev) => {
        if (!prev) return prev;

        return {
          ...prev,
          content: prev.content.map((venda) =>
            venda.id === response.data.id
              ? response.data
              : venda
          ),
        };
      });

      // Se a venda estiver aberta no modal, atualiza também
      if (selectedVenda?.id === response.data.id) {
        setSelectedVenda(response.data);
      }
    } catch (err: any) {
      alert(
        err.response?.data?.mensagem ??
        'Não foi possível cancelar a venda.'
      );
    }
  };

  // ============================================================
  // FORMATAÇÃO
  // ============================================================

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(val);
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

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="space-y-6">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Vendas
          </h1>

          <p className="text-sm text-gray-500 mt-0.5">
            Controle o histórico e realize novas vendas de
            produtos.
          </p>
        </div>

        <button
          onClick={handleOpenNewVenda}
          className="px-4 py-2.5 rounded-xl bg-ice-600 text-white text-sm font-semibold
            hover:bg-ice-700 active:bg-ice-800 transition-colors flex items-center gap-2 shadow-sm"
        >
          <Plus size={16} />
          Nova Venda
        </button>
      </div>

      {/* ======================================================
          FILTROS
      ====================================================== */}

      <div className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 shadow-xs">

        {/* Cliente */}

        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <User size={12} />
            Cliente
          </label>

          <select
            value={filtroCliente}
            onChange={(e) => {
              setFiltroCliente(e.target.value);
              setCurrentPage(0);
            }}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-ice-500/30 focus:border-ice-500 bg-white"
          >
            <option value="">
              Todos
            </option>

            <option value="cliente-final">
              Cliente Final
            </option>

            {clientes.map((c) => (
              <option
                key={c.id}
                value={c.id}
              >
                {c.nome}
              </option>
            ))}
          </select>
        </div>

        {/* Forma de pagamento */}

        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <CreditCard size={12} />
            Forma de Pagamento
          </label>

          <select
            value={filtroFormaPagamento}
            onChange={(e) => {
              setFiltroFormaPagamento(e.target.value);
              setCurrentPage(0);
            }}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-ice-500/30 focus:border-ice-500 bg-white"
          >
            <option value="">
              Todas
            </option>

            <option value="DINHEIRO">
              Dinheiro
            </option>

            <option value="CARTAO_DEBITO">
              Cartão de Débito
            </option>

            <option value="CARTAO_CREDITO">
              Cartão de Crédito
            </option>

            <option value="PIX">
              PIX
            </option>

            <option value="A_PRAZO">
              A Prazo
            </option>
          </select>
        </div>

        {/* Data início */}

        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <Calendar size={12} />
            Data Início
          </label>

          <input
            type="date"
            value={filtroDataInicio}
            onChange={(e) => {
              setFiltroDataInicio(e.target.value);
              setCurrentPage(0);
            }}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-ice-500/30 focus:border-ice-500"
          />
        </div>

        {/* Data fim */}

        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <Calendar size={12} />
            Data Fim
          </label>

          <input
            type="date"
            value={filtroDataFim}
            onChange={(e) => {
              setFiltroDataFim(e.target.value);
              setCurrentPage(0);
            }}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-ice-500/30 focus:border-ice-500"
          />
        </div>
      </div>

      {/* ======================================================
          CONTEÚDO
      ====================================================== */}

      {isLoading ? (

        <div className="bg-white rounded-2xl border border-gray-100 p-12 flex flex-col items-center justify-center">
          <div className="w-8 h-8 border-3 border-ice-200 border-t-ice-600 rounded-full animate-spin mb-3" />

          <p className="text-sm text-gray-500">
            Carregando histórico de vendas...
          </p>
        </div>

      ) : error ? (

        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center max-w-lg mx-auto shadow-xs">

          <AlertCircle
            className="mx-auto text-red-500 mb-3"
            size={40}
            strokeWidth={1.5}
          />

          <h3 className="text-base font-semibold text-gray-800">
            Falha ao carregar dados
          </h3>

          <p className="text-sm text-gray-500 mt-1">
            {error}
          </p>

          <button
            onClick={fetchVendas}
            className="mt-4 px-4 py-2 text-xs font-semibold text-ice-700 bg-ice-50 rounded-xl hover:bg-ice-100 transition-colors"
          >
            Tentar Novamente
          </button>
        </div>

      ) : !vendasPage ||
        vendasPage.content.length === 0 ? (

        <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center shadow-xs">

          <ShoppingCart
            size={48}
            className="mx-auto text-ice-300 mb-4"
            strokeWidth={1.2}
          />

          <p className="text-gray-500 text-sm font-medium">
            Nenhuma venda registrada com os filtros aplicados.
          </p>

          <p className="text-xs text-gray-400 mt-1">
            Clique em "Nova Venda" para registrar uma nova
            operação.
          </p>
        </div>

      ) : (

        <div className="space-y-4">

          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">

            {/* ==================================================
                DESKTOP
            ================================================== */}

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

                    <th className="px-6 py-4 font-semibold text-right">
                      Valor Total
                    </th>

                    <th className="px-6 py-4 text-right">
                      Ações
                    </th>

                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-50 text-sm text-gray-700">

                  {vendasPage.content.map((venda) => (

                    <tr
                      key={venda.id}
                      className="hover:bg-ice-50/30 transition-colors"
                    >

                      <td className="px-6 py-4 text-gray-500 font-mono">
                        #{venda.id}
                      </td>

                      <td className="px-6 py-4 font-medium text-gray-900">
                        {venda.cliente?.nome ??
                          'Cliente Final'}
                      </td>

                      <td className="px-6 py-4 text-gray-500">
                        {formatDate(venda.criadoEm)}
                      </td>

                      <td className="px-6 py-4 text-gray-500">

                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-ice-50 text-ice-800 border border-ice-100">
                          {venda.formaPagamento.replace(
                            '_',
                            ' '
                          )}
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
                            onClick={() =>
                              handleViewDetails(venda.id)
                            }
                            className="p-1.5 rounded-lg text-gray-400 hover:text-ice-700 hover:bg-ice-50 transition-colors"
                            title="Visualizar Detalhes"
                          >
                            <Eye size={16} />
                          </button>

                          {/* Marcar como paga */}
                          {venda.status === 'PENDENTE' && (
                            <button
                              onClick={() =>
                                handleMarcarComoPaga(venda.id)
                              }
                              className="p-1.5 rounded-lg text-green-500 hover:text-green-700 hover:bg-green-50 transition-colors"
                              title="Marcar como paga"
                            >
                              <Check size={16} />
                            </button>
                          )}

                          {/* Cancelar */}
                          {venda.status !== 'CANCELADA' && (
                            <button
                              onClick={() =>
                                handleCancelarVenda(venda.id)
                              }
                              className="p-1.5 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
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

            {/* ==================================================
                MOBILE
            ================================================== */}

            <div className="md:hidden divide-y divide-gray-50">

              {vendasPage.content.map((venda) => (

                <div
                  key={venda.id}
                  className="p-4 space-y-3 hover:bg-ice-50/20 transition-colors"
                >

                  <div className="flex items-start justify-between gap-4">

                    <div>

                      <h4 className="font-semibold text-gray-900">
                        {venda.cliente?.nome ??
                          'Cliente Final'}
                      </h4>

                      <p className="text-xs text-gray-400 mt-0.5 font-mono">
                        ID: #{venda.id}
                      </p>

                    </div>

                    <div className="flex flex-col items-end gap-1">

                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-ice-50 text-ice-800 border border-ice-100">
                        {venda.formaPagamento.replace(
                          '_',
                          ' '
                        )}
                      </span>

                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${venda.status === 'PENDENTE'
                          ? 'bg-yellow-50 text-yellow-700 border-yellow-100'
                          : venda.status === 'PAGA'
                            ? 'bg-green-50 text-green-700 border-green-100'
                            : 'bg-red-50 text-red-700 border-red-100'
                          }`}
                      >
                        {venda.status}
                      </span>

                    </div>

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

                    {/* Detalhes */}
                    <button
                      onClick={() =>
                        handleViewDetails(venda.id)
                      }
                      className="flex items-center gap-1 text-xs font-semibold text-ice-700 hover:text-ice-800"
                    >
                      <Eye size={14} />
                      Detalhes
                    </button>

                    {/* Pagar */}
                    {venda.status === 'PENDENTE' && (
                      <button
                        onClick={() =>
                          handleMarcarComoPaga(venda.id)
                        }
                        className="p-1.5 rounded-lg text-green-500 hover:text-green-700 hover:bg-green-50 transition-colors"
                        title="Marcar como paga"
                      >
                        <Check size={16} />
                      </button>
                    )}

                    {/* Cancelar */}
                    {venda.status !== 'CANCELADA' && (
                      <button
                        onClick={() =>
                          handleCancelarVenda(venda.id)
                        }
                        className="p-1.5 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        title="Cancelar venda"
                      >
                        <Ban size={16} />
                      </button>
                    )}

                  </div>

                </div>

              ))}

            </div>

          </div>

          {/* ==================================================
              PAGINAÇÃO
          ================================================== */}

          {vendasPage.totalPages > 1 && (

            <div className="flex items-center justify-between bg-white px-4 py-3 border border-gray-100 rounded-2xl shadow-xs">

              <div className="text-xs text-gray-500">

                Página{' '}

                <span className="font-semibold text-gray-800">
                  {vendasPage.number + 1}
                </span>{' '}

                de{' '}

                <span className="font-semibold text-gray-800">
                  {vendasPage.totalPages}
                </span>{' '}

                (
                {vendasPage.totalElements}
                {' '}
                vendas)

              </div>

              <div className="flex items-center gap-1">

                <button
                  onClick={() =>
                    setCurrentPage((prev) =>
                      Math.max(0, prev - 1)
                    )
                  }
                  disabled={vendasPage.first}
                  className="p-2 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={16} />
                </button>

                <button
                  onClick={() =>
                    setCurrentPage((prev) =>
                      Math.min(
                        vendasPage.totalPages - 1,
                        prev + 1
                      )
                    )
                  }
                  disabled={vendasPage.last}
                  className="p-2 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight size={16} />
                </button>

              </div>

            </div>

          )}

        </div>

      )}

      {/* ======================================================
          MODAL NOVA VENDA
      ====================================================== */}

      {isNewVendaOpen && (

        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">

          <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]">

            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">

              <h3 className="text-base font-bold text-gray-800">
                Nova Venda
              </h3>

              <button
                onClick={() =>
                  setIsNewVendaOpen(false)
                }
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-colors"
              >
                <X size={18} />
              </button>

            </div>

            <form
              onSubmit={handleSubmit}
              className="flex-1 overflow-y-auto p-6 space-y-5"
            >

              {submitError && (

                <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-xs flex items-start gap-2">

                  <AlertCircle
                    size={16}
                    className="shrink-0 mt-0.5"
                  />

                  <span>{submitError}</span>

                </div>

              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                {/* Cliente */}

                <div>

                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                    Cliente
                  </label>

                  <select
                    value={formClienteId}
                    onChange={(e) => {
                      setFormClienteId(
                        e.target.value
                      );

                      if (formErrors.clienteId) {
                        setFormErrors((prev) => ({
                          ...prev,
                          clienteId: undefined,
                        }));
                      }
                    }}
                    className={`w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-ice-500/30 bg-white
                      ${formErrors.clienteId
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-gray-200 focus:border-ice-500'
                      }`}
                    disabled={isSubmitting}
                  >

                    <option value="">
                      Cliente Final
                    </option>

                    {clientes.map((c) => (

                      <option
                        key={c.id}
                        value={c.id}
                      >
                        {c.nome}
                      </option>

                    ))}

                  </select>

                  {formErrors.clienteId && (

                    <span className="text-[10px] text-red-500 mt-1 block pl-1">
                      {formErrors.clienteId}
                    </span>

                  )}

                </div>

                {/* Forma pagamento */}

                <div>

                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                    Forma de Pagamento *
                  </label>

                  <select
                    value={formFormaPagamento}
                    onChange={(e) => {
                      setFormFormaPagamento(e.target.value);

                      if (formErrors.formaPagamento) {
                        setFormErrors((prev) => ({
                          ...prev,
                          formaPagamento: undefined,
                        }));
                      }
                    }}
                    className={`w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-ice-500/30 bg-white
    ${formErrors.formaPagamento
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-gray-200 focus:border-ice-500'
                      }`}
                    disabled={isSubmitting}
                  >
                    <option value="">
                      Selecione a forma
                    </option>

                    <option value="DINHEIRO">
                      Dinheiro
                    </option>

                    <option value="CARTAO_DEBITO">
                      Cartão de Débito
                    </option>

                    <option value="CARTAO_CREDITO">
                      Cartão de Crédito
                    </option>

                    <option value="PIX">
                      PIX
                    </option>

                    <option value="A_PRAZO">
                      A Prazo
                    </option>
                  </select>

                  {formErrors.formaPagamento && (

                    <span className="text-[10px] text-red-500 mt-1 block pl-1">
                      {formErrors.formaPagamento}
                    </span>

                  )}

                </div>

              </div>

              {/* Adicionar produtos */}

              <div className="border border-ice-100 bg-ice-50/20 rounded-2xl p-4 space-y-3">

                <h4 className="text-xs font-bold text-ice-850 uppercase tracking-wider">
                  Adicionar Itens
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">

                  <div className="sm:col-span-2">

                    <label className="block text-[10px] font-semibold text-gray-400 mb-1">
                      Produto
                    </label>

                    <select
                      value={selectedProdutoId}
                      onChange={(e) =>
                        setSelectedProdutoId(
                          e.target.value
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-ice-500/30 bg-white"
                      disabled={isSubmitting}
                    >

                      <option value="">
                        Selecione o produto
                      </option>

                      {produtos.map((p) => (

                        <option
                          key={p.id}
                          value={p.id}
                        >
                          {p.nome} (
                          {formatCurrency(
                            p.precoPadrao
                          )}
                          )
                        </option>

                      ))}

                    </select>

                  </div>

                  <div>

                    <label className="block text-[10px] font-semibold text-gray-400 mb-1">
                      Qtd
                    </label>

                    <input
                      type="number"
                      min="1"
                      value={selectedProdutoQtd}
                      onChange={(e) =>
                        setSelectedProdutoQtd(
                          e.target.value
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-ice-500/30"
                      disabled={isSubmitting}
                    />

                  </div>

                  <button
                    type="button"
                    onClick={handleAddProduto}
                    disabled={
                      !selectedProdutoId ||
                      isSubmitting
                    }
                    className="w-full py-2 rounded-xl bg-ice-100 text-ice-800 text-sm font-semibold hover:bg-ice-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Adicionar
                  </button>

                </div>

              </div>

              {/* Itens */}

              <div className="space-y-2">

                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Itens da Venda
                </label>

                {formItens.length === 0 ? (

                  <div className="text-center py-8 border border-dashed border-gray-200 rounded-2xl text-xs text-gray-400">
                    Nenhum produto adicionado à venda.
                  </div>

                ) : (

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

                          <th className="px-4 py-3 text-right font-semibold">
                            Subtotal
                          </th>

                          <th className="px-4 py-3 text-right" />

                        </tr>

                      </thead>

                      <tbody className="divide-y divide-gray-50 text-gray-700">

                        {formItens.map(
                          (item, idx) => (

                            <tr
                              key={item.produtoId}
                            >

                              <td className="px-4 py-2.5 font-medium">
                                {item.nome}
                              </td>

                              <td className="px-4 py-2.5 text-center">
                                {item.quantidade}
                              </td>

                              <td className="px-4 py-2.5 text-right">

                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={
                                    item.precoUnitario
                                  }
                                  onChange={(e) =>
                                    handleAlterarPreco(
                                      idx,
                                      e.target.value
                                    )
                                  }
                                  className="w-24 px-2 py-1.5 text-right rounded-lg border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-ice-500/30 focus:border-ice-500"
                                  disabled={
                                    isSubmitting
                                  }
                                />

                              </td>

                              <td className="px-4 py-2.5 text-right font-bold text-gray-900">
                                {formatCurrency(
                                  item.precoUnitario *
                                  item.quantidade
                                )}
                              </td>

                              <td className="px-4 py-2.5 text-right">

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemoveProduto(
                                      idx
                                    )
                                  }
                                  className="text-red-500 hover:text-red-700 transition-colors p-1"
                                  disabled={
                                    isSubmitting
                                  }
                                >
                                  Remover
                                </button>

                              </td>

                            </tr>

                          )
                        )}

                      </tbody>

                    </table>

                  </div>

                )}

                {formErrors.itens && (

                  <span className="text-[10px] text-red-500 mt-1 block pl-1">
                    {formErrors.itens}
                  </span>

                )}

              </div>

              {/* Total */}

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 shrink-0">

                <span className="text-sm font-semibold text-gray-600">
                  Total da Venda
                </span>

                <span className="text-lg font-bold text-ice-800">
                  {formatCurrency(
                    calculateTotal()
                  )}
                </span>

              </div>

              {/* Botões */}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 shrink-0">

                <button
                  type="button"
                  onClick={() =>
                    setIsNewVendaOpen(false)
                  }
                  className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50 transition-colors"
                  disabled={isSubmitting}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={
                    isSubmitting ||
                    formItens.length === 0
                  }
                  className="px-4 py-2 rounded-xl bg-ice-600 text-white text-sm font-semibold hover:bg-ice-700 active:bg-ice-800 transition-colors flex items-center gap-2"
                >

                  {isSubmitting ? (

                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />

                  ) : (

                    'Finalizar Venda'

                  )}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* ======================================================
          MODAL DETALHES
      ====================================================== */}

      {isDetailOpen && selectedVenda && (

        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">

          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150 flex flex-col">

            {/* Header */}

            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">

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

            {/* Conteúdo */}

            <div className="p-6 space-y-5 overflow-y-auto">

              <div className="grid grid-cols-2 gap-4 text-xs">

                <div>

                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                    Cliente
                  </p>

                  <p className="font-semibold text-gray-800 mt-0.5">
                    {selectedVenda.cliente?.nome ??
                      'Cliente Final'}
                  </p>

                </div>

                <div>

                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                    Data da Operação
                  </p>

                  <p className="text-gray-600 mt-0.5">
                    {formatDate(
                      selectedVenda.criadoEm
                    )}
                  </p>

                </div>

                <div>

                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                    Forma de Pagamento
                  </p>

                  <p className="mt-0.5">

                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-ice-50 text-ice-850 border border-ice-100">
                      {selectedVenda.formaPagamento.replace(
                        '_',
                        ' '
                      )}
                    </span>

                  </p>

                </div>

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
                    {formatCurrency(
                      selectedVenda.total
                    )}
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

                        <th className="px-4 py-3 text-right font-semibold">
                          Subtotal
                        </th>

                      </tr>

                    </thead>

                    <tbody className="divide-y divide-gray-50 text-gray-700">

                      {selectedVenda.itens.map(
                        (item, idx) => (

                          <tr key={idx}>

                            <td className="px-4 py-2.5 font-medium">
                              {item.produtoNome}
                            </td>

                            <td className="px-4 py-2.5 text-center">
                              {item.quantidade}
                            </td>

                            <td className="px-4 py-2.5 text-right">
                              {formatCurrency(
                                item.precoUnitario
                              )}
                            </td>

                            <td className="px-4 py-2.5 text-right font-bold text-gray-900">
                              {formatCurrency(
                                item.subtotal
                              )}
                            </td>

                          </tr>

                        )
                      )}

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