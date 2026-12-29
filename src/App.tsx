import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
} from 'firebase/firestore';
import {
  DEFAULT_IMAGES,
  DEFAULT_MANAGED_BATCHES,
  DEFAULT_TEXTS,
  mergeImages,
  mergeTexts,
  partitionBatches,
  type ManagedBatch,
  type UserReview,
} from './lib/cms';
import { generateBrochurePdf } from './lib/generateBrochurePdf';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  signInWithGoogle,
  testConnection,
} from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { HeroAndVision } from './components/HeroAndVision';
import { SocialAndJoin } from './components/SocialAndJoin';
import { TrainingSection } from './components/TrainingSection';
import { RulesAndMonkFamily } from './components/RulesAndMonkFamily';
import { ReviewsSection } from './components/ReviewsSection';
import { PackingChecklist } from './components/PackingChecklist';
import { EnrollmentAndRefund } from './components/EnrollmentAndRefund';
import { TravelAndFooter } from './components/TravelAndFooter';
import { LightboxModal, type LightboxAsset } from './components/LightboxModal';
import { AdminPanel } from './components/AdminPanel';

function sortReviewsNewest(list: UserReview[]): UserReview[] {
  return [...list].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}

function LandingApp() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminAuthNotice, setAdminAuthNotice] = useState('');
  const [pdfGenerating, setPdfGenerating] = useState(false);

  const [texts, setTexts] = useState<Record<string, string>>(DEFAULT_TEXTS);
  const [images, setImages] = useState<Record<string, string>>(DEFAULT_IMAGES);
  const [batches, setBatches] = useState<ManagedBatch[]>(DEFAULT_MANAGED_BATCHES);
  const [usingDefaultBatches, setUsingDefaultBatches] = useState(true);

  const [approvedReviews, setApprovedReviews] = useState<UserReview[]>([]);
  const [myReviews, setMyReviews] = useState<UserReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  const [selectedBatchId, setSelectedBatchId] = useState<string>(DEFAULT_MANAGED_BATCHES[0].id);
  const [lightboxAsset, setLightboxAsset] = useState<LightboxAsset | null>(null);

  const checkAdminRole = useCallback(async (candidate: User | null): Promise<boolean> => {
    if (!candidate || !candidate.emailVerified || !candidate.email) {
      return false;
    }
    const email = candidate.email.toLowerCase();
    if (email === BOOTSTRAPPED_ADMIN_EMAIL) {
      return true;
    }
    try {
      const snap = await getDoc(doc(db, 'admins', email));
      return snap.exists();
    } catch {
      return false;
    }
  }, []);

  const loadSiteContent = useCallback(async () => {
    try {
      const snap = await getDoc(doc(db, 'site_content', 'main'));
      if (snap.exists()) {
        const data = snap.data() as {
          texts?: Record<string, string>;
          images?: Record<string, string>;
        };
        setTexts(mergeTexts(data.texts));
        setImages(mergeImages(data.images));
      }
    } catch {
      // Keep default brochure content if unavailable
    }
  }, []);

  const loadBatches = useCallback(async () => {
    try {
      const snap = await getDocs(query(collection(db, 'batches'), limit(30)));
      if (snap.empty) {
        setBatches(DEFAULT_MANAGED_BATCHES);
        setUsingDefaultBatches(true);
      } else {
        const fetched: ManagedBatch[] = snap.docs.map((d) => {
          const data = d.data() as Omit<ManagedBatch, 'id'>;
          return {
            id: d.id,
            batchNumber: data.batchNumber || '',
            label: data.label || `BATCH ${data.batchNumber || ''}`.trim(),
            dates: data.dates || '',
            startDate: data.startDate || '',
            endDate: data.endDate || '',
            duration: data.duration || '21 Days Residential',
            archived: Boolean(data.archived),
            isDefaultFallback: false,
          };
        });
        setBatches(fetched);
        setUsingDefaultBatches(false);
      }
    } catch {
      // Keep default brochure batches on read failure
    }
  }, []);

  const loadApprovedReviews = useCallback(async () => {
    setReviewsLoading(true);
    try {
      const q = query(
        collection(db, 'reviews'),
        where('status', '==', 'approved'),
        limit(30)
      );
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<UserReview, 'id'>),
      }));
      setApprovedReviews(sortReviewsNewest(list));
    } catch {
      setApprovedReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  }, []);

  const loadMyReviews = useCallback(async (uid: string) => {
    try {
      const q = query(collection(db, 'reviews'), where('authorUid', '==', uid), limit(20));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<UserReview, 'id'>),
      }));
      setMyReviews(sortReviewsNewest(list));
    } catch {
      setMyReviews([]);
    }
  }, []);

  useEffect(() => {
    void testConnection();
    void loadSiteContent();
    void loadBatches();
    void loadApprovedReviews();

    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const adminOk = await checkAdminRole(currentUser);
        setIsAdmin(adminOk);
        if (!adminOk) {
          setAdminOpen(false);
        }
        void loadMyReviews(currentUser.uid);
      } else {
        setIsAdmin(false);
        setAdminOpen(false);
        setMyReviews([]);
      }
      setAuthReady(true);
    });

    return () => unsub();
  }, [checkAdminRole, loadApprovedReviews, loadBatches, loadMyReviews, loadSiteContent]);

  const { displayed: displayedBatches } = useMemo(() => partitionBatches(batches), [batches]);

  const activeDisplayedBatches =
    displayedBatches.length > 0 ? displayedBatches : DEFAULT_MANAGED_BATCHES;

  const selectedBatch = useMemo(() => {
    return (
      activeDisplayedBatches.find((b) => b.id === selectedBatchId) || activeDisplayedBatches[0]
    );
  }, [activeDisplayedBatches, selectedBatchId]);

  const handleSelectBatch = useCallback((batch: ManagedBatch) => {
    setSelectedBatchId(batch.id);
  }, []);

  const handleBatchesChanged = useCallback((next: ManagedBatch[]) => {
    setBatches(next);
    setUsingDefaultBatches(false);
  }, []);

  const handleContentSaved = useCallback(
    (nextTexts: Record<string, string>, nextImages: Record<string, string>) => {
      setTexts(nextTexts);
      setImages(nextImages);
    },
    []
  );

  const handleAdminSignIn = useCallback(async () => {
    setAdminAuthNotice('');
    try {
      const cred = await signInWithGoogle();
      const adminOk = await checkAdminRole(cred.user);
      setIsAdmin(adminOk);
      if (adminOk) {
        setAdminOpen(true);
      } else {
        setAdminAuthNotice('This Google account does not have admin access.');
        setTimeout(() => setAdminAuthNotice(''), 4500);
      }
    } catch {
      setAdminAuthNotice('Google sign-in was cancelled or blocked.');
      setTimeout(() => setAdminAuthNotice(''), 4000);
    }
  }, [checkAdminRole]);

  const handlePublicReviewsChanged = useCallback(() => {
    void loadApprovedReviews();
    if (user) {
      void loadMyReviews(user.uid);
    }
  }, [loadApprovedReviews, loadMyReviews, user]);

  const handleDownloadPdf = useCallback(async () => {
    if (pdfGenerating) return;
    setPdfGenerating(true);
    try {
      await generateBrochurePdf({
        batches: activeDisplayedBatches,
        texts,
        images,
      });
    } catch {
      setAdminAuthNotice('Could not generate PDF right now. Please try again.');
      setTimeout(() => setAdminAuthNotice(''), 4000);
    } finally {
      setPdfGenerating(false);
    }
  }, [activeDisplayedBatches, images, pdfGenerating, texts]);

  return (
    <div className="min-h-screen bg-[#100B0A] text-[#F5F1EA]">
      <Navbar
        isAdmin={authReady && isAdmin}
        onOpenAdmin={() => setAdminOpen(true)}
        brandName={texts.brandName || 'Soldier Unplugged'}
        logoSrc={images.logo || '/assets/brochure/logo.png'}
      />

      {adminAuthNotice && (
        <div
          role="status"
          className="fixed bottom-16 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-lg bg-[#2A1417] border border-[#F87171]/40 text-xs sm:text-sm text-[#FEE2E2] shadow-lg whitespace-nowrap"
        >
          {adminAuthNotice}
        </div>
      )}

      <main>
        <HeroAndVision
          batches={activeDisplayedBatches}
          selectedBatch={selectedBatch}
          onSelectBatch={handleSelectBatch}
          onOpenLightbox={setLightboxAsset}
          texts={texts}
          images={images}
          onDownloadPdf={() => void handleDownloadPdf()}
          pdfGenerating={pdfGenerating}
        />
        <SocialAndJoin onOpenLightbox={setLightboxAsset} texts={texts} images={images} />
        <TrainingSection onOpenLightbox={setLightboxAsset} images={images} />
        <RulesAndMonkFamily onOpenLightbox={setLightboxAsset} texts={texts} images={images} />
        <ReviewsSection
          approvedReviews={approvedReviews}
          myReviews={myReviews}
          user={user}
          loading={reviewsLoading}
          onReviewSubmitted={() => {
            if (user) {
              void loadMyReviews(user.uid);
            }
          }}
          onReviewDeleted={(id) => {
            setMyReviews((prev) => prev.filter((r) => r.id !== id));
            setApprovedReviews((prev) => prev.filter((r) => r.id !== id));
          }}
        />
        <PackingChecklist />
        <EnrollmentAndRefund
          batches={activeDisplayedBatches}
          selectedBatch={selectedBatch}
          onSelectBatch={handleSelectBatch}
          onOpenLightbox={setLightboxAsset}
          texts={texts}
          images={images}
        />
        <TravelAndFooter
          selectedBatch={selectedBatch}
          onOpenLightbox={setLightboxAsset}
          texts={texts}
          images={images}
          isAdmin={authReady && isAdmin}
          user={user}
          onAdminSignIn={() => void handleAdminSignIn()}
          onOpenAdmin={() => setAdminOpen(true)}
          onDownloadPdf={() => void handleDownloadPdf()}
          pdfGenerating={pdfGenerating}
        />
      </main>

      <LightboxModal asset={lightboxAsset} onClose={() => setLightboxAsset(null)} />

      {adminOpen && isAdmin && user && (
        <AdminPanel
          open={adminOpen}
          onClose={() => setAdminOpen(false)}
          user={user}
          batches={batches}
          usingDefaultBatches={usingDefaultBatches}
          contentTexts={texts}
          contentImages={images}
          onBatchesChanged={handleBatchesChanged}
          onContentSaved={handleContentSaved}
          onPublicReviewsChanged={handlePublicReviewsChanged}
          onDownloadPdf={() => void handleDownloadPdf()}
          pdfGenerating={pdfGenerating}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LandingApp />
    </ErrorBoundary>
  );
}
