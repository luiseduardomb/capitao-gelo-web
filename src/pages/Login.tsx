import React, { useState } from 'react';
import { Snowflake, AlertCircle } from 'lucide-react';
import logo from '../assets/logo.png';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [errors, setErrors] = useState<{ email?: string; senha?: string }>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const tempErrors: { email?: string; senha?: string } = {};
    if (!email.trim()) {
      tempErrors.email = 'O e-mail é obrigatório.';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      tempErrors.email = 'Digite um e-mail válido.';
    }

    if (!senha) {
      tempErrors.senha = 'A senha é obrigatória.';
    } else if (senha.length < 6) {
      tempErrors.senha = 'A senha deve ter no mínimo 6 caracteres.';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);

    if (!validate()) return;

    setIsLoading(true);
    try {
      const response = await api.post('/auth/login', { email, senha });
      const { token } = response.data;
      login(token);
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      if (err.response) {
        if (err.response.status === 401 || err.response.status === 400) {
          setApiError('E-mail ou senha incorretos.');
        } else if (err.response.data?.mensagem) {
          setApiError(err.response.data.mensagem);
        } else {
          setApiError('Ocorreu um erro ao tentar entrar. Tente novamente mais tarde.');
        }
      } else {
        setApiError('Não foi possível conectar ao servidor. Verifique sua conexão.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-ice-50 via-white to-ice-100 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo and title */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <img
              src={logo}
              alt="Capitão Gelo Logo"
              className="w-24 h-24 object-contain"
            />
          </div>
          <h1 className="text-2xl font-bold text-ice-800">Capitão Gelo</h1>
          <p className="text-sm text-gray-400 mt-1">Acesse sua conta para gerenciar</p>
        </div>

        {/* Login form */}
        <div className="bg-white rounded-2xl shadow-lg shadow-ice-200/50 border border-ice-100 p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            {apiError && (
              <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-xs flex items-start gap-2 animate-shake">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{apiError}</span>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                E-mail
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                placeholder="seu@email.com"
                className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-ice-500/30
                  ${errors.email ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200 focus:border-ice-500'}`}
                disabled={isLoading}
              />
              {errors.email && (
                <span className="text-[11px] text-red-500 mt-1 block pl-1">{errors.email}</span>
              )}
            </div>

            <div>
              <label htmlFor="senha" className="block text-sm font-medium text-gray-700 mb-1.5">
                Senha
              </label>
              <input
                id="senha"
                type="password"
                value={senha}
                onChange={(e) => {
                  setSenha(e.target.value);
                  if (errors.senha) setErrors((prev) => ({ ...prev, senha: undefined }));
                }}
                placeholder="••••••••"
                className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-ice-500/30
                  ${errors.senha ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200 focus:border-ice-500'}`}
                disabled={isLoading}
              />
              {errors.senha && (
                <span className="text-[11px] text-red-500 mt-1 block pl-1">{errors.senha}</span>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 rounded-xl bg-ice-600 text-white text-sm font-semibold
                hover:bg-ice-700 active:bg-ice-800 transition-colors
                disabled:opacity-50 disabled:cursor-not-allowed
                flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Snowflake size={16} />
                  Entrar
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
