import { useState, type FormEvent } from 'react';
import { SignOut, UserCircle, X } from '@phosphor-icons/react';
import type { AuthUser } from '../../types/store';
import { isValidEmail, sanitizePlainText } from '../../core/security/sanitize';

interface AuthModalProps {
  isOpen: boolean;
  reason?: string;
  currentUser: AuthUser | null;
  onClose: () => void;
  onLogin: (user: AuthUser) => void;
  onLogout: () => void;
}

export function AuthModal({
  isOpen,
  reason,
  currentUser,
  onClose,
  onLogin,
  onLogout,
}: AuthModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const safeName = sanitizePlainText(name, 80);
    const safeEmail = email.trim().toLowerCase();

    if (safeName.length < 2) {
      setError('Informe seu nome para continuarmos.');
      return;
    }
    if (!isValidEmail(safeEmail)) {
      setError('Informe um e-mail válido.');
      return;
    }

    setError('');
    // Demonstração local do fluxo de sessão (sem armazenar senha no front-end).
    // No back-end, conectar com autenticação segura (HTTP-only cookie / OAuth).
    onLogin({
      id: `usr_${Date.now()}`,
      name: safeName,
      email: safeEmail,
      createdAt: new Date().toISOString(),
    });
    setName('');
    setEmail('');
    onClose();
  };

  return (
    <>
      <div className="backdrop" onClick={onClose} aria-hidden="true" />
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
      >
        <div className="modal__header">
          <div>
            <h2 id="auth-modal-title" className="modal__title">
              {currentUser ? 'Sua conta' : 'Entrar'}
            </h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', marginTop: '0.35rem' }}>
              {currentUser
                ? 'Sessão ativa para compras e avaliações na vitrine.'
                : reason ||
                  'Você pode explorar toda a loja livremente. Entre apenas quando desejar comprar ou comentar.'}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar janela">
            <X size={20} weight="light" />
          </button>
        </div>

        {currentUser ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-linen)',
              }}
            >
              <UserCircle size={36} weight="light" color="var(--accent-rose)" aria-hidden="true" />
              <div>
                <p style={{ fontWeight: 500, fontSize: '0.96rem' }}>{currentUser.name}</p>
                <p style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                  {currentUser.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              className="btn btn--outline btn--full"
              onClick={() => {
                onLogout();
                onClose();
              }}
            >
              <SignOut size={17} weight="light" aria-hidden="true" />
              <span>Sair da conta</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-field">
              <label htmlFor="auth-name">Nome completo</label>
              <input
                id="auth-name"
                type="text"
                className="form-input"
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Maria Clara"
                autoComplete="name"
              />
            </div>

            <div className="form-field">
              <label htmlFor="auth-email">E-mail</label>
              <input
                id="auth-email"
                type="email"
                className="form-input"
                maxLength={160}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@exemplo.com"
                autoComplete="email"
              />
            </div>

            {error && <p className="error-text">{error}</p>}

            <button type="submit" className="btn btn--primary btn--full">
              Acessar conta
            </button>

            <p style={{ fontSize: '0.74rem', color: 'var(--ink-muted)', textAlign: 'center' }}>
              Ambiente de vitrine: nenhuma senha é salva no navegador. A autenticação criptografada
              será conectada junto ao back-end.
            </p>
          </form>
        )}
      </div>
    </>
  );
}
