using System;

namespace ControleGastos.API.Models
{
    // Criamos um Enum para limitar o tipo: ou é Despesa (0) ou Receita (1)
    public enum TipoTransacao
    {
        Despesa,
        Receita
    }

    public class Transacao
    {
        public Guid Id { get; set; } = Guid.NewGuid(); // Gerado automaticamente
        
        public string Descricao { get; set; } = string.Empty;
        
        public decimal Valor { get; set; }
        
        public TipoTransacao Tipo { get; set; }
        
        // Chave estrangeira: Vincula essa transação ao Id de uma Pessoa específica
        public Guid PessoaId { get; set; }
        
        // Propriedade de navegação do EF Core
        public Pessoa? Pessoa { get; set; }
    }
}