import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, NavLink } from 'react-router-dom';
import { Home, BookOpen, User, Music, MapPin, CalendarDays, PlayCircle, HeartHandshake, BookMarked } from 'lucide-react';
import { Eventos } from './pages/Eventos';
import { Sermoes } from './pages/Sermoes';
import { Pedidos } from './pages/Pedidos';
import { Biblia } from './pages/Biblia';
import { Conta } from './pages/Conta';
import { Planos } from './pages/Planos';
import './index.css';

const ENDERECO = 'Rua Pedro Simplício, José da Penha - RN';
const MAPA = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ENDERECO)}`;
const cartao =
  'flex flex-col items-center gap-3 bg-espresso-900 rounded-3xl p-5 shadow-md font-semibold text-amber-50 text-center active:scale-95 transition';
const icone = 'w-12 h-12 p-3 rounded-2xl bg-gold-400 text-white';

function Inicio() {
  return (
    <section className="space-y-5">
      <header className="bg-gradient-to-br from-gold-400 to-gold-500 text-white rounded-b-[2rem] px-6 pt-10 pb-8">
        <p className="text-sm opacity-80">Bem-vindo à</p>
        <h1 className="text-3xl font-bold leading-tight">Casa de Adoração</h1>
        <p className="text-sm opacity-80">Reino de Sacerdotes</p>
      </header>

     <div className="grid grid-cols-2 gap-4 px-4">
        <Link to="/biblia" className={cartao}><BookOpen className={icone} />Bíblia</Link>
        <Link to="/eventos" className={cartao}><CalendarDays className={icone} />Eventos</Link>
        <Link to="/sermoes" className={cartao}><PlayCircle className={icone} />Sermões</Link>
        <Link to="/pedidos" className={cartao}><HeartHandshake className={icone} />Pedidos de oração</Link>
        <Link to="/planos" className={cartao}><BookMarked className={icone} />Planos de leitura</Link>
        <a href="https://casa-de-adoracao-ead.vercel.app" className={cartao}>
          <Music className={icone} />Escola de Música
        </a>
        <a href={MAPA} target="_blank" rel="noreferrer" className={`${cartao} col-span-2`}>
          <MapPin className={icone} />Como chegar
        </a>
      </div>

      <p className="text-center text-xs text-amber-100 px-4">{ENDERECO}</p>
    </section>
  );
}
const abas = [
  { to: '/', nome: 'Início', Icone: Home },
  { to: '/biblia', nome: 'Bíblia', Icone: BookOpen },
  { to: '/eventos', nome: 'Eventos', Icone: CalendarDays },
  { to: '/conta', nome: 'Conta', Icone: User },
];

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <main className="max-w-md mx-auto pb-24">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/biblia" element={<Biblia />} />
          <Route path="/conta" element={<Conta />} />
          <Route path="/eventos" element={<Eventos />} />
          <Route path="/sermoes" element={<Sermoes />} />
          <Route path="/pedidos" element={<Pedidos />} />
          <Route path="/planos" element={<Planos />} />
        </Routes>
      </main>

      <nav className="fixed bottom-0 inset-x-0 bg-espresso-900 border-t border-gold-500/15 pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-md mx-auto grid grid-cols-4">
          {abas.map(({ to, nome, Icone }) => (
            <NavLink key={to} to={to} end
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-2.5 text-xs ${isActive ? 'text-gold-400 font-bold' : 'text-amber-100/60'}`
              }>
              <Icone className="w-5 h-5" />
              {nome}
            </NavLink>
          ))}
        </div>
      </nav>
    </BrowserRouter>
  </React.StrictMode>
);