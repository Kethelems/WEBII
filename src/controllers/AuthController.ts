import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import * as UserModel from '../models/UserModel';
import { enviarCodigoVerificacao } from '../config/email';

function gerarCodigo(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function showLogin(req: Request, res: Response) {
  if (req.session.user) return res.redirect('/');
  res.render('login', { erro: null });
}

export async function login(req: Request, res: Response) {
  const { email, senha } = req.body;
  const usuario = UserModel.buscarPorEmail(email);

  if (!usuario || !bcrypt.compareSync(senha, usuario.senha))
    return res.render('login', { erro: 'E-mail ou senha inválidos.' });

  if (!usuario.ativo)
    return res.render('login', { erro: 'Conta inativa. Verifique seu e-mail ou aguarde ativação.' });

  req.session.user = { id: usuario.id, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil };

  if (usuario.perfil === 'admin') return res.redirect('/admin');
  if (usuario.perfil === 'vendedor') return res.redirect('/vendedor');
  return res.redirect('/comprador');
}

export function showSignup(req: Request, res: Response) {
  if (req.session.user) return res.redirect('/');
  res.render('signup', { erro: null });
}

export async function signup(req: Request, res: Response) {
  const { nome, email, senha, confirmar_senha, perfil } = req.body;

  if (!nome || !email || !senha || !perfil)
    return res.render('signup', { erro: 'Preencha todos os campos.' });

  if (senha !== confirmar_senha)
    return res.render('signup', { erro: 'As senhas não coincidem.' });

  if (UserModel.buscarPorEmail(email))
    return res.render('signup', { erro: 'Este e-mail já está cadastrado.' });

  if (!['comprador', 'vendedor'].includes(perfil))
    return res.render('signup', { erro: 'Perfil inválido.' });

  const usuario = UserModel.criar(nome, email, senha, perfil);
  const codigo = gerarCodigo();
  const expira = Date.now() + 30 * 60 * 1000;
  UserModel.salvarCodigo(usuario.id, codigo, expira);

  await enviarCodigoVerificacao(email, nome, codigo);

  res.redirect(`/verificar-email?email=${encodeURIComponent(email)}`);
}

export function showVerificarEmail(req: Request, res: Response) {
  res.render('verify-email', { email: req.query.email || '', erro: null, sucesso: null });
}

export async function verificarEmail(req: Request, res: Response) {
  const { email, codigo } = req.body;
  const usuario = UserModel.buscarPorEmail(email);

  if (!usuario)
    return res.render('verify-email', { email, erro: 'Usuário não encontrado.', sucesso: null });

  if (!usuario.codigo_verificacao || !usuario.codigo_expira_em)
    return res.render('verify-email', { email, erro: 'Nenhum código pendente.', sucesso: null });

  if (Date.now() > usuario.codigo_expira_em)
    return res.render('verify-email', { email, erro: 'Código expirado. Solicite um novo.', sucesso: null });

  if (usuario.codigo_verificacao !== codigo)
    return res.render('verify-email', { email, erro: 'Código inválido.', sucesso: null });

  UserModel.ativar(usuario.id);
  res.render('verify-email', { email, erro: null, sucesso: 'E-mail verificado! Você já pode fazer login.' });
}

export async function reenviarCodigo(req: Request, res: Response) {
  const { email } = req.body;
  const usuario = UserModel.buscarPorEmail(email);

  if (!usuario)
    return res.render('verify-email', { email, erro: 'Usuário não encontrado.', sucesso: null });

  const codigo = gerarCodigo();
  const expira = Date.now() + 30 * 60 * 1000;
  UserModel.salvarCodigo(usuario.id, codigo, expira);
  await enviarCodigoVerificacao(email, usuario.nome, codigo);

  res.render('verify-email', { email, erro: null, sucesso: 'Novo código enviado para seu e-mail.' });
}

export function logout(req: Request, res: Response) {
  req.session.destroy(() => res.redirect('/login'));
}
