import { useState, type FormEvent } from 'react';
import { type User } from 'firebase/auth';
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, Clock, LogIn, Send, Star, Trash2 } from 'lucide-react';
import { countWords, type UserReview } from '../lib/cms';
import {
  db,
  handleFirestoreError,
  makeSafeId,
  OperationType,
  signInWithGoogle,
} from '../lib/firebase';

interface ReviewsSectionProps {
  approvedReviews: UserReview[];
  myReviews: UserReview[];
  user: User | null;
  onReviewSubmitted: () => void;
  onReviewDeleted: (id: string) => void;
  loading: boolean;
}

const MIN_WORDS = 50;
const MAX_WORDS = 70;

export function ReviewsSection({
  approvedReviews,
  myReviews,
  user,
  onReviewSubmitted,
  onReviewDeleted,
  loading,
}: ReviewsSectionProps) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [authorName, setAuthorName] = useState('');
  const [batchLabel, setBatchLabel] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showForm, setShowForm] = useState(false);

  const wordCount = countWords(message);
  const charLen = message.trim().length;
  const wordCountValid = wordCount >= MIN_WORDS && wordCount <= MAX_WORDS;

  const avgRating =
    approvedReviews.length > 0
      ? approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length
      : 0;

  const handleSignIn = async () => {
    setError('');
    setSigningIn(true);
    try {
      const cred = await signInWithGoogle();
      if (!authorName && cred.user.displayName) {
        setAuthorName(cred.user.displayName.slice(0, 60));
      }
      setShowForm(true);
    } catch {
      setError('Google sign-in was cancelled or blocked. Please try again.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!user) {
      setError('Please sign in with Google to submit your review.');
      return;
    }

    const cleanName = (authorName || user.displayName || '').trim().slice(0, 60);
    if (cleanName.length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (rating < 1 || rating > 5) {
      setError('Please select a star rating from 1 to 5.');
      return;
    }
    if (!wordCountValid) {
      setError(`Your review must be between ${MIN_WORDS} and ${MAX_WORDS} words (currently ${wordCount}).`);
      return;
    }
    if (charLen < 150 || charLen > 800) {
      setError('Please keep your review message between 150 and 800 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const id = makeSafeId('rev');
      const payload = {
        authorUid: user.uid,
        authorName: cleanName,
        batchLabel: batchLabel.trim().slice(0, 40),
        rating: Math.round(rating),
        message: message.trim(),
        status: 'pending' as const,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'reviews', id), payload);
      setMessage('');
      setBatchLabel('');
      setRating(5);
      setSuccessMsg('Thank you! Your review has been submitted and awaits admin approval.');
      onReviewSubmitted();
    } catch (err) {
      setError('Could not submit review. Please try again.');
      handleFirestoreError(err, OperationType.CREATE, 'reviews');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteOwn = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'reviews', id));
      onReviewDeleted(id);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `reviews/${id}`);
    }
  };

  const pendingMine = myReviews.filter((r) => r.status !== 'approved');

  return (
    <section id="reviews" className="py-12 sm:py-16 bg-[#100B0A] border-t border-white/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-medium">
              Verified Experiences
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-[#F5F1EA] mt-1.5">
              User Reviews
            </h2>
            <div className="section-rule mt-3" />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {approvedReviews.length > 0 && (
              <div className="flex items-center gap-2 text-sm text-[#F5F1EA]">
                <div className="flex items-center text-[#E5B352]">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`w-4 h-4 ${
                        n <= Math.round(avgRating) ? 'fill-current' : 'text-white/20'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-mono-num font-semibold">{avgRating.toFixed(1)}</span>
                <span className="text-[#9A8D81]">
                  ({approvedReviews.length} approved)
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowForm((prev) => !prev)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-[0.08em] bg-[#E5B352] text-[#100B0A] rounded hover:bg-[#F0C46C] transition-colors cursor-pointer whitespace-nowrap"
            >
              {showForm ? 'Close Form' : 'Write a Review'}
            </button>
          </div>
        </div>

        {/* Review Submission Drawer / Card */}
        {showForm && (
          <div className="mb-8 hairline-brass rounded-lg p-5 sm:p-6">
            {!user ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-xl uppercase tracking-wide text-[#F5F1EA]">
                    Share Your Experience
                  </h3>
                  <p className="text-sm text-[#C9BFB4] mt-1">
                    Sign in with Google to submit a star rating and a 50–70 word review. All
                    reviews appear publicly after admin approval.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSignIn}
                  disabled={signingIn}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-bold uppercase tracking-wider bg-[#E5B352] text-[#100B0A] rounded hover:bg-[#F0C46C] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-4 h-4" />
                  {signingIn ? 'Signing in...' : 'Sign in with Google'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-xl uppercase tracking-wide text-[#F5F1EA]">
                      Write Your Review
                    </h3>
                    <p className="text-xs text-[#9A8D81] mt-0.5">
                      Signed in as {user.email} · Published once approved by an admin.
                    </p>
                  </div>

                  {/* Interactive 5-Star Picker */}
                  <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = star <= (hoverRating || rating);
                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                          aria-checked={rating === star}
                          role="radio"
                          className="p-1 cursor-pointer transition-transform hover:scale-110"
                        >
                          <Star
                            className={`w-6 h-6 ${
                              active ? 'text-[#E5B352] fill-[#E5B352]' : 'text-white/25'
                            }`}
                          />
                        </button>
                      );
                    })}
                    <span className="ml-2 font-mono-num text-sm font-semibold text-[#E5B352]">
                      {rating}/5
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="review-name"
                      className="block text-xs uppercase tracking-wider text-[#C9BFB4] mb-1"
                    >
                      Your Name
                    </label>
                    <input
                      id="review-name"
                      type="text"
                      maxLength={60}
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder={user.displayName || 'Your full name'}
                      className="w-full px-3.5 py-2.5 text-sm rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] placeholder:text-[#786D63] focus:border-[#E5B352] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="review-batch"
                      className="block text-xs uppercase tracking-wider text-[#C9BFB4] mb-1"
                    >
                      Batch (Optional)
                    </label>
                    <input
                      id="review-batch"
                      type="text"
                      maxLength={40}
                      value={batchLabel}
                      onChange={(e) => setBatchLabel(e.target.value)}
                      placeholder="e.g. Batch 42"
                      className="w-full px-3.5 py-2.5 text-sm rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] placeholder:text-[#786D63] focus:border-[#E5B352] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label
                      htmlFor="review-message"
                      className="text-xs uppercase tracking-wider text-[#C9BFB4]"
                    >
                      Your Review Message (50 to 70 words)
                    </label>
                    <span
                      className={`font-mono-num text-xs font-semibold ${
                        wordCountValid
                          ? 'text-emerald-400'
                          : wordCount > MAX_WORDS
                            ? 'text-[#F87171]'
                            : 'text-[#E5B352]'
                      }`}
                    >
                      {wordCount} / {MIN_WORDS}–{MAX_WORDS} words
                    </span>
                  </div>
                  <textarea
                    id="review-message"
                    rows={4}
                    maxLength={800}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (error) setError('');
                      if (successMsg) setSuccessMsg('');
                    }}
                    placeholder="Share how Soldier Unplugged impacted your mindset, discipline, confidence, and life journey (50 to 70 words)..."
                    className="w-full px-3.5 py-2.5 text-sm rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] placeholder:text-[#786D63] focus:border-[#E5B352] focus:outline-none leading-relaxed"
                  />
                </div>

                {error && (
                  <p className="text-sm text-[#F87171] font-medium" role="alert">
                    {error}
                  </p>
                )}
                {successMsg && (
                  <p className="text-sm text-emerald-400 font-medium inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    {successMsg}
                  </p>
                )}

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="submit"
                    disabled={submitting || !wordCountValid}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold uppercase tracking-wider bg-[#E5B352] text-[#100B0A] rounded hover:bg-[#F0C46C] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {submitting ? 'Submitting...' : 'Submit for Approval'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* User's own pending/rejected submissions */}
        {pendingMine.length > 0 && (
          <div className="mb-6 space-y-2">
            <p className="text-xs uppercase tracking-[0.14em] text-[#9A8D81]">
              Your Submitted Reviews
            </p>
            {pendingMine.map((rev) => (
              <div
                key={rev.id}
                className="hairline-card rounded-lg px-4 py-3 flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#E5B352] uppercase">
                      <Clock className="w-3.5 h-3.5" />
                      {rev.status}
                    </span>
                    <span className="text-[#9A8D81]">·</span>
                    <span className="font-mono-num text-[#F5F1EA]">{rev.rating}/5 stars</span>
                  </div>
                  <p className="text-sm text-[#C9BFB4] mt-1 leading-relaxed">{rev.message}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteOwn(rev.id)}
                  className="p-2 text-[#9A8D81] hover:text-[#F87171] transition-colors cursor-pointer shrink-0"
                  aria-label="Delete submitted review"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Approved Reviews Display */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="hairline-card rounded-lg p-5 animate-pulse h-40" />
            ))}
          </div>
        ) : approvedReviews.length === 0 ? (
          <div className="hairline-card rounded-lg p-7 text-center">
            <p className="text-sm sm:text-base text-[#C9BFB4]">
              No approved community reviews yet. Attended a batch? Be the first to share your
              50–70 word story.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {approvedReviews.map((rev) => (
              <article
                key={rev.id}
                className="hairline-card rounded-lg p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-0.5 text-[#E5B352] mb-3">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-4 h-4 ${n <= rev.rating ? 'fill-current' : 'text-white/15'}`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-[#F5F1EA] leading-relaxed">“{rev.message}”</p>
                </div>

                <div className="pt-3 border-t border-white/10 text-xs flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#E5B352] truncate">{rev.authorName}</span>
                  {rev.batchLabel && (
                    <span className="text-[#9A8D81] whitespace-nowrap">{rev.batchLabel}</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
