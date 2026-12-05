import { PublicClientApplication } from '@azure/msal-browser';

const msalConfig = {
  auth: {
    clientId:    '02617f09-b928-41c5-a8cc-432069e13d2a',
    authority:   'https://login.microsoftonline.com/96932ae4-7193-4623-b5cc-abcd702f59d7',
    // Se usa la dirección desde la que se abrió la página, así funciona con cualquier IP
    redirectUri: window.location.origin,
    postLogoutRedirectUri: window.location.origin + '/login',
  },
  cache: { cacheLocation: 'localStorage', storeAuthStateInCookie: false }
};

export const msalAdmin   = new PublicClientApplication(msalConfig);
export const msalCliente = msalAdmin;
export const msalInstance = msalAdmin;

export const loginRequestAdmin = {
  scopes: [
    'api://02617f09-b928-41c5-a8cc-432069e13d2a/read',
    'api://02617f09-b928-41c5-a8cc-432069e13d2a/write'
  ]
};

export const loginRequestCliente = loginRequestAdmin;
export const loginRequest = loginRequestAdmin;

export async function getAccessToken() {
  const accounts = msalAdmin.getAllAccounts();
  if (accounts.length === 0) return null;
  const account = accounts[0];
  msalAdmin.setActiveAccount(account);
  try {
    const result = await msalAdmin.acquireTokenSilent({ ...loginRequestAdmin, account });
    return result.accessToken;
  } catch { return null; }
}

export function isAuthenticated() {
  return msalAdmin.getAllAccounts().length > 0;
}

export function getAccount() {
  return msalAdmin.getAllAccounts()[0] || null;
}

export async function loginMsal() {
  await msalAdmin.loginRedirect(loginRequestAdmin);
}

export async function logoutMsal() {
  localStorage.clear();
  sessionStorage.clear();
  msalAdmin.clearCache();
  const accounts = msalAdmin.getAllAccounts();
  if (accounts.length > 0) {
    const tenantId = '96932ae4-7193-4623-b5cc-abcd702f59d7';
    const postLogout = encodeURIComponent(window.location.origin + '/login');
    window.location.href =
      `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/logout?post_logout_redirect_uri=${postLogout}`;
  } else {
    window.location.href = '/login';
  }
}