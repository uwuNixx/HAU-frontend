import { describe, it, expect, beforeEach } from '@jest/globals';
import AuthorizationAPI from './AuthorizationAPI';

describe('AuthorizationAPI', () => {
  beforeEach(() => {
    AuthorizationAPI.logout();
  });

  it('returns null before login', () => {
    expect(AuthorizationAPI.getCurrentUser()).toBeNull();
  });

  it('logs in with valid credentials', () => {
    const user = AuthorizationAPI.login('admin', 'admin');

    expect(user).toMatchObject({
      login: 'admin',
      role: 'Администратор',
      fullName: 'Администратор',
    });
    expect(AuthorizationAPI.getCurrentUser()).toEqual(user);
  });

  it('returns null and keeps the user logged out for invalid credentials', () => {
    expect(AuthorizationAPI.login('admin', 'wrong')).toBeNull();
    expect(AuthorizationAPI.getCurrentUser()).toBeNull();
  });

  it('logs out', () => {
    AuthorizationAPI.login('dispatcher1', '12345');

    expect(AuthorizationAPI.logout()).toBe(true);
    expect(AuthorizationAPI.getCurrentUser()).toBeNull();
  });
});
