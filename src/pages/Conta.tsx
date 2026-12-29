import { useState, useEffect, FormEvent } from 'react';
import { LogOut, Users } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Perfil { id: string; nome: string; papel: string }

const papeis: Record<string, string> = { membro: 'Membro', lider: 'Líder', admin: 'Administrador' };
const campo =
  'w-full bg-espresso-950 border border-gold-500/20 rounded-2xl px-4 py-3 focus:outline-none focus:border-gold-400';
const botao = 'w-full bg-gold-400 text-white font-bold rounded-2xl py-3 active:scale-95 transition';

function Avatar({ nome, grande }: { nome: string; grande?: boolean }) {
  return (
    <div
      className={`shrink-0 rounded-full flex items-center justify-center font-bold uppercase ${
        grande ? 'w-24 h-24 text-4xl bg-white text-gold-400' : 'w-10 h-10 bg-gold-400 text-white'
      }`}
    >
      {nome.charAt(0) || '?'}
    </div>
  );
}

export function Conta() {
  const [userId, setUserId] = useState<string | null>(null);
  const [perfis, setPerfis] = useState<Perfil[]>([]);
  const [criando, setCriando] = useState(false);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUserId(s?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  async function carregar() {
    const { data, error } = await supabase.from('perfis').select('*').order('nome');
    if (error) return setMsg('Erro ao carregar os dados.');
    setPerfis(data);
  }

  useEffect(() => {
    if (userId) carregar();
    else setPerfis([]);
  }, [userId]);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setMsg('');
    const { error } = criando
      ? await supabase.auth.signUp({ email, password: senha, options: { data: { nome } } })
      : await supabase.auth.signInWithPassword({ email, password: senha });
    if (error) return setMsg('Não foi possível. Confira os dados.');
    if (criando) setMsg('Conta criada! Confirme pelo link enviado ao seu e-mail.');
  }

  async function mudarPapel(id: string, papel: string) {
    const { error } = await supabase.from('perfis').update({ papel }).eq('id', id);
    if (error) return setMsg('Não foi possível alterar.');
    carregar();
  }

  if (!userId) {
    return (
      <section className="px-5 py-10 space-y-6">
        <div className="text-center">
          <img src="/logo.png" alt="" className="w-28 mx-auto rounded-3xl shadow-md" />
          <h1 className="text-2xl font-bold text-gold-300 mt-4">
            {criando ? 'Criar conta' : 'Que bom ter você aqui'}
          </h1>
        </div>
        <form onSubmit={enviar} className="bg-espresso-900 rounded-3xl shadow-md p-5 space-y-3">
          {criando && (
            <input required placeholder="Nome" value={nome} onChange={(e) => setNome(e.target.value)} className={campo} />
          )}
          <input required type="email" placeholder="E-mail" value={email}
            onChange={(e) => setEmail(e.target.value)} className={campo} />
          <input required type="password" minLength={6} placeholder="Senha" value={senha}
            onChange={(e) => setSenha(e.target.value)} className={campo} />
          <button className={botao}>{criando ? 'Cadastrar' : 'Entrar'}</button>
          {msg && <p className="text-sm text-center text-gold-300">{msg}</p>}
        </form>
        <button type="button" onClick={() => setCriando(!criando)} className="w-full text-gold-300 text-sm font-semibold">
          {criando ? 'Já tenho conta' : 'Quero me cadastrar'}
        </button>
      </section>
    );
  }

  const eu = perfis.find((p) => p.id === userId);

  return (
    <section className="space-y-5">
      <header className="bg-gradient-to-br from-gold-400 to-gold-500 text-white rounded-b-[2rem] px-6 py-8 flex flex-col items-center gap-3 text-center">
        <Avatar nome={eu?.nome ?? ''} grande />
        <h1 className="text-2xl font-bold break-words max-w-full">{eu?.nome}</h1>
        {eu && <span className="bg-white/20 rounded-full px-4 py-1 text-sm">{papeis[eu.papel]}</span>}
      </header>

      <div className="px-4 space-y-4">
        {eu?.papel === 'admin' && (
          <div className="bg-espresso-900 rounded-3xl shadow-md p-4">
            <h2 className="flex items-center gap-2 font-bold text-gold-300 mb-2">
              <Users className="w-5 h-5" /> Membros ({perfis.length})
            </h2>
            {perfis.map((p) => (
              <div key={p.id} className="flex items-center gap-3 py-3 border-t border-gold-500/10">
                <Avatar nome={p.nome} />
                <span className="flex-1 min-w-0 truncate font-medium">{p.nome}</span>
                <select aria-label={`Papel de ${p.nome}`} value={p.papel} disabled={p.id === userId}
                  onChange={(e) => mudarPapel(p.id, e.target.value)}
                  className="bg-espresso-800 rounded-xl px-2 py-1.5 text-sm">
                  {Object.entries(papeis).map(([valor, rotulo]) => (
                    <option key={valor} value={valor}>{rotulo}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}

        {msg && <p className="text-sm text-center text-gold-300">{msg}</p>}

        <button type="button" onClick={() => supabase.auth.signOut()}
          className="w-full flex items-center justify-center gap-2 border-2 border-gold-400 text-gold-400 font-bold rounded-2xl py-3">
          <LogOut className="w-4 h-4" /> Sair da conta
        </button>
      </div>
    </section>
  );
}