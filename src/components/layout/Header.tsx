import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Store, User, Menu, X, Search } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut } from 'lucide-react';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { totalItems } = useCart();
  const { user, logout } = useAuth();
   const location = useLocation();
   const navigate = useNavigate();
   const [searchQuery, setSearchQuery] = useState('');

   const handleSearch = (e: React.FormEvent) => {
     e.preventDefault();
     if (searchQuery.trim()) {
       navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
       setSearchQuery('');
     }
   };

  const navLinks = [
    { to: '/', label: 'Начало' },
    { to: '/stores', label: 'Магазини' },
    { to: '/products', label: 'Продукти' },
  ].filter(link => {
    // И гостите, и потребителите могат да ги виждат
    return true;
  });

  // Тук може да се добави допълнителна логика за скриване на Админ при неадмин роля,
  // но потребителят изрично поиска Админ и Поръчки да се скриват за гости.
  // Ще обработим филтрирания списък в логиката за рендериране или ще го оставим опростено.


  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 py-3">
      <div className="container mx-auto px-4">
        <div className="relative flex items-center justify-between h-16 px-6 rounded-2xl bg-card/80 backdrop-blur-xl border border-border/50 shadow-card">
            {/* Лого */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center shadow-soft transition-transform duration-200 group-hover:scale-105">
              <Store className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
              УчениМаркет
            </span>
          </Link>

            {/* Навигация за десктоп */}
          <nav className="hidden md:flex items-center gap-1 bg-muted/50 p-1.5 rounded-xl border border-border/50">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to}>
                <button
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                    isActive(link.to)
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground hover:bg-background/80"
                  )}
                >
                  {link.label}
                </button>
              </Link>
            ))}
          </nav>

            {/* Действия */}
          <div className="flex items-center gap-2">
            <form onSubmit={handleSearch} className="hidden lg:flex relative items-center group w-64 xl:w-80">
              <Search className="absolute left-3 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input
                type="text"
                placeholder="Търси продукти..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-10 bg-muted/30 border-border/50 focus:bg-background/80 transition-all rounded-xl placeholder:text-muted-foreground/60"
              />
            </form>
            
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden text-muted-foreground hover:text-foreground hover:bg-muted/80"
              onClick={() => navigate('/products')}
            >
              <Search className="w-5 h-5" />
            </Button>

            <Link to="/cart">
              <Button
                variant="ghost"
                size="icon"
                className="relative text-muted-foreground hover:text-foreground hover:bg-muted/80"
              >
                <ShoppingCart className="w-5 h-5" />
                <AnimatePresence>
                  {totalItems > 0 && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-1 -right-1"
                    >
                      <Badge className="h-5 min-w-[20px] px-1 flex items-center justify-center text-[10px] font-bold bg-accent text-accent-foreground border-2 border-background">
                        {totalItems}
                      </Badge>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Button>
            </Link>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/80"
                  >
                    <User className="w-5 h-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Моят профил</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <Link to="/orders">
                    <DropdownMenuItem className="cursor-pointer">
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Моите поръчки
                    </DropdownMenuItem>
                  </Link>
                  {user.role === 'admin' && (
                    <Link to="/admin">
                      <DropdownMenuItem className="cursor-pointer">
                        <User className="w-4 h-4 mr-2" />
                        Админ панел
                      </DropdownMenuItem>
                    </Link>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="cursor-pointer text-red-500 hover:text-red-600">
                    <LogOut className="w-4 h-4 mr-2" />
                    Изход
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/login">
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/80"
                >
                  <User className="w-5 h-5" />
                </Button>
              </Link>
            )}

            {/* Превключване на мобилното меню */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-muted-foreground hover:text-foreground"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Мобилна навигация */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.nav
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="absolute left-4 right-4 mt-2 p-3 rounded-2xl bg-card/95 backdrop-blur-2xl border border-border shadow-card md:hidden"
            >
                <div className="flex flex-col gap-1">
                <form onSubmit={(e) => { handleSearch(e); setIsMenuOpen(false); }} className="relative items-center group px-2 mb-2">
                  <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input
                    type="text"
                    placeholder="Търси продукти..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-11 h-11 bg-muted/50 border-border focus:bg-background transition-all rounded-xl"
                  />
                </form>
                {navLinks.map(link => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setIsMenuOpen(false)}
                    className="block w-full"
                  >
                    <button
                      className={cn(
                        "w-full text-left px-4 py-3 rounded-xl text-base font-medium transition-all duration-200",
                        isActive(link.to)
                          ? "bg-primary text-primary-foreground"
                          : "text-foreground hover:bg-muted"
                      )}
                    >
                      {link.label}
                    </button>
                  </Link>
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};

export default Header;

