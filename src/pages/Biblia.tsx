import { useState, useEffect } from 'react';

interface Livro {
  nome: string;
  capitulos: number;
}

const CHAVE = 'biblia_posicao';
const campo =
  'bg-espresso-950 border border-gold-500/25 rounded-xl px-3 py-2 text-sm text-amber-50';
const botao =
  'border border-gold-500/40 text-gold-300 rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-30';

function posicaoSalva(): { livro: number; capitulo: number } {
  try {
    const p = JSON.parse(localStorage.getItem(CHAVE) || '');
    if (p.livro >= 0 && p.capitulo >= 0) return p;
  } catch {
    // nada salvo ainda
  }
  return { livro: 42, capitulo: 0 }; // João 1
}

export function Biblia() {
  const [livros, setLivros] = useState<Livro[]>([]);
  const [pos, setPos] = useState(posicaoSalva);
  const [texto, setTexto] = useState<{ livro: number; capitulos: string[][] } | null>(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    fetch('/biblia/indice.json')
      .then((r) => r.json())
      .then(setLivros)
      .catch(() => setErro('Não foi possível abrir a Bíblia.'));
  }, []);

  useEffect(() => {
    let ativo = true;
    setErro('');
    fetch(`/biblia/${pos.livro + 1}.json`)
      .then((r) => r.json())
      .then((capitulos) => ativo && setTexto({ livro: pos.livro, capitulos }))
      .catch(() => ativo && setErro('Não foi possível carregar. Verifique a internet.'));
    return () => {
      ativo = false;
    };
  }, [pos.livro]);

  useEffect(() => {
    localStorage.setItem(CHAVE, JSON.stringify(pos));
    window.scrollTo(0, 0);
  }, [pos]);

  const livro = livros[pos.livro];
  const versiculos = texto?.livro === pos.livro ? texto.capitulos[pos.capitulo] : undefined;

  function mudarCapitulo(passo: number) {
    const c = pos.capitulo + passo;
    if (c >= 0 && c < livro.capitulos) return setPos({ ...pos, capitulo: c });
    const l = pos.livro + passo;
    if (livros[l]) setPos({ livro: l, capitulo: passo > 0 ? 0 : livros[l].capitulos - 1 });
  }

  function compartilhar(v: string, n: number) {
    const msg = `"${v}"\n${livro.nome} ${pos.capitulo + 1}:${n} (Bíblia Livre)`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
  }

  if (!livro) return <p className="text-center py-20 text-amber-100/70">{erro || 'Carregando...'}</p>;

  const navegacao = (
    <div className="flex justify-between">
      <button type="button" className={botao} onClick={() => mudarCapitulo(-1)}
        disabled={pos.livro === 0 && pos.capitulo === 0}>
        Anterior
      </button>
      <button type="button" className={botao} onClick={() => mudarCapitulo(1)}
        disabled={pos.livro === livros.length - 1 && pos.capitulo === livro.capitulos - 1}>
        Próximo
      </button>
    </div>
  );

  return (
    <section className="max-w-2xl mx-auto px-4 py-6 space-y-4">
      <div className="flex gap-2">
        <select aria-label="Livro" className={`${campo} flex-1`} value={pos.livro}
          onChange={(e) => setPos({ livro: Number(e.target.value), capitulo: 0 })}>
          {livros.map((l, i) => (
            <option key={l.nome} value={i}>{l.nome}</option>
          ))}
        </select>
        <select aria-label="Capítulo" className={campo} value={pos.capitulo}
          onChange={(e) => setPos({ ...pos, capitulo: Number(e.target.value) })}>
          {Array.from({ length: livro.capitulos }, (_, i) => (
            <option key={i} value={i}>{i + 1}</option>
          ))}
        </select>
      </div>

      <h1 className="font-display text-2xl font-bold text-gold-300">
        {livro.nome} {pos.capitulo + 1}
      </h1>
      <p className="text-xs text-amber-100/60">Toque em um versículo para compartilhar.</p>

      {erro && <p className="text-sm text-red-400">{erro}</p>}

      <div className="space-y-2">
        {versiculos?.map((v, i) => (
          <p key={i} onClick={() => compartilhar(v, i + 1)}
            className="text-amber-50 leading-relaxed cursor-pointer">
            <sup className="text-gold-400 mr-1">{i + 1}</sup>
            {v}
          </p>
        ))}
      </div>

      {navegacao}
      <p className="text-[11px] text-center text-amber-100/40">Texto: Bíblia Livre</p>
    </section>
  );
}
