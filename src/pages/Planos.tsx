import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface Livro { nome: string; capitulos: number }
type Cap = [number, number]; // [livro, capítulo]

const caps = (livros: Livro[], ordem: number[]): Cap[] =>
  ordem.flatMap((l) => Array.from({ length: livros[l].capitulos }, (_, c): Cap => [l, c + 1]));

const faixa = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

const dividir = (lista: Cap[], dias: number) =>
  Array.from({ length: dias }, (_, i) =>
    lista.slice(Math.floor((i * lista.length) / dias), Math.floor(((i + 1) * lista.length) / dias))
  );

const temas = (lista: Cap[]) => lista.map((c) => [c]);

function criarPlanos(l: Livro[]) {
  const toda = caps(l, faixa(0, 65));
  // evangelhos, história, cartas, poesia, profetas e Apocalipse
  const generos = caps(l, [
    ...faixa(39, 43), ...faixa(0, 16), ...faixa(44, 64),
    ...faixa(17, 21), ...faixa(22, 38), 65,
  ]);
  return [
    { id: 'anual', nome: 'Bíblia em 1 ano', dias: dividir(toda, 365) },
    { id: 'folga', nome: '1 ano com folga no domingo', dias: dividir(toda, 313) },
    { id: 'generos', nome: '1 ano por gêneros', dias: dividir(generos, 365) },
    { id: 'joao', nome: 'João em 21 dias', dias: dividir(caps(l, [42]), 21) },
    { id: 'proverbios', nome: 'Provérbios em 31 dias', dias: dividir(caps(l, [19]), 31) },
    { id: 'fe', nome: 'Tema: Fé (5 dias)', dias: temas([[57, 11], [44, 4], [58, 2], [0, 22], [40, 9]]) },
    { id: 'perdao', nome: 'Tema: Perdão (4 dias)', dias: temas([[18, 51], [39, 18], [41, 15], [56, 1]]) },
    { id: 'paz', nome: 'Tema: Paz (4 dias)', dias: temas([[18, 23], [42, 14], [49, 4], [39, 6]]) },
  ];
}

function ler<T>(chave: string, padrao: T): T {
  try {
    return JSON.parse(localStorage.getItem(chave) ?? '') as T;
  } catch {
    return padrao;
  }
}

export function Planos() {
  const navigate = useNavigate();
  const [livros, setLivros] = useState<Livro[]>([]);
  const [id, setId] = useState(() => ler('plano_atual', 'joao'));
  const [lidos, setLidos] = useState(() => ler<Record<string, number>>('plano_lidos', {}));

  useEffect(() => {
    fetch('/biblia/indice.json').then((r) => r.json()).then(setLivros);
  }, []);

  useEffect(() => {
    localStorage.setItem('plano_atual', JSON.stringify(id));
    localStorage.setItem('plano_lidos', JSON.stringify(lidos));
  }, [id, lidos]);

  if (!livros.length) return <p className="text-center py-16">Carregando...</p>;

  const planos = criarPlanos(livros);
  const plano = planos.find((p) => p.id === id) ?? planos[0];
  const feitos = lidos[plano.id] ?? 0;
  const total = plano.dias.length;
  const hoje = plano.dias[feitos];

  function abrir([livro, capitulo]: Cap) {
    localStorage.setItem('biblia_posicao', JSON.stringify({ livro, capitulo: capitulo - 1 }));
    navigate('/biblia');
  }

  const marcar = (n: number) => setLidos({ ...lidos, [plano.id]: n });

  return (
    <section className="px-4 py-6 space-y-4">
      <h1 className="text-2xl font-bold text-gold-300">Planos de leitura</h1>
      <select aria-label="Plano" value={plano.id} onChange={(e) => setId(e.target.value)}
        className="w-full bg-espresso-900 border border-gold-500/20 rounded-2xl px-4 py-3">
        {planos.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
      </select>

      <div className="bg-espresso-900 rounded-3xl shadow-md p-5 space-y-3">
        <progress className="w-full" max={total} value={feitos} />
        <p className="text-sm text-amber-100">{feitos} de {total} dias lidos</p>

        {hoje ? (
          <>
            <h2 className="font-bold text-lg">Dia {feitos + 1}</h2>
            <div className="flex flex-wrap gap-2">
              {hoje.map((c) => (
                <button key={c.join('-')} onClick={() => abrir(c)}
                  className="bg-espresso-800 text-gold-300 font-semibold rounded-xl px-3 py-2">
                  {livros[c[0]].nome} {c[1]}
                </button>
              ))}
            </div>
            <button onClick={() => marcar(feitos + 1)}
              className="w-full bg-gold-400 text-white font-bold rounded-2xl py-3">
              Marcar dia como lido
            </button>
          </>
        ) : (
          <p className="font-bold text-gold-300">Plano concluído! 🎉</p>
        )}

        {feitos > 0 && (
          <button onClick={() => marcar(feitos - 1)} className="w-full text-sm text-gold-300">
            Desfazer último dia
          </button>
        )}
      </div>
    </section>
  );
}