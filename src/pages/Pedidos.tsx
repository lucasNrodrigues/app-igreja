import { useState, useEffect, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

interface Pedido {
  id: string; texto: string; orado: boolean;
  publico: boolean; autor: string | null; user_id: string;
}

const cartao = 'bg-espresso-900 rounded-3xl shadow-md p-4 space-y-3';

export function Pedidos() {
  const [userId, setUserId] = useState<string | null>(null);
  const [admin, setAdmin] = useState(false);
  const [lista, setLista] = useState<Pedido[]>([]);
  const [texto, setTexto] = useState('');
  const [publico, setPublico] = useState(false);
  const [msg, setMsg] = useState('');

  async function carregar() {
    const { data: sessao } = await supabase.auth.getSession();
    const id = sessao.session?.user.id ?? null;
    setUserId(id);
    if (!id) return;

    const [pedidos, ehAdmin] = await Promise.all([
      supabase.from('pedidos').select('*').order('criado_em', { ascending: false }),
      supabase.rpc('is_admin'),
    ]);
    if (pedidos.error) return setMsg('Não foi possível carregar.');
    setLista(pedidos.data);
    setAdmin(ehAdmin.data === true);
  }

  useEffect(() => {
    carregar();
  }, []);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from('pedidos').insert({ texto: texto.trim(), publico });
    if (error) {
      return setMsg(publico
        ? 'Não foi possível enviar. Só membros podem publicar para a igreja.'
        : 'Não foi possível enviar.');
    }
    setTexto('');
    setPublico(false);
    setMsg('Pedido enviado.');
    carregar();
  }

  async function marcar(p: Pedido) {
    const { error } = await supabase.from('pedidos').update({ orado: !p.orado }).eq('id', p.id);
    if (error) setMsg('Não foi possível salvar.');
    carregar();
  }

  async function apagar(id: string) {
    if (!window.confirm('Apagar este pedido?')) return;
    const { error } = await supabase.from('pedidos').delete().eq('id', id);
    if (error) setMsg('Não foi possível apagar.');
    carregar();
  }

  if (!userId) {
    return (
      <p className="text-center px-4 py-16">
        <Link to="/conta" className="text-gold-300 font-semibold">Entre para enviar um pedido</Link>
      </p>
    );
  }

  return (
    <section className="px-4 py-6 space-y-4">
      <h1 className="text-2xl font-bold text-gold-300">Pedidos de oração</h1>

      <form onSubmit={enviar} className={cartao}>
        <textarea required maxLength={1000} rows={4} value={texto}
          onChange={(e) => setTexto(e.target.value)} placeholder="Escreva seu pedido"
          className="w-full bg-espresso-950 border border-gold-500/20 rounded-2xl px-4 py-3" />
        <select aria-label="Quem pode ler" value={publico ? 'igreja' : 'lideranca'}
          onChange={(e) => setPublico(e.target.value === 'igreja')}
          className="w-full bg-espresso-800 rounded-xl px-3 py-2 text-sm">
          <option value="lideranca">Só a liderança pode ler</option>
          <option value="igreja">Toda a igreja pode ler</option>
        </select>
        <button className="w-full bg-gold-400 text-white font-bold rounded-2xl py-3">Enviar</button>
      </form>
      {msg && <p className="text-sm text-gold-300">{msg}</p>}

      {lista.map((p) => (
        <article key={p.id} className={cartao}>
          <p className="font-bold">
            {p.autor}{' '}
            {p.publico && <span className="text-xs text-gold-300">• Toda a igreja</span>}
          </p>
          <p className="break-words whitespace-pre-wrap">{p.texto}</p>
          {p.orado && <p className="text-sm text-gold-300">✓ Já estamos orando</p>}
          <div className="flex justify-between text-sm">
            {admin ? (
              <button onClick={() => marcar(p)} className="text-gold-300 font-semibold">
                {p.orado ? 'Desmarcar' : 'Marcar como orado'}
              </button>
            ) : <span />}
            {(admin || p.user_id === userId) && (
              <button onClick={() => apagar(p.id)} className="text-red-700">Apagar</button>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}