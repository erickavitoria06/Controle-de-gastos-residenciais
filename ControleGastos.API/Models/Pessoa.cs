using System;
using System.Collections.Generic;

namespace ControleGastos.API.Models
{
    public class Pessoa
    {
        // O requisito pede um identificador único e gerado automaticamente
        public Guid Id { get; set; } = Guid.NewGuid(); 
        
        public string Nome { get; set; } = string.Empty;
        
        public int Idade { get; set; }
        
        // Propriedade de navegação: Uma pessoa pode ter uma lista de transações vinculadas a ela
        public ICollection<Transacao> Transacoes { get; set; } = new List<Transacao>();
    }
}