import { Component } from '@angular/core';
import { Routes } from '@angular/router';
import { adminGuard } from './guards/admin.guard';
import { authGuard, guestGuard } from './guards/auth.guard';
import { About } from './pages/about/about';
import { AdminDashboard } from './pages/admin-dashboard/admin-dashboard';
import { Carta } from './pages/carta/carta';
import { Contact } from './pages/contact/contact';
import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { MyOrders } from './pages/my-orders/my-orders';
import { OrderSuccess } from './pages/order-success/order-success';
import { Register } from './pages/register/register';

export const routes: Routes = [
  { path: '', component: Home, title: 'MOKA - Juguería & Café' },
  { path: 'nosotros', component: About, title: 'Sobre Nosotros - MOKA' },
  { path: 'carta', component: Carta, title: 'Nuestra Carta - MOKA' },
  { path: 'contacto', component: Contact, title: 'Contáctanos - MOKA' },
  { path: 'login', component: Login, canActivate: [guestGuard], title: 'Iniciar Sesión - MOKA' },
  { path: 'register', component: Register, canActivate: [guestGuard], title: 'Registro - MOKA' },
  { path: 'mis-pedidos', component: MyOrders, canActivate: [authGuard], title: 'Mis Pedidos - MOKA' },
  { path: 'pedido-confirmado/:id', component: OrderSuccess, canActivate: [authGuard], title: 'Pedido Confirmado - MOKA' },
  { path: 'admin', component: AdminDashboard, canActivate: [adminGuard], title: 'Panel Admin - MOKA' },
  { path: '**', redirectTo: '' }
];
