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
    public class PessoasController : ControllerBase
    {
        private readonly AppDbContext _context;

        // O construtor recebe o nosso banco de dados que configuramos no Program.cs
        public PessoasController(AppDbContext context)
        {
            _context = context;
        }

        // 1. LISTAGEM: Retorna todas as pessoas cadastradas
        [HttpGet]
        public async Task<IActionResult> ListarTodos()
        {
            var pessoas = await _context.Pessoas.ToListAsync();
            return Ok(pessoas);
        }

        // 2. CRIAÇÃO: Cadastra uma nova pessoa
        [HttpPost]
        public async Task<IActionResult> Criar([FromBody] Pessoa pessoa)
        {
            // Garante que o ID será gerado automaticamente se não for enviado
            if (pessoa.Id == Guid.Empty)
            {
                pessoa.Id = Guid.NewGuid();
            }

            _context.Pessoas.Add(pessoa);
            await _context.SaveChangesAsync();

            return Ok(pessoa);
        }

        // 3. DELEÇÃO: Remove uma pessoa (e deleta as transações dela em cascata)
        [HttpDelete("{id}")]
        public async Task<IActionResult> Deletar(Guid id)
        {
            var pessoa = await _context.Pessoas.FindAsync(id);
            
            if (pessoa == null)
            {
                return NotFound("Pessoa não encontrada.");
            }

            _context.Pessoas.Remove(pessoa);
            await _context.SaveChangesAsync();

            return Ok("Pessoa e suas transações foram removidas com sucesso.");
        }
    }
}