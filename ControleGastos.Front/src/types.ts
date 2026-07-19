export interface Pessoa {
  id: string;
  nome: string;
  idade: number;
}

export interface Transacao {
  id: string;
  descricao: string;
  valor: number;
  tipo: 0 | 1; // 0 = Despesa, 1 = Receita
  pessoaId: string;
  pessoa?: Pessoa;
}

export interface TotalPessoaDto {
  nome: string;
  totalReceitas: number;
  totalDespesas: number;
  saldo: number;
}

export interface RelatorioGeralDto {
  relatorioPessoas: TotalPessoaDto[];
  totalGeralReceitas: number;
  totalGeralDespesas: number;
  saldoLiquidoGeral: number;
}