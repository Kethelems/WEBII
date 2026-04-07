import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import session from 'express-session';

declare module 'express-session' {
  interface SessionData {
    user?: {
      id: number;
      nome: string;
      email: string;
      perfil: 'admin' | 'comprador' | 'vendedor';
    };
  }
}

import * as AuthController from './controllers/AuthController';
import * as AdminController from './controllers/AdminController';
import { isAuth, isAdmin, isSeller, isBuyer, auditLog } from './middleware/auth';

const app = express();
const port = process.env.PORT || 3333;

app.set('view engine', 'ejs');
app.set('views', './src/views');

app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET!,
  saveUninitialized: false,
  resave: false,
  cookie: {}
}));

// Auth
app.get('/login', AuthController.showLogin);
app.post('/login', auditLog('Tentativa de login'), AuthController.login);
app.get('/signup', AuthController.showSignup);
app.post('/signup', auditLog('Cadastro de novo usuário'), AuthController.signup);
app.get('/verificar-email', AuthController.showVerificarEmail);
app.post('/verificar-email', auditLog('Verificação de e-mail'), AuthController.verificarEmail);
app.post('/reenviar-codigo', auditLog('Reenvio de código de verificação'), AuthController.reenviarCodigo);
app.post('/logout', auditLog('Logout'), AuthController.logout);

// Home
app.get('/', isAuth, (req, res) => {
  const { perfil } = req.session.user!;
  if (perfil === 'admin') return res.redirect('/admin');
  if (perfil === 'vendedor') return res.redirect('/vendedor');
  return res.redirect('/comprador');
});

// Admin
app.get('/admin', isAuth, isAdmin, AdminController.dashboard);
app.post('/admin/usuarios/:id/status', isAuth, isAdmin, auditLog('Alteração de status de usuário'), AdminController.alterarStatus);
app.get('/admin/logs', isAuth, isAdmin, AdminController.logs);

// Vendedor
app.get('/vendedor', isAuth, isSeller, (req, res) => {
  res.render('seller', { usuario: req.session.user });
});

// Comprador
app.get('/comprador', isAuth, isBuyer, (req, res) => {
  res.render('buyer', { usuario: req.session.user });
});

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});
