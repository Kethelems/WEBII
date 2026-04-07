import db from '../config/db';
import bcrypt from 'bcryptjs';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  senha: string;
  perfil: 'admin' | 'comprador' | 'vendedor';
  ativo: number;
  codigo_verificacao: string | null;
  codigo_expira_em: number | null;
  criado_em: number;
}

export function criar(nome: string, email: string, senha: string, perfil: string): Usuario {
  const hash = bcrypt.hashSync(senha, 10);
  const stmt = db.prepare(
    'INSERT INTO usuarios (nome, email, senha, perfil, ativo) VALUES (@nome, @email, @senha, @perfil, 0)'
  );
  const result = stmt.run({ nome, email, senha: hash, perfil });
  return buscarPorId(result.lastInsertRowid as number)!;
}

export function buscarPorEmail(email: string): Usuario | undefined {
  return db.prepare('SELECT * FROM usuarios WHERE email = ?').get(email) as Usuario | undefined;
}

export function buscarPorId(id: number): Usuario | undefined {
  return db.prepare('SELECT * FROM usuarios WHERE id = ?').get(id) as Usuario | undefined;
}

export function listarTodos(): Usuario[] {
  return db.prepare('SELECT * FROM usuarios ORDER BY criado_em DESC').all() as Usuario[];
}

export function salvarCodigo(id: number, codigo: string, expiraEm: number): void {
  db.prepare('UPDATE usuarios SET codigo_verificacao = ?, codigo_expira_em = ? WHERE id = ?').run(codigo, expiraEm, id);
}

export function ativar(id: number): void {
  db.prepare('UPDATE usuarios SET ativo = 1, codigo_verificacao = NULL, codigo_expira_em = NULL WHERE id = ?').run(id);
}

export function alterarStatus(id: number, ativo: number): void {
  db.prepare('UPDATE usuarios SET ativo = ? WHERE id = ?').run(ativo, id);
}
