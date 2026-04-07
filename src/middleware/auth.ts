import { Request, Response, NextFunction } from 'express';
import * as LogModel from '../models/LogModel';

export function isAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.user) return res.redirect('/login');
  next();
}

export function isAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session.user || req.session.user.perfil !== 'admin')
    return res.status(403).render('error', { mensagem: 'Acesso restrito a administradores.' });
  next();
}

export function isSeller(req: Request, res: Response, next: NextFunction) {
  if (!req.session.user || req.session.user.perfil !== 'vendedor')
    return res.status(403).render('error', { mensagem: 'Acesso restrito a vendedores.' });
  next();
}

export function isBuyer(req: Request, res: Response, next: NextFunction) {
  if (!req.session.user || req.session.user.perfil !== 'comprador')
    return res.status(403).render('error', { mensagem: 'Acesso restrito a compradores.' });
  next();
}

export function auditLog(resumo: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    LogModel.registrar(
      req.method,
      req.path,
      resumo,
      req.session.user?.id,
      req.session.user?.email
    );
    next();
  };
}
