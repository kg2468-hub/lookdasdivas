import { useState, type FormEvent } from 'react';
import { CheckCircle, LockSimple, Star } from '@phosphor-icons/react';
import type { AuthUser, ProductReview } from '../../types/store';
import { sanitizePlainText } from '../../core/security/sanitize';

interface ReviewsSectionProps {
  productId: string;
  reviews: ProductReview[];
  currentUser: AuthUser | null;
  onAddReview: (review: Omit<ProductReview, 'id' | 'createdAt' | 'verifiedPurchase'>) => void;
  onRequireLogin: () => void;
}

function formatDatePtBr(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function ReviewsSection({
  productId,
  reviews,
  currentUser,
  onAddReview,
  onRequireLogin,
}: ReviewsSectionProps) {
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  const avg =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 5;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireLogin();
      return;
    }

    const safeTitle = sanitizePlainText(title, 80);
    const safeComment = sanitizePlainText(comment, 480);

    if (safeTitle.length < 3) {
      setError('Escreva um título curto para a sua avaliação.');
      return;
    }
    if (safeComment.length < 10) {
      setError('Conte um pouquinho mais sobre o que achou da peça (mínimo 10 caracteres).');
      return;
    }

    setError('');
    onAddReview({
      productId,
      authorName: currentUser.name,
      rating,
      title: safeTitle,
      comment: safeComment,
    });
    setTitle('');
    setComment('');
    setRating(5);
  };

  return (
    <section className="reviews-section" aria-labelledby="reviews-heading">
      <div className="reviews-header">
        <div>
          <span className="section-header__eyebrow">Opiniões reais</span>
          <h2 id="reviews-heading" className="section-header__title" style={{ textAlign: 'left' }}>
            Avaliações de quem comprou
          </h2>
        </div>

        <div className="reviews-score">
          <span className="reviews-score__num">{avg.toFixed(1)}</span>
          <div>
            <div className="stars-row" aria-label={`Média ${avg.toFixed(1)} de 5 estrelas`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  size={15}
                  weight={n <= Math.round(avg) ? 'fill' : 'light'}
                  aria-hidden="true"
                />
              ))}
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
              {reviews.length} {reviews.length === 1 ? 'avaliação' : 'avaliações'}
            </p>
          </div>
        </div>
      </div>

      <div className="reviews-grid">
        {reviews.map((review) => (
          <article key={review.id} className="review-card">
            <div className="review-card__top">
              <div className="stars-row" aria-label={`${review.rating} de 5 estrelas`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    size={13}
                    weight={n <= review.rating ? 'fill' : 'light'}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                {formatDatePtBr(review.createdAt)}
              </span>
            </div>

            <h3 className="review-card__title">{review.title}</h3>
            <p className="review-card__text">{review.comment}</p>

            <div className="review-card__footer">
              <span>
                {review.authorName}
                {review.purchasedSize ? ` • Tam. ${review.purchasedSize}` : ''}
              </span>
              {review.verifiedPurchase && (
                <span className="verified-badge">
                  <CheckCircle size={13} weight="light" aria-hidden="true" />
                  Compra verificada
                </span>
              )}
            </div>
          </article>
        ))}
      </div>

      <div className="review-composer">
        {currentUser ? (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', fontWeight: 500 }}>
                Compartilhe sua experiência
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                Publicando como {currentUser.name}
              </p>
            </div>

            <div className="stars-row" role="radiogroup" aria-label="Escolha sua nota">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={rating === n}
                  aria-label={`${n} ${n === 1 ? 'estrela' : 'estrelas'}`}
                  onClick={() => setRating(n)}
                  style={{ padding: '2px', color: 'var(--accent-gold)' }}
                >
                  <Star size={22} weight={n <= rating ? 'fill' : 'light'} />
                </button>
              ))}
            </div>

            <div className="form-field">
              <label htmlFor="review-title">Título da avaliação</label>
              <input
                id="review-title"
                type="text"
                className="form-input"
                maxLength={80}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Tecido maravilhoso e caimento leve"
              />
            </div>

            <div className="form-field">
              <label htmlFor="review-comment">Seu comentário</label>
              <textarea
                id="review-comment"
                className="form-textarea"
                maxLength={480}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Conte como ficou o tamanho, a cor e o conforto da peça..."
              />
            </div>

            {error && <p className="error-text">{error}</p>}

            <div>
              <button type="submit" className="btn btn--primary">
                Publicar avaliação
              </button>
            </div>
          </form>
        ) : (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              <LockSimple size={22} weight="light" color="var(--accent-rose)" aria-hidden="true" />
              <div>
                <p style={{ fontSize: '0.92rem', fontWeight: 500, color: 'var(--ink-primary)' }}>
                  Quer deixar uma avaliação?
                </p>
                <p style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                  Todos podem ler os comentários livremente. Para publicar, entre na sua conta.
                </p>
              </div>
            </div>
            <button type="button" className="btn btn--primary" onClick={onRequireLogin}>
              Entrar para avaliar
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
