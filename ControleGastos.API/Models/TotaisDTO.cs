using System.Collections.Generic;

namespace ControleGastos.API.Models
{
    public class TotalPessoaDto
    {
        public string Nome { get; set; } = string.Empty;
        public decimal TotalReceitas { get; set; }
        public decimal TotalDespesas { get; set; }
        public decimal Saldo { get; set; }
    }

    public class RelatorioGeralDto
    {
        public List<TotalPessoaDto> RelatorioPessoas { get; set; } = new List<TotalPessoaDto>();
        public decimal TotalGeralReceitas { get; set; }
        public decimal TotalGeralDespesas { get; set; }
        public decimal SaldoLiquidoGeral { get; set; }
    }
}