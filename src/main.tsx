import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { Biblia } from './pages/Biblia';
import './index.css';

function Inicio() {
  return (
    <section className="max-w-2xl mx-auto px-4 py-12 text-center space-y-4">
      <h1 className="text-3xl font-bold text-gold-300">Bem-vindo!</h1>
      <Link to="/biblia" className="inline-block bg-gold-400 text-espresso-950 font-bold px-6 py-3 rounded-full">
        Abrir a Bíblia
      </Link>
    </section>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <nav className="flex gap-4 p-4 border-b border-gold-500/20 text-gold-300">
        <Link to="/">Início</Link>
        <Link to="/biblia">Bíblia</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/biblia" element={<Biblia />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
