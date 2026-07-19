using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ControleGastos.API.Data;
using ControleGastos.API.Models;
using System;
using System.Threading.Tasks;

namespace ControleGastos.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TransacoesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public TransacoesController(AppDbContext context)
        {
            _context = context;
        }

        // 1. LISTAGEM: Retorna todas as transações (Criação e listagem exigidas)
        [HttpGet]
        public async Task<IActionResult> ListarTodas()
        {
            var transacoes = await _context.Transacoes.Include(t => t.Pessoa).ToListAsync();
            return Ok(transacoes);
        }

        // 2. CRIAÇÃO COM REGRAS DE NEGÓCIO: Cadastra uma nova transação
        [HttpPost]
        public async Task<IActionResult> Criar([FromBody] Transacao transacao)
        {
            // Regra 1: Verificar se a pessoa informada realmente existe no banco de dados
            var pessoa = await _context.Pessoas.FindAsync(transacao.PessoaId);
            if (pessoa == null)
            {
                return BadRequest("Erro: A pessoa informada para esta transação não existe no cadastro.");
            }

            // Regra 2: Se for menor de idade (menor de 18 anos), apenas despesas podem ser cadastradas
            if (pessoa.Idade < 18 && transacao.Tipo == TipoTransacao.Receita)
            {
                return BadRequest("Erro de Validação: Menores de 18 anos só podem cadastrar despesas.");
            }

            // Garante que o ID da transação será gerado automaticamente se não for enviado
            if (transacao.Id == Guid.Empty)
            {
                transacao.Id = Guid.NewGuid();
            }

            _context.Transacoes.Add(transacao);
            await _context.SaveChangesAsync();

            return Ok(transacao);
        }
    }
}