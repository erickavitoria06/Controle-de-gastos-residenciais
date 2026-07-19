using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ControleGastos.API.Data;
using ControleGastos.API.Models;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace ControleGastos.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class RelatoriosController : ControllerBase
    {
        private readonly AppDbContext _context;

        public RelatoriosController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("totais")]
        public async Task<IActionResult> ObterTotaisGerais()
        {
            var pessoas = await _context.Pessoas
                .Include(p => p.Transacoes)
                .ToListAsync();

            var relatorio = new RelatorioGeralDto();

            foreach (var pessoa in pessoas)
            {
                var receitas = pessoa.Transacoes
                    .Where(t => t.Tipo == TipoTransacao.Receita)
                    .Sum(t => t.Valor);

                var despesas = pessoa.Transacoes
                    .Where(t => t.Tipo == TipoTransacao.Despesa)
                    .Sum(t => t.Valor);

                var saldo = receitas - despesas;

                relatorio.RelatorioPessoas.Add(new TotalPessoaDto
                {
                    Nome = pessoa.Nome,
                    TotalReceitas = receitas,
                    TotalDespesas = despesas,
                    Saldo = saldo
                });

                relatorio.TotalGeralReceitas += receitas;
                relatorio.TotalGeralDespesas += despesas;
            }

            relatorio.SaldoLiquidoGeral = relatorio.TotalGeralReceitas - relatorio.TotalGeralDespesas;

            return Ok(relatorio);
        }
    }
}