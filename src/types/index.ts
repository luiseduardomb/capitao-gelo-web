// ========================
// Auth
// ========================
export interface LoginRequest {
  email: string;
  senha: string;
}

export interface LoginResponse {
  token: string;
}

// ========================
// Cliente
// ========================
export interface ClienteResponse {
  id: number;
  nome: string;
  telefone: string | null;
  email: string | null;
  endereco: string | null;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm: string;
}

export interface CriarClienteRequest {
  nome: string;
  telefone?: string;
  email?: string;
  endereco?: string;
}

export interface AtualizarClienteRequest {
  nome: string;
  telefone?: string;
  email?: string;
  endereco?: string;
}

// ========================
// Produto
// ========================
export interface ProdutoResponse {
  id: number;
  nome: string;
  descricao: string | null;
  precoPadrao: number;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm: string;
}

export interface CriarProdutoRequest {
  nome: string;
  descricao?: string;
  precoPadrao: number;
}

export interface AtualizarProdutoRequest {
  nome: string;
  descricao?: string;
  precoPadrao: number;
}

// ========================
// Usuário
// ========================
export interface UsuarioResponse {
  id: number;
  nome: string;
  email: string;
  perfil: string;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm: string;
}

// ========================
// Venda
// ========================
export interface ClienteVendaResponse {
  id: number;
  nome: string;
}

export interface ItemVendaResponse {
  produtoId: number;
  produtoNome: string;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
}

export interface VendaResponse {
  id: number;
  cliente: ClienteVendaResponse | null;
  total: number;
  formaPagamento: string;
  status: string;
  criadoEm: string;
  itens: ItemVendaResponse[];
}

export interface ItemVendaRequest {
  produtoId: number;
  quantidade: number;
  precoUnitario?: number;
}

export interface CriarVendaRequest {
  clienteId: number | null;
  formaPagamento: string;
  itens: ItemVendaRequest[];
}

// ========================
// Paginação
// ========================
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

// ========================
// Erro
// ========================
export interface ErroValidacao {
  campo: string;
  mensagem: string;
}

export interface ErroResponse {
  status: number;
  mensagem: string;
  erros?: ErroValidacao[];
}

export type FormaPagamento =
  | 'DINHEIRO'
  | 'CARTAO_DEBITO'
  | 'CARTAO_CREDITO'
  | 'PIX'
  | 'A_PRAZO';
