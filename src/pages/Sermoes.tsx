import { useState, useEffect, FormEvent } from 'react';
import { supabase } from '../lib/supabase';

interface Sermao {
  id: string; titulo: string; pregador: string; data: string;
  youtube_id: string; audio_url: string | null;
}

const campo = 'w-full bg-espresso-950 border border-gold-500/20 rounded-2xl px-4 py-3';
const cartao = 'bg-espresso-900 rounded-3xl shadow-md p-4 space-y-3';
const vazio = { titulo: '', pregador: '', link: '', audio: '' };

function idDoYoutube(link: string) {
  return link.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/)?.[1];
}

export function Sermoes() {
  const [lista, setLista] = useState<Sermao[]>([]);
  const [admin, setAdmin] = useState(false);
  const [novo, setNovo] = useState(vazio);
  const [msg, setMsg] = useState('');

  async function carregar() {
    const { data, error } = await supabase.from('sermoes').select('*')
      .order('data', { ascending: false }).limit(20);
    if (error) return setMsg('Não foi possível carregar.');
    setLista(data);
  }

  useEffect(() => {
    carregar();
    supabase.rpc('is_admin').then(({ data }) => setAdmin(data === true));
  }, []);

  async function publicar(e: FormEvent) {
    e.preventDefault();
    const youtube_id = idDoYoutube(novo.link);
    if (!youtube_id) return setMsg('Link do YouTube inválido.');
    const { error } = await supabase.from('sermoes').insert({
      titulo: novo.titulo, pregador: novo.pregador, youtube_id,
      audio_url: novo.audio || null,
    });
    if (error) return setMsg('Não foi possível publicar.');
    setNovo(vazio);
    setMsg('Publicado!');
    carregar();
  }

  async function apagar(id: string) {
    if (!window.confirm('Apagar este sermão?')) return;
    const { error } = await supabase.from('sermoes').delete().eq('id', id);
    if (error) setMsg('Não foi possível apagar.');
    carregar();
  }

  return (
    <section className="px-4 py-6 space-y-4">
      <h1 className="text-2xl font-bold text-gold-300">Sermões</h1>
      {msg && <p className="text-sm text-gold-300">{msg}</p>}
      {lista.length === 0 && <p className="text-amber-100">Nenhum sermão publicado.</p>}

      {lista.map((s) => (
        <article key={s.id} className={cartao}>
          <iframe
            className="w-full aspect-video rounded-2xl"
            src={`https://www.youtube.com/embed/${s.youtube_id}`}
            title={s.titulo} loading="lazy" allowFullScreen
          />
          <h2 className="font-bold break-words">{s.titulo}</h2>
          <p className="text-sm text-amber-100">
            {s.pregador} • {new Date(`${s.data}T12:00`).toLocaleDateString('pt-BR')}
          </p>
          {s.audio_url && (
            <a href={s.audio_url} target="_blank" rel="noreferrer" className="block text-gold-300 font-semibold">
              🎧 Ouvir áudio
            </a>
          )}
          {admin && <button onClick={() => apagar(s.id)} className="text-sm text-red-700">Apagar</button>}
        </article>
      ))}

      {admin && (
        <form onSubmit={publicar} className={cartao}>
          <h2 className="font-bold text-gold-300">Novo sermão</h2>
          <input required placeholder="Título" value={novo.titulo}
            onChange={(e) => setNovo({ ...novo, titulo: e.target.value })} className={campo} />
          <input required placeholder="Pregador" value={novo.pregador}
            onChange={(e) => setNovo({ ...novo, pregador: e.target.value })} className={campo} />
          <input required placeholder="Link do YouTube" value={novo.link}
            onChange={(e) => setNovo({ ...novo, link: e.target.value })} className={campo} />
          <input type="url" placeholder="Link do áudio (opcional)" value={novo.audio}
            onChange={(e) => setNovo({ ...novo, audio: e.target.value })} className={campo} />
          <button className="w-full bg-gold-400 text-white font-bold rounded-2xl py-3">Publicar</button>
        </form>
      )}
    </section>
  );
}