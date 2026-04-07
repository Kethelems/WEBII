import db from '../config/db';

export interface Log {
  id: number;
  usuario_id: number | null;
  usuario_email: string | null;
  metodo: string;
  rota: string;
  resumo: string;
  criado_em: number;
}

export function registrar(
  metodo: string,
  rota: string,
  resumo: string,
  usuario_id?: number,
  usuario_email?: string
): void {
  db.prepare(
    'INSERT INTO logs (usuario_id, usuario_email, metodo, rota, resumo) VALUES (?, ?, ?, ?, ?)'
  ).run(usuario_id ?? null, usuario_email ?? null, metodo, rota, resumo);
}

export function listarTodos(): Log[] {
  return db.prepare('SELECT * FROM logs ORDER BY criado_em DESC').all() as Log[];
}
