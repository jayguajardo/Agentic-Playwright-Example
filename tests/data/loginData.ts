import { validUser } from './users';

export const wrongPasswordUser = {
  email: validUser.email,
  password: 'wrongpass',
};

export const unknownEmailUser = {
  email: 'nobody@techmart.com',
  password: validUser.password,
};

export const messages = {
  invalidCredentials: 'Invalid credentials',
  loginToast: 'Login successful! Redirecting...',
  logoutToast: 'Logged out successfully',
  greeting: `Hi, ${validUser.name}`,
};

export const routes = {
  login: '/login.html',
  home: '/',
  currentUserApi: '/api/user',
};
