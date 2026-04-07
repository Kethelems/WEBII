import { Request, Response } from 'express';
import * as UserModel from '../models/UserModel';
import * as LogModel from '../models/LogModel';

export function dashboard(req: Request, res: Response) {
  const usuarios = UserModel.listarTodos();
  res.render('admin', { usuario: req.session.user, usuarios });
}

export function alterarStatus(req: Request, res: Response) {
  const id = parseInt(req.params.id);
  const usuario = UserModel.buscarPorId(id);

  if (!usuario) return res.redirect('/admin');

  const novoStatus = usuario.ativo ? 0 : 1;
  UserModel.alterarStatus(id, novoStatus);
  res.redirect('/admin');
}

export function logs(req: Request, res: Response) {
  const logs = LogModel.listarTodos();
  res.render('logs', { usuario: req.session.user, logs });
}
