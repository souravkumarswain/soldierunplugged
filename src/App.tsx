import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import {
  DEFAULT_IMAGES,
  DEFAULT_MANAGED_BATCHES,
  DEFAULT_TEXTS,
  mergeImages,
  mergeTexts,
  partitionBatches,
  sortNotices,
  type GalleryPhoto,
  type ManagedBatch,
  type NoticeItem,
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
import { NoticeBoardSection } from './components/NoticeBoardSection';
import { SocialAndJoin } from './components/SocialAndJoin';
import { TrainingSection } from './components/TrainingSection';
import { RulesAndMonkFamily } from './components/RulesAndMonkFamily';
import { GallerySection } from './components/GallerySection';
import { GalleryPage } from './components/GalleryPage';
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

  const [galleryPhotos, setGalleryPhotos] = useState<GalleryPhoto[]>([]);
  const [galleryLoading, setGalleryLoading] = useState(true);
  const [galleryLoadingMore, setGalleryLoadingMore] = useState(false);
  const [hasMoreGallery, setHasMoreGallery] = useState(false);
  const lastGalleryDocRef = useRef<QueryDocumentSnapshot<DocumentData> | null>(null);
  const loadingMoreRef = useRef(false);

  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [noticesLoading, setNoticesLoading] = useState(true);

  const [pageView, setPageView] = useState<'home' | 'gallery'>(() =>
    typeof window !== 'undefined' && window.location.hash === '#/all-gallery' ? 'gallery' : 'home'
  );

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

  const mapGalleryDocs = (docs: QueryDocumentSnapshot<DocumentData>[]): GalleryPhoto[] =>
    docs.map((d) => {
      const data = d.data() as Omit<GalleryPhoto, 'id'>;
      return {
        id: d.id,
        imageUrl: data.imageUrl || '',
        caption: data.caption || '',
        message: data.message || '',
        batchLabel: data.batchLabel || '',
        createdBy: data.createdBy,
        createdAt: data.createdAt,
      };
    });

  // Main page only fetches the newest 6 photos (+1 sentinel doc to know if Show More is needed)
  const loadGallery = useCallback(async () => {
    setGalleryLoading(true);
    try {
      const snap = await getDocs(
        query(collection(db, 'gallery'), orderBy('createdAt', 'desc'), limit(7))
      );
      const hasMore = snap.docs.length > 6;
      const visibleDocs = hasMore ? snap.docs.slice(0, 6) : snap.docs;
      lastGalleryDocRef.current =
        visibleDocs.length > 0 ? visibleDocs[visibleDocs.length - 1] : null;
      setHasMoreGallery(hasMore);
      setGalleryPhotos(mapGalleryDocs(visibleDocs));
    } catch {
      setGalleryPhotos([]);
      setHasMoreGallery(false);
      lastGalleryDocRef.current = null;
    } finally {
      setGalleryLoading(false);
    }
  }, []);

  // Lazy-loads the next batch of 12 photos via Firestore cursor
  const loadMoreGallery = useCallback(async () => {
    if (loadingMoreRef.current || !lastGalleryDocRef.current || !hasMoreGallery) return;
    loadingMoreRef.current = true;
    setGalleryLoadingMore(true);
    try {
      const snap = await getDocs(
        query(
          collection(db, 'gallery'),
          orderBy('createdAt', 'desc'),
          startAfter(lastGalleryDocRef.current),
          limit(12)
        )
      );
      if (snap.empty) {
        setHasMoreGallery(false);
        return;
      }
      const nextItems = mapGalleryDocs(snap.docs);
      lastGalleryDocRef.current = snap.docs[snap.docs.length - 1];
      setHasMoreGallery(snap.docs.length === 12);
      setGalleryPhotos((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        const unique = nextItems.filter((p) => !seen.has(p.id));
        return [...prev, ...unique];
      });
    } catch {
      setHasMoreGallery(false);
    } finally {
      loadingMoreRef.current = false;
      setGalleryLoadingMore(false);
    }
  }, [hasMoreGallery]);

  useEffect(() => {
    const onPopState = () => {
      setPageView(window.location.hash === '#/all-gallery' ? 'gallery' : 'home');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (pageView === 'gallery' && !galleryLoading && hasMoreGallery && galleryPhotos.length <= 6) {
      void loadMoreGallery();
    }
  }, [galleryLoading, galleryPhotos.length, hasMoreGallery, loadMoreGallery, pageView]);

  const openAllGallery = useCallback(() => {
    setPageView('gallery');
    window.history.pushState({ view: 'gallery' }, '', '#/all-gallery');
  }, []);

  const backToHome = useCallback(() => {
    setPageView('home');
    window.history.pushState({ view: 'home' }, '', window.location.pathname + window.location.search);
    window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }, 10);
  }, []);

  const loadNotices = useCallback(async () => {
    setNoticesLoading(true);
    try {
      const snap = await getDocs(query(collection(db, 'notices'), limit(30)));
      const list: NoticeItem[] = snap.docs.map((d) => {
        const data = d.data() as Omit<NoticeItem, 'id'>;
        return {
          id: d.id,
          title: data.title || '',
          message: data.message || '',
          tag: data.tag || 'info',
          pinned: Boolean(data.pinned),
          createdBy: data.createdBy,
          createdAt: data.createdAt,
        };
      });
      setNotices(sortNotices(list));
    } catch {
      setNotices([]);
    } finally {
      setNoticesLoading(false);
    }
  }, []);

  useEffect(() => {
    void testConnection();
    void loadSiteContent();
    void loadBatches();
    void loadApprovedReviews();
    void loadGallery();
    void loadNotices();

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
  }, [checkAdminRole, loadApprovedReviews, loadBatches, loadGallery, loadMyReviews, loadNotices, loadSiteContent]);

  const { displayed: displayedBatches } = useMemo(() => partitionBatches(batches), [batches]);

  const activeDisplayedBatches = usingDefaultBatches
    ? DEFAULT_MANAGED_BATCHES
    : displayedBatches;

  const selectedBatch: ManagedBatch | null = useMemo(() => {
    if (activeDisplayedBatches.length === 0) return null;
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

  if (pageView === 'gallery') {
    return (
      <>
        <GalleryPage
          brandName={texts.brandName || 'Soldier Unplugged'}
          logoSrc={images.logo || '/assets/brochure/logo.png'}
          photos={galleryPhotos}
          loading={galleryLoading}
          loadingMore={galleryLoadingMore}
          hasMore={hasMoreGallery}
          isAdmin={authReady && isAdmin}
          onBack={backToHome}
          onOpenAdmin={() => setAdminOpen(true)}
          onLoadMore={() => void loadMoreGallery()}
          onOpenLightbox={setLightboxAsset}
        />
        <LightboxModal asset={lightboxAsset} onClose={() => setLightboxAsset(null)} />
        {adminOpen && isAdmin && user && (
          <AdminPanel
            open={adminOpen}
            onClose={() => setAdminOpen(false)}
            user={user}
            batches={batches}
            usingDefaultBatches={usingDefaultBatches}
            notices={notices}
            galleryPhotos={galleryPhotos}
            contentTexts={texts}
            contentImages={images}
            onBatchesChanged={handleBatchesChanged}
            onNoticesChanged={setNotices}
            onGalleryChanged={setGalleryPhotos}
            onContentSaved={handleContentSaved}
            onPublicReviewsChanged={handlePublicReviewsChanged}
            onDownloadPdf={() => void handleDownloadPdf()}
            pdfGenerating={pdfGenerating}
          />
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#100B0A] text-[#F5F1EA]">
      <Navbar
        isAdmin={authReady && isAdmin}
        onOpenAdmin={() => setAdminOpen(true)}
        brandName={texts.brandName || 'Soldier Unplugged'}
        logoSrc={images.logo || '/assets/brochure/logo.png'}
        noticeCount={notices.length}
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
        <NoticeBoardSection notices={notices} loading={noticesLoading} />
        <SocialAndJoin onOpenLightbox={setLightboxAsset} texts={texts} images={images} />
        <TrainingSection onOpenLightbox={setLightboxAsset} images={images} />
        <RulesAndMonkFamily onOpenLightbox={setLightboxAsset} texts={texts} images={images} />
        <GallerySection
          photos={galleryPhotos}
          loading={galleryLoading}
          hasMore={hasMoreGallery}
          onOpenAllGallery={openAllGallery}
          onOpenLightbox={setLightboxAsset}
        />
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
          notices={notices}
          galleryPhotos={galleryPhotos}
          contentTexts={texts}
          contentImages={images}
          onBatchesChanged={handleBatchesChanged}
          onNoticesChanged={setNotices}
          onGalleryChanged={setGalleryPhotos}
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
