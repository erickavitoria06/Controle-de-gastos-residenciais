import { useState, useEffect } from 'react';
import axios from 'axios';

interface Pessoa {
  id: string;
  nome: string;
  idade: number;
}

interface RelatorioGeralDto {
  relatorioPessoas: any[];
  totalGeralReceitas: number;
  totalGeralDespesas: number;
  saldoLiquidoGeral: number;
}

const API_URL = 'http://localhost:5189/api'; 

function App() {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [relatorio, setRelatorio] = useState<RelatorioGeralDto | null>(null);

  const [nome, setNome] = useState('');
  const [idade, setIdade] = useState<number | ''>('');
  
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState<number | ''>('');
  const [tipo, setTipo] = useState<number>(0); 
  const [pessoaSelecionada, setPessoaSelecionada] = useState('');

  const [mensagem, setMensagem] = useState({ texto: '', erro: false });

  const carregarDados = async () => {
    try {
      const resPessoas = await axios.get(`${API_URL}/pessoas`);
      setPessoas(resPessoas.data);

      const resTotais = await axios.get(`${API_URL}/relatorios/totais`);
      setRelatorio(resTotais.data);
    } catch (err) {
      console.error("Erro ao carregar dados da API", err);
    }
  };

  useEffect(() => {
    carregarDados();
  }, []);

  const handleCriarPessoa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome || !idade) return;

    try {
      await axios.post(`${API_URL}/pessoas`, { nome, idade: Number(idade) });
      setNome('');
      setIdade('');
      setMensagem({ texto: 'Pessoa cadastrada com sucesso!', erro: false });
      carregarDados();
    } catch (err) {
      setMensagem({ texto: 'Erro ao cadastrar pessoa.', erro: true });
    }
  };

  const handleCriarTransacao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!descricao || !valor || !pessoaSelecionada) {
      setMensagem({ texto: 'Preencha todos os campos da transação.', erro: true });
      return;
    }

    try {
      await axios.post(`${API_URL}/transacoes`, {
        descricao,
        valor: Number(valor),
        tipo: Number(tipo),
        pessoaId: pessoaSelecionada
      });
      setDescricao('');
      setValor('');
      setMensagem({ texto: 'Transação registrada com sucesso!', erro: false });
      carregarDados();
    } catch (err: any) {
      const msgErro = err.response?.data || 'Erro ao registrar transação.';
      setMensagem({ texto: msgErro, erro: true });
    }
  };

  const handleDeletarPessoa = async (id: string) => {
    if (window.confirm("Tem certeza? Isso apagará a pessoa e todas as transações dela!")) {
      try {
        await axios.delete(`${API_URL}/pessoas/${id}`);
        setMensagem({ texto: 'Pessoa removida do sistema.', erro: false });
        carregarDados();
      } catch (err) {
        setMensagem({ texto: 'Erro ao deletar pessoa.', erro: true });
      }
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>🏡 Controle de Gastos Residenciais</h1>
      
      {mensagem.texto && (
        <div style={{
          padding: '10px', 
          marginBottom: '20px', 
          backgroundColor: mensagem.erro ? '#dc3545' : '#28a745', 
          color: '#fff',
          borderRadius: '4px'
        }}>
          {mensagem.texto}
        </div>
      )}

      <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
        
        {/* COLUNA 1: FORMULÁRIOS */}
        <div style={{ flex: '1', minWidth: '300px' }}>
          <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
            <h3>👤 Cadastrar Morador</h3>
            <form onSubmit={handleCriarPessoa}>
              <input type="text" placeholder="Nome" value={nome} onChange={e => setNome(e.target.value)} style={inputStyle} /><br/>
              <input type="number" placeholder="Idade" value={idade} onChange={e => setIdade(e.target.value === '' ? '' : Number(e.target.value))} style={inputStyle} /><br/>
              <button type="submit" style={buttonStyle}>Adicionar</button>
            </form>
          </div>

          <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px' }}>
            <h3>💰 Registrar Transação</h3>
            <form onSubmit={handleCriarTransacao}>
              <select value={pessoaSelecionada} onChange={e => setPessoaSelecionada(e.target.value)} style={inputStyle}>
                <option value="">Selecione o Responsável</option>
                {pessoas.map(p => (
                  <option key={p.id} value={p.id}>{p.nome} ({p.idade} anos)</option>
                ))}
              </select><br/>
              <input type="text" placeholder="Descrição (Ex: Luz, Mercado)" value={descricao} onChange={e => setDescricao(e.target.value)} style={inputStyle} /><br/>
              <input type="number" placeholder="Valor (R$)" value={valor} onChange={e => setValor(e.target.value === '' ? '' : Number(e.target.value))} style={inputStyle} /><br/>
              <select value={tipo} onChange={e => setTipo(Number(e.target.value))} style={inputStyle}>
                <option value={0}>Despesa (Gasto)</option>
                <option value={1}>Receita (Ganho)</option>
              </select><br/>
              <button type="submit" style={{ ...buttonStyle, backgroundColor: '#28a745' }}>Lançar Transação</button>
            </form>
          </div>
        </div>

        {/* COLUNA 2: LISTAGEM DE MORADORES */}
        <div style={{ flex: '1', minWidth: '300px' }}>
          <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px' }}>
            <h3>👥 Residentes Cadastrados</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #ddd' }}>
                  <th style={{ textAlign: 'left' }}>Nome</th>
                  <th>Idade</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {pessoas.map(p => (
                  <tr key={p.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '8px 0' }}>{p.nome}</td>
                    <td style={{ textAlign: 'center' }}>{p.idade}</td>
                    <td style={{ textAlign: 'center' }}>
                      <button onClick={() => handleDeletarPessoa(p.id)} style={{ backgroundColor: '#dc3545', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}>Excluir</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* COLUNA 3: CONSULTA DE TOTAIS */}
        <div style={{ flex: '1.5', minWidth: '400px' }}>
          <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px', backgroundColor: '#f9f9f9' }}>
            <h3>📊 Resumo Financeiro Individual</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #ddd', backgroundColor: '#eaeaea' }}>
                  <th style={{ padding: '8px', textAlign: 'left' }}>Nome</th>
                  <th style={{ padding: '8px', textAlign: 'right' }}>Receitas</th>
                  <th style={{ padding: '8px', textAlign: 'right' }}>Despesas</th>
                  <th style={{ padding: '8px', textAlign: 'right' }}>Saldo</th>
                </tr>
              </thead>
              <tbody>
                {relatorio && Array.isArray((relatorio as any).relatorioPessoas) && 
                  (relatorio as any).relatorioPessoas.map((r: any, index: number) => (
                    <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '8px' }}>{r.nome}</td>
                      <td style={{ padding: '8px', textAlign: 'right', color: 'green' }}>R$ {r.totalReceitas?.toFixed(2) || '0.00'}</td>
                      <td style={{ padding: '8px', textAlign: 'right', color: 'red' }}>R$ {r.totalDespesas?.toFixed(2) || '0.00'}</td>
                      <td style={{ padding: '8px', textAlign: 'right', fontWeight: 'bold', color: r.saldo >= 0 ? 'blue' : 'orange' }}>
                        R$ {r.saldo?.toFixed(2) || '0.00'}
                      </td>
                    </tr>
                ))}
              </tbody>
            </table>

            {relatorio && (
              <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#e2f0d9', borderRadius: '6px', border: '1px solid #a9d18e' }}>
                <h4>🏠 Balanço Líquido da Casa</h4>
                <p>Total Receitas Gerais: <span style={{ color: 'green', fontWeight: 'bold' }}>R$ {relatorio.totalGeralReceitas?.toFixed(2) || '0.00'}</span></p>
                <p>Total Despesas Gerais: <span style={{ color: 'red', fontWeight: 'bold' }}>R$ {relatorio.totalGeralDespesas?.toFixed(2) || '0.00'}</span></p>
                <hr />
                <h3>Saldo Líquido Geral: <span style={{ color: relatorio.saldoLiquidoGeral >= 0 ? 'darkgreen' : 'darkred' }}>R$ {relatorio.saldoLiquidoGeral?.toFixed(2) || '0.00'}</span></h3>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = { width: '100%', padding: '8px', marginBottom: '10px', boxSizing: 'border-box' };
const buttonStyle: React.CSSProperties = { width: '100%', padding: '10px', backgroundColor: '#007bff', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' };

export default App;