import { Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';

interface HeaderProps {
  onMenuClick: () => void;
}

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/vendas': 'Vendas',
  '/vendas/nova': 'Nova Venda',
  '/clientes': 'Clientes',
  '/produtos': 'Produtos',
};

export default function Header({ onMenuClick }: HeaderProps) {
  const location = useLocation();
  
  const getTitle = () => {
    // Check exact match first
    if (pageTitles[location.pathname]) {
      return pageTitles[location.pathname];
    }
    // Check prefix matches for dynamic routes like /vendas/123
    const pathSegments = location.pathname.split('/');
    const basePath = '/' + pathSegments[1];
    return pageTitles[basePath] || 'Capitão Gelo';
  };

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="flex items-center gap-4 px-4 sm:px-6 lg:px-8 h-16">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-xl text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors"
          aria-label="Abrir menu"
        >
          <Menu size={22} />
        </button>
        <h2 className="text-lg font-semibold text-gray-800">
          {getTitle()}
        </h2>
      </div>
    </header>
  );
}
