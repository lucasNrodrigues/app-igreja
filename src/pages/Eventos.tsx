import { useState, useEffect, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

interface Evento { id: string; titulo: string; quando: string; local: string }
interface Inscricao { evento_id: string; user_id: string; perfis: { nome: string } | null }

const campo = 'w-full bg-espresso-950 border border-gold-500/20 rounded-2xl px-4 py-3';
const cartao = 'bg-espresso-900 rounded-3xl shadow-md p-5 space-y-3';

export function Eventos() {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [inscricoes, setInscricoes] = useState<Inscricao[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [admin, setAdmin] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [quando, setQuando] = useState('');
  const [local, setLocal] = useState('');
  const [msg, setMsg] = useState('');

  async function carregar() {
    const { data: sessao } = await supabase.auth.getSession();
    const id = sessao.session?.user.id ?? null;
    setUserId(id);

    const { data, error } = await supabase.from('eventos').select('*')
      .gte('quando', new Date().toISOString()).order('quando');
    if (error) return setMsg('Não foi possível carregar os eventos.');
    setEventos(data);

    if (!id) return;
    const [lista, ehAdmin] = await Promise.all([
      supabase.from('inscricoes').select('evento_id, user_id, perfis(nome)'),
      supabase.rpc('is_admin'),
    ]);
    setInscricoes((lista.data ?? []) as unknown as Inscricao[]);
    setAdmin(ehAdmin.data === true);
  }

  useEffect(() => {
    carregar();
  }, []);

  async function alternar(eventoId: string, inscrito: boolean) {
    const { error } = inscrito
      ? await supabase.from('inscricoes').delete().eq('evento_id', eventoId).eq('user_id', userId!)
      : await supabase.from('inscricoes').insert({ evento_id: eventoId });
    setMsg(error ? 'Não foi possível salvar.' : '');
    carregar();
  }

  async function criar(e: FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from('eventos')
      .insert({ titulo, local, quando: new Date(quando).toISOString() });
    if (error) return setMsg('Não foi possível criar o evento.');
    setTitulo('');
    setQuando('');
    setLocal('');
    setMsg('');
    carregar();
  }

  async function apagar(id: string) {
    if (!window.confirm('Apagar este evento?')) return;
    const { error } = await supabase.from('eventos').delete().eq('id', id);
    if (error) setMsg('Não foi possível apagar.');
    carregar();
  }

  return (
    <section className="px-4 py-6 space-y-4">
      <h1 className="text-2xl font-bold text-gold-300">Eventos</h1>
      {msg && <p className="text-sm text-gold-300">{msg}</p>}
      {eventos.length === 0 && <p className="text-amber-100">Nenhum evento marcado.</p>}

      {eventos.map((ev) => {
        const doEvento = inscricoes.filter((i) => i.evento_id === ev.id);
        const inscrito = doEvento.some((i) => i.user_id === userId);
        return (
          <article key={ev.id} className={cartao}>
            <h2 className="font-bold text-lg break-words">{ev.titulo}</h2>
            <p className="text-sm text-amber-100">
              {new Date(ev.quando).toLocaleString('pt-BR', {
                weekday: 'long', day: '2-digit', month: 'long', hour: '2-digit', minute: '2-digit',
              })}
              <br />{ev.local}
            </p>
            {userId ? (
              <button onClick={() => alternar(ev.id, inscrito)}
                className={`w-full font-bold rounded-2xl py-3 border-2 border-gold-400 ${
                  inscrito ? 'text-gold-400' : 'bg-gold-400 text-white'
                }`}>
                {inscrito ? 'Cancelar inscrição' : 'Quero participar'}
              </button>
            ) : (
              <Link to="/conta" className="block text-center text-gold-300 font-semibold">
                Entre para se inscrever
              </Link>
            )}
            {admin && (
              <div className="text-sm border-t border-gold-500/10 pt-3 space-y-1">
                <p className="font-semibold">Inscritos: {doEvento.length}</p>
                <p>{doEvento.map((i) => i.perfis?.nome).join(', ')}</p>
                <button onClick={() => apagar(ev.id)} className="text-red-700">Apagar evento</button>
              </div>
            )}
          </article>
        );
      })}

      {admin && (
        <form onSubmit={criar} className={cartao}>
          <h2 className="font-bold text-gold-300">Novo evento</h2>
          <input required placeholder="Título" value={titulo} onChange={(e) => setTitulo(e.target.value)} className={campo} />
          <input required type="datetime-local" value={quando} onChange={(e) => setQuando(e.target.value)} className={campo} />
          <input required placeholder="Local" value={local} onChange={(e) => setLocal(e.target.value)} className={campo} />
          <button className="w-full bg-gold-400 text-white font-bold rounded-2xl py-3">Criar evento</button>
        </form>
      )}
    </section>
  );
}