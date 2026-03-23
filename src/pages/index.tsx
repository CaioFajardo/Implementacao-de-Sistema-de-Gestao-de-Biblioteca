import { useEffect, useState } from "react";

export default function Home() {
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [livros, setLivros] = useState<any[]>([]);
  const [emprestimos, setEmprestimos] = useState<any[]>([]);

  const [usuarioId, setUsuarioId] = useState("");
const [livrosSelecionados, setLivrosSelecionados] = useState<string[]>([]);
  useEffect(() => {
    carregarDados();
  }, []);

  function carregarDados() {
    fetch("/api/list/usuarios")
      .then(res => res.json())
      .then(data => setUsuarios(data.usuarios));

    fetch("/api/list/livros")
      .then(res => res.json())
      .then(data => setLivros(data.livros));

    fetch("/api/list/emprestimos")
      .then(res => res.json())
      .then(data => setEmprestimos(data.emprestimos || []));
  }

  function toggleLivro(id: string) {
    setLivrosSelecionados(prev =>
      prev.includes(id)
        ? prev.filter(l => l !== id)
        : [...prev, id]
    );
  }

  async function emprestar() {
    const res = await fetch("/api/emprestar", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        usuarioId,
        livrosIds: livrosSelecionados
      })
    });

    const data = await res.json();
    alert(data.mensagem);

    carregarDados();
    setLivrosSelecionados([]);
  }

  async function devolver(id: string) {
    const res = await fetch("/api/devolver", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        emprestimoId: id
      })
    });

    const data = await res.json();
    alert(data.mensagem);

    carregarDados();
  }

  return (
    <div style={container}>
      <h1 style={title}>📚 Sistema de Biblioteca</h1>

      {/* USUÁRIO */}
      <div style={card}>
        <h2>Selecionar Usuário</h2>
        <select
          style={input}
          value={usuarioId}
          onChange={e => setUsuarioId(e.target.value)}
        >
          <option value="">Selecione</option>
          {usuarios.map(u => (
            <option key={u.id} value={u.id}>
              {u.nome}
            </option>
          ))}
        </select>
      </div>

      {/* LIVROS */}
      <div style={card}>
        <h2>Selecionar Livros</h2>
        {livros.map(l => (
          <label key={l.id} style={checkbox}>
            <input
              type="checkbox"
              onChange={() => toggleLivro(l.id)}
              checked={livrosSelecionados.includes(l.id)}
            />
            {l.titulo} ({l.qtdEmprestados}/{l.quantidade})
          </label>
        ))}
      </div>

      {/* BOTÃO */}
      <button style={button} onClick={emprestar}>
        📖 Emprestar
      </button>

      {/* EMPRÉSTIMOS */}
      <div style={card}>
        <h2>Empréstimos Ativos</h2>
        {emprestimos
          .filter(e => e.status === "ativo")
          .map(e => (
            <div key={e.id} style={emprestimoItem}>
              <span>{e.id}</span>
              <button style={smallButton} onClick={() => devolver(e.id)}>
                Devolver
              </button>
            </div>
          ))}
      </div>
    </div>
  );
}

/* 🎨 ESTILO */

const container = {
  backgroundColor: "#121212",
  color: "#fff",
  minHeight: "100vh",
  padding: "20px",
  fontFamily: "Arial"
};

const title = {
  textAlign: "center" as const,
  marginBottom: "20px"
};

const card = {
  backgroundColor: "#1e1e1e",
  padding: "15px",
  borderRadius: "10px",
  marginBottom: "20px"
};

const input = {
  width: "100%",
  padding: "10px",
  backgroundColor: "#2a2a2a",
  color: "#fff",
  border: "1px solid #555",
  borderRadius: "5px"
};

const checkbox = {
  display: "block",
  marginBottom: "5px"
};

const button = {
  width: "100%",
  padding: "12px",
  backgroundColor: "#4CAF50",
  color: "#fff",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  marginBottom: "20px"
};

const smallButton = {
  padding: "5px 10px",
  backgroundColor: "#e53935",
  color: "#fff",
  border: "none",
  borderRadius: "5px",
  cursor: "pointer"
};

const emprestimoItem = {
  display: "flex",
  justifyContent: "space-between",
  marginBottom: "10px"
};