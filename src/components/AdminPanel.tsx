import { useEffect, useState, type FormEvent } from 'react';
import { type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  Ban,
  Bell,
  CalendarPlus,
  Check,
  FileDown,
  Image as ImageIcon,
  Loader2,
  LogOut,
  Pin,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Star,
  Trash2,
  Type,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import {
  compressImageToDataUrl,
  DEFAULT_IMAGES,
  DEFAULT_MANAGED_BATCHES,
  DEFAULT_TEXTS,
  EDITABLE_IMAGE_FIELDS,
  EDITABLE_TEXT_FIELDS,
  formatIsoDateRange,
  isSafeExternalUrl,
  isSafeGalleryImageUrl,
  isSafeImageUrl,
  partitionBatches,
  sortNotices,
  URL_TEXT_KEYS,
  type AdminRecord,
  type GalleryPhoto,
  type ManagedBatch,
  type NoticeItem,
  type NoticeTag,
  type UserReview,
} from '../lib/cms';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  makeSafeId,
  OperationType,
  signOutUser,
} from '../lib/firebase';

type AdminTab = 'batches' | 'notices' | 'gallery' | 'reviews' | 'content' | 'admins';

interface AdminPanelProps {
  open: boolean;
  onClose: () => void;
  user: User;
  batches: ManagedBatch[];
  usingDefaultBatches: boolean;
  notices: NoticeItem[];
  galleryPhotos: GalleryPhoto[];
  contentTexts: Record<string, string>;
  contentImages: Record<string, string>;
  onBatchesChanged: (next: ManagedBatch[]) => void;
  onNoticesChanged: (next: NoticeItem[]) => void;
  onGalleryChanged: (next: GalleryPhoto[]) => void;
  onContentSaved: (texts: Record<string, string>, images: Record<string, string>) => void;
  onPublicReviewsChanged: () => void;
  onDownloadPdf: () => void;
  pdfGenerating: boolean;
}

export function AdminPanel({
  open,
  onClose,
  user,
  batches,
  usingDefaultBatches,
  notices,
  galleryPhotos,
  contentTexts,
  contentImages,
  onBatchesChanged,
  onNoticesChanged,
  onGalleryChanged,
  onContentSaved,
  onPublicReviewsChanged,
  onDownloadPdf,
  pdfGenerating,
}: AdminPanelProps) {
  const [tab, setTab] = useState<AdminTab>('batches');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Batch form state
  const [batchNumber, setBatchNumber] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [datesDisplay, setDatesDisplay] = useState('');
  const [duration, setDuration] = useState('21 Days Residential');
  const [editingBatchId, setEditingBatchId] = useState<string | null>(null);
  const [confirmDeleteBatchId, setConfirmDeleteBatchId] = useState<string | null>(null);

  // Notice Board form state
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeMessage, setNoticeMessage] = useState('');
  const [noticeTag, setNoticeTag] = useState<NoticeTag>('info');
  const [noticePinned, setNoticePinned] = useState(false);
  const [editingNoticeId, setEditingNoticeId] = useState<string | null>(null);

  // Gallery form state
  const [galleryImageUrl, setGalleryImageUrl] = useState('');
  const [galleryCaption, setGalleryCaption] = useState('');
  const [galleryBatchLabel, setGalleryBatchLabel] = useState('');
  const [galleryMessage, setGalleryMessage] = useState('');
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);
  const [compressingPhoto, setCompressingPhoto] = useState(false);

  // Reviews moderation state
  const [allReviews, setAllReviews] = useState<UserReview[]>([]);
  const [reviewFilter, setReviewFilter] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [reviewsLoaded, setReviewsLoaded] = useState(false);

  // Content & Images draft state
  const [contentMode, setContentMode] = useState<'texts' | 'images'>('texts');
  const [draftTexts, setDraftTexts] = useState<Record<string, string>>(contentTexts);
  const [draftImages, setDraftImages] = useState<Record<string, string>>(contentImages);

  // Admins state
  const [adminsList, setAdminsList] = useState<AdminRecord[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [adminsLoaded, setAdminsLoaded] = useState(false);

  const callerEmail = (user.email || '').toLowerCase();

  useEffect(() => {
    if (!open) return;
    setDraftTexts(contentTexts);
    setDraftImages(contentImages);
    setError('');
    setNotice('');
    setConfirmDeleteBatchId(null);
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, contentTexts, contentImages, onClose]);

  useEffect(() => {
    if (!open) return;
    if (tab === 'reviews' && !reviewsLoaded) {
      void loadAllReviews();
    }
    if (tab === 'admins' && !adminsLoaded) {
      void loadAdmins();
    }
  }, [open, tab, reviewsLoaded, adminsLoaded]);

  const showSuccess = (msg: string) => {
    setError('');
    setNotice(msg);
    setTimeout(() => setNotice((curr) => (curr === msg ? '' : curr)), 3500);
  };

  const loadAllReviews = async () => {
    try {
      const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'), limit(60));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<UserReview, 'id'>),
      }));
      setAllReviews(list);
      setReviewsLoaded(true);
    } catch (err) {
      setError('Unable to load reviews.');
      handleFirestoreError(err, OperationType.LIST, 'reviews');
    }
  };

  const loadAdmins = async () => {
    try {
      const q = query(collection(db, 'admins'), limit(50));
      const snap = await getDocs(q);
      const fetched: AdminRecord[] = snap.docs.map((d) => ({
        email: d.id,
        displayName: (d.data().displayName as string) || '',
        addedBy: (d.data().addedBy as string) || '',
        isPrimary: d.id === BOOTSTRAPPED_ADMIN_EMAIL,
      }));
      const hasPrimary = fetched.some((a) => a.email === BOOTSTRAPPED_ADMIN_EMAIL);
      if (!hasPrimary) {
        fetched.unshift({
          email: BOOTSTRAPPED_ADMIN_EMAIL,
          displayName: 'Primary Admin',
          addedBy: BOOTSTRAPPED_ADMIN_EMAIL,
          isPrimary: true,
        });
      }
      setAdminsList(fetched);
      setAdminsLoaded(true);
    } catch (err) {
      setError('Unable to load admins list.');
      handleFirestoreError(err, OperationType.LIST, 'admins');
    }
  };

  if (!open) return null;

  const { displayed, queued, pastOrArchived } = partitionBatches(batches);

  // Batch handlers
  const resetBatchForm = () => {
    setBatchNumber('');
    setStartDate('');
    setEndDate('');
    setDatesDisplay('');
    setDuration('21 Days Residential');
    setEditingBatchId(null);
    setConfirmDeleteBatchId(null);
  };

  const persistBatchSet = async (nextList: ManagedBatch[]) => {
    const persisted: ManagedBatch[] = [];
    for (const b of nextList) {
      await setDoc(doc(db, 'batches', b.id), {
        batchNumber: b.batchNumber,
        label: b.label,
        dates: b.dates,
        startDate: b.startDate,
        endDate: b.endDate,
        duration: b.duration,
        archived: b.archived,
        createdBy: callerEmail,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      persisted.push({ ...b, isDefaultFallback: false });
    }
    return persisted;
  };

  const handleImportDefaults = async () => {
    setBusy(true);
    setError('');
    try {
      const created = await persistBatchSet(DEFAULT_MANAGED_BATCHES);
      onBatchesChanged(created);
      showSuccess('Imported brochure Batches 45, 46, and 47 into database.');
    } catch (err) {
      setError('Failed to import default batches.');
      handleFirestoreError(err, OperationType.WRITE, 'batches');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveBatch = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const num = batchNumber.trim();
    if (!num || !startDate || !endDate) {
      setError('Please enter batch number, start date, and end date.');
      return;
    }
    if (endDate < startDate) {
      setError('End date must be on or after the start date.');
      return;
    }
    const label = `BATCH ${num.toUpperCase()}`;
    const formattedDates = (datesDisplay.trim() || formatIsoDateRange(startDate, endDate)).slice(0, 60);
    const dur = (duration.trim() || '21 Days Residential').slice(0, 60);

    setBusy(true);
    try {
      if (editingBatchId && usingDefaultBatches) {
        const updatedDefaults = DEFAULT_MANAGED_BATCHES.map((b) =>
          b.id === editingBatchId
            ? { ...b, batchNumber: num, label, dates: formattedDates, startDate, endDate, duration: dur }
            : b
        );
        const persisted = await persistBatchSet(updatedDefaults);
        onBatchesChanged(persisted);
        showSuccess(`${label} updated.`);
      } else if (editingBatchId) {
        await updateDoc(doc(db, 'batches', editingBatchId), {
          batchNumber: num,
          label,
          dates: formattedDates,
          startDate,
          endDate,
          duration: dur,
          updatedAt: serverTimestamp(),
        });
        onBatchesChanged(
          batches.map((b) =>
            b.id === editingBatchId
              ? { ...b, batchNumber: num, label, dates: formattedDates, startDate, endDate, duration: dur }
              : b
          )
        );
        showSuccess(`${label} updated.`);
      } else {
        const id = makeSafeId('batch');
        await setDoc(doc(db, 'batches', id), {
          batchNumber: num,
          label,
          dates: formattedDates,
          startDate,
          endDate,
          duration: dur,
          archived: false,
          createdBy: callerEmail,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        const newBatch: ManagedBatch = {
          id,
          batchNumber: num,
          label,
          dates: formattedDates,
          startDate,
          endDate,
          duration: dur,
          archived: false,
        };
        const base = usingDefaultBatches ? [] : batches;
        onBatchesChanged([...base, newBatch]);
        showSuccess(`${label} added. Top 3 upcoming batches display automatically on the site.`);
      }
      resetBatchForm();
    } catch (err) {
      setError('Could not save batch. Please try again.');
      handleFirestoreError(err, OperationType.WRITE, 'batches');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleCancelBatch = async (batch: ManagedBatch) => {
    setBusy(true);
    setError('');
    const nextArchived = !batch.archived;
    try {
      if (batch.isDefaultFallback || usingDefaultBatches) {
        const updatedDefaults = DEFAULT_MANAGED_BATCHES.map((b) =>
          b.id === batch.id ? { ...b, archived: nextArchived } : b
        );
        const persisted = await persistBatchSet(updatedDefaults);
        onBatchesChanged(persisted);
      } else {
        await updateDoc(doc(db, 'batches', batch.id), {
          archived: nextArchived,
          updatedAt: serverTimestamp(),
        });
        onBatchesChanged(
          batches.map((b) => (b.id === batch.id ? { ...b, archived: nextArchived } : b))
        );
      }
      setConfirmDeleteBatchId(null);
      showSuccess(
        nextArchived
          ? `${batch.label} cancelled and removed from the live website.`
          : `${batch.label} restored to the schedule.`
      );
    } catch (err) {
      setError('Could not update batch status.');
      handleFirestoreError(err, OperationType.UPDATE, `batches/${batch.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteBatch = async (batch: ManagedBatch) => {
    setBusy(true);
    setError('');
    try {
      if (batch.isDefaultFallback || usingDefaultBatches) {
        const remainingDefaults = DEFAULT_MANAGED_BATCHES.filter((b) => b.id !== batch.id);
        const persisted = await persistBatchSet(remainingDefaults);
        onBatchesChanged(persisted);
      } else {
        await deleteDoc(doc(db, 'batches', batch.id));
        onBatchesChanged(batches.filter((b) => b.id !== batch.id));
      }
      if (editingBatchId === batch.id) resetBatchForm();
      setConfirmDeleteBatchId(null);
      showSuccess(`${batch.label} permanently removed.`);
    } catch (err) {
      setError('Could not remove batch.');
      handleFirestoreError(err, OperationType.DELETE, `batches/${batch.id}`);
    } finally {
      setBusy(false);
    }
  };

  // Review handlers
  const handleModerateReview = async (rev: UserReview, nextStatus: 'approved' | 'rejected') => {
    setBusy(true);
    try {
      await updateDoc(doc(db, 'reviews', rev.id), {
        status: nextStatus,
        reviewedBy: callerEmail,
        updatedAt: serverTimestamp(),
      });
      setAllReviews((prev) =>
        prev.map((r) => (r.id === rev.id ? { ...r, status: nextStatus, reviewedBy: callerEmail } : r))
      );
      onPublicReviewsChanged();
      showSuccess(`Review ${nextStatus}.`);
    } catch (err) {
      setError('Could not update review status.');
      handleFirestoreError(err, OperationType.UPDATE, `reviews/${rev.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteReview = async (rev: UserReview) => {
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'reviews', rev.id));
      setAllReviews((prev) => prev.filter((r) => r.id !== rev.id));
      onPublicReviewsChanged();
      showSuccess('Review deleted.');
    } catch (err) {
      setError('Could not delete review.');
      handleFirestoreError(err, OperationType.DELETE, `reviews/${rev.id}`);
    } finally {
      setBusy(false);
    }
  };

  // Content & Images save
  const handleSaveContent = async () => {
    setError('');
    for (const key of URL_TEXT_KEYS) {
      const val = (draftTexts[key] || '').trim();
      if (val && !isSafeExternalUrl(val)) {
        const meta = EDITABLE_TEXT_FIELDS.find((f) => f.key === key);
        setError(`Invalid link for "${meta?.label || key}". Please use a valid https:// URL.`);
        return;
      }
    }
    for (const field of EDITABLE_IMAGE_FIELDS) {
      const val = (draftImages[field.key] || '').trim();
      if (val && !isSafeImageUrl(val)) {
        setError(`Invalid URL for "${field.label}". Use https:// or /assets/brochure/...`);
        return;
      }
    }
    setBusy(true);
    try {
      // Save only changed keys so doc stays ultra-compact
      const textOverrides: Record<string, string> = {};
      Object.entries(draftTexts).forEach(([k, v]) => {
        const trimmed = v.trim();
        if (trimmed && trimmed !== DEFAULT_TEXTS[k]) {
          textOverrides[k] = trimmed;
        }
      });
      const imageOverrides: Record<string, string> = {};
      Object.entries(draftImages).forEach(([k, v]) => {
        const trimmed = v.trim();
        if (trimmed && trimmed !== DEFAULT_IMAGES[k]) {
          imageOverrides[k] = trimmed;
        }
      });

      await setDoc(doc(db, 'site_content', 'main'), {
        texts: textOverrides,
        images: imageOverrides,
        updatedBy: callerEmail,
        updatedAt: serverTimestamp(),
      });
      onContentSaved(
        { ...DEFAULT_TEXTS, ...textOverrides },
        { ...DEFAULT_IMAGES, ...imageOverrides }
      );
      showSuccess('All main page text & image changes are now live!');
    } catch (err) {
      setError('Failed to save site content.');
      handleFirestoreError(err, OperationType.WRITE, 'site_content/main');
    } finally {
      setBusy(false);
    }
  };

  // Admin handlers
  const handleAddAdmin = async (e: FormEvent) => {
    e.preventDefault();
    const email = newAdminEmail.trim().toLowerCase();
    const emailOk = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
    if (!emailOk) {
      setError('Please enter a valid Google email address.');
      return;
    }
    setBusy(true);
    try {
      await setDoc(doc(db, 'admins', email), {
        email,
        displayName: newAdminName.trim().slice(0, 100),
        addedBy: callerEmail,
        createdAt: serverTimestamp(),
      });
      setAdminsList((prev) => [
        ...prev.filter((a) => a.email !== email),
        { email, displayName: newAdminName.trim(), addedBy: callerEmail, isPrimary: false },
      ]);
      setNewAdminEmail('');
      setNewAdminName('');
      showSuccess(`${email} added as an admin.`);
    } catch (err) {
      setError('Could not add admin.');
      handleFirestoreError(err, OperationType.CREATE, `admins/${email}`);
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveAdmin = async (email: string) => {
    if (email === BOOTSTRAPPED_ADMIN_EMAIL) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'admins', email));
      setAdminsList((prev) => prev.filter((a) => a.email !== email));
      showSuccess(`${email} removed from admins.`);
    } catch (err) {
      setError('Could not remove admin.');
      handleFirestoreError(err, OperationType.DELETE, `admins/${email}`);
    } finally {
      setBusy(false);
    }
  };

  // Gallery handlers
  const resetGalleryForm = () => {
    setGalleryImageUrl('');
    setGalleryCaption('');
    setGalleryBatchLabel('');
    setGalleryMessage('');
    setEditingPhotoId(null);
  };

  const handleGalleryFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setCompressingPhoto(true);
    try {
      const compressed = await compressImageToDataUrl(file);
      setGalleryImageUrl(compressed);
      showSuccess('Photo ready! Add a caption and click Publish Photo.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not process image file.');
    } finally {
      setCompressingPhoto(false);
    }
  };

  const handleSaveGalleryPhoto = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const imgVal = galleryImageUrl.trim();
    const capVal = galleryCaption.trim().slice(0, 120);
    const batchVal = galleryBatchLabel.trim().slice(0, 40);
    const msgVal = galleryMessage.trim().slice(0, 600);

    if (!isSafeGalleryImageUrl(imgVal)) {
      setError('Please upload a photo from your device or paste a valid HTTPS image URL.');
      return;
    }
    if (capVal.length < 2) {
      setError('Please enter a caption (at least 2 characters).');
      return;
    }

    setBusy(true);
    try {
      if (editingPhotoId) {
        await updateDoc(doc(db, 'gallery', editingPhotoId), {
          imageUrl: imgVal,
          caption: capVal,
          batchLabel: batchVal,
          message: msgVal,
          updatedAt: serverTimestamp(),
        });
        onGalleryChanged(
          galleryPhotos.map((p) =>
            p.id === editingPhotoId
              ? { ...p, imageUrl: imgVal, caption: capVal, batchLabel: batchVal, message: msgVal }
              : p
          )
        );
        showSuccess('Gallery photo updated.');
      } else {
        const id = makeSafeId('gal');
        await setDoc(doc(db, 'gallery', id), {
          imageUrl: imgVal,
          caption: capVal,
          batchLabel: batchVal,
          message: msgVal,
          createdBy: callerEmail,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        const newPhoto: GalleryPhoto = {
          id,
          imageUrl: imgVal,
          caption: capVal,
          batchLabel: batchVal,
          message: msgVal,
          createdBy: callerEmail,
          createdAt: { seconds: Math.floor(Date.now() / 1000), nanoseconds: 0 },
        };
        onGalleryChanged([newPhoto, ...galleryPhotos]);
        showSuccess('Photo published to Batch Gallery!');
      }
      resetGalleryForm();
    } catch (err) {
      setError('Could not save gallery photo. Please try a smaller image.');
      handleFirestoreError(err, OperationType.WRITE, 'gallery');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteGalleryPhoto = async (photo: GalleryPhoto) => {
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'gallery', photo.id));
      onGalleryChanged(galleryPhotos.filter((p) => p.id !== photo.id));
      if (editingPhotoId === photo.id) resetGalleryForm();
      showSuccess('Photo removed from gallery.');
    } catch (err) {
      setError('Could not delete gallery photo.');
      handleFirestoreError(err, OperationType.DELETE, `gallery/${photo.id}`);
    } finally {
      setBusy(false);
    }
  };

  // Notice Board handlers
  const resetNoticeForm = () => {
    setNoticeTitle('');
    setNoticeMessage('');
    setNoticeTag('info');
    setNoticePinned(false);
    setEditingNoticeId(null);
  };

  const handleSaveNotice = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const titleVal = noticeTitle.trim().slice(0, 120);
    const msgVal = noticeMessage.trim().slice(0, 600);
    if (titleVal.length < 2) {
      setError('Please enter a notice title (at least 2 characters).');
      return;
    }
    if (msgVal.length < 2) {
      setError('Please enter a notice message (at least 2 characters).');
      return;
    }

    setBusy(true);
    try {
      if (editingNoticeId) {
        await updateDoc(doc(db, 'notices', editingNoticeId), {
          title: titleVal,
          message: msgVal,
          tag: noticeTag,
          pinned: noticePinned,
          updatedAt: serverTimestamp(),
        });
        onNoticesChanged(
          sortNotices(
            notices.map((n) =>
              n.id === editingNoticeId
                ? { ...n, title: titleVal, message: msgVal, tag: noticeTag, pinned: noticePinned }
                : n
            )
          )
        );
        showSuccess('Notice updated.');
      } else {
        const id = makeSafeId('ntc');
        await setDoc(doc(db, 'notices', id), {
          title: titleVal,
          message: msgVal,
          tag: noticeTag,
          pinned: noticePinned,
          createdBy: callerEmail,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        const created: NoticeItem = {
          id,
          title: titleVal,
          message: msgVal,
          tag: noticeTag,
          pinned: noticePinned,
          createdBy: callerEmail,
          createdAt: { seconds: Math.floor(Date.now() / 1000), nanoseconds: 0 },
        };
        onNoticesChanged(sortNotices([created, ...notices]));
        showSuccess('Notice published to the Notice Board!');
      }
      resetNoticeForm();
    } catch (err) {
      setError('Could not save notice. Please try again.');
      handleFirestoreError(err, OperationType.WRITE, 'notices');
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePinNotice = async (item: NoticeItem) => {
    setBusy(true);
    try {
      await updateDoc(doc(db, 'notices', item.id), {
        pinned: !item.pinned,
        updatedAt: serverTimestamp(),
      });
      onNoticesChanged(
        sortNotices(notices.map((n) => (n.id === item.id ? { ...n, pinned: !n.pinned } : n)))
      );
      showSuccess(item.pinned ? 'Notice unpinned.' : 'Notice pinned to top.');
    } catch (err) {
      setError('Could not update pin state.');
      handleFirestoreError(err, OperationType.UPDATE, `notices/${item.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteNotice = async (item: NoticeItem) => {
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'notices', item.id));
      onNoticesChanged(notices.filter((n) => n.id !== item.id));
      if (editingNoticeId === item.id) resetNoticeForm();
      showSuccess('Notice deleted.');
    } catch (err) {
      setError('Could not delete notice.');
      handleFirestoreError(err, OperationType.DELETE, `notices/${item.id}`);
    } finally {
      setBusy(false);
    }
  };

  const pendingReviewsCount = allReviews.filter((r) => r.status === 'pending').length;
  const filteredReviews = allReviews.filter((r) => r.status === reviewFilter);

  const renderBatchRow = (b: ManagedBatch, badge: string, accent: string) => {
    const confirmingDelete = confirmDeleteBatchId === b.id;
    return (
      <div
        key={b.id}
        className={`hairline-card rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          b.archived ? 'opacity-80 border-[#821D2A]/40' : ''
        }`}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className={`font-mono-num font-bold ${b.archived ? 'text-[#C9BFB4] line-through' : 'text-[#F5F1EA]'}`}>
              {b.label}
            </span>
            <span className="text-[#9A8D81]">·</span>
            <span className={`font-semibold uppercase tracking-wide ${accent}`}>{badge}</span>
            <span className="text-[#9A8D81]">·</span>
            <span className="font-mono-num text-[#C9BFB4]">
              {b.startDate} → {b.endDate}
            </span>
          </div>
          <div className={`text-sm font-medium mt-1 ${b.archived ? 'text-[#9A8D81]' : 'text-[#E5B352]'}`}>
            {b.dates} <span className="text-[#9A8D81] font-normal">({b.duration})</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {confirmingDelete ? (
            <>
              <span className="text-xs text-[#FCA5A5] font-medium">Remove permanently?</span>
              <button
                type="button"
                onClick={() => void handleDeleteBatch(b)}
                disabled={busy}
                className="px-2.5 py-1.5 text-xs font-bold rounded bg-[#821D2A] text-[#F5F1EA] hover:bg-[#A12435] disabled:opacity-50 cursor-pointer"
              >
                Yes, Remove
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteBatchId(null)}
                disabled={busy}
                className="px-2.5 py-1.5 text-xs font-semibold rounded bg-[#211916] border border-white/15 text-[#C9BFB4] hover:text-[#F5F1EA] cursor-pointer"
              >
                Keep
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditingBatchId(b.id);
                  setBatchNumber(b.batchNumber);
                  setStartDate(b.startDate);
                  setEndDate(b.endDate);
                  setDatesDisplay(b.dates);
                  setDuration(b.duration);
                  setConfirmDeleteBatchId(null);
                }}
                disabled={busy}
                className="px-2.5 py-1.5 text-xs font-semibold rounded bg-[#211916] border border-white/15 text-[#F5F1EA] hover:border-[#E5B352] disabled:opacity-50 cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => void handleToggleCancelBatch(b)}
                disabled={busy}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded border disabled:opacity-50 cursor-pointer transition-colors ${
                  b.archived
                    ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/50'
                    : 'bg-[#251517] border-[#821D2A]/70 text-[#FCA5A5] hover:bg-[#821D2A]/40'
                }`}
                title={b.archived ? 'Restore batch to schedule' : 'Cancel this batch'}
                aria-label={b.archived ? `Restore ${b.label}` : `Cancel ${b.label}`}
              >
                {b.archived ? (
                  <>
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restore
                  </>
                ) : (
                  <>
                    <Ban className="w-3.5 h-3.5" />
                    Cancel
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteBatchId(b.id)}
                disabled={busy}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded bg-[#211916] border border-white/15 text-[#C9BFB4] hover:text-[#F87171] hover:border-[#F87171]/50 disabled:opacity-50 cursor-pointer"
                title="Remove batch permanently"
                aria-label={`Remove ${b.label}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-start sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Admin Control Panel"
    >
      <div className="bg-[#120D0B] border border-[#E5B352]/30 w-full max-w-5xl h-full sm:h-[90vh] sm:rounded-xl flex flex-col overflow-hidden">
        {/* Panel Header */}
        <div className="px-4 sm:px-6 py-4 bg-[#181210] border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <ShieldCheck className="w-6 h-6 text-[#E5B352] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-xl sm:text-2xl uppercase tracking-wide text-[#F5F1EA] leading-none">
                Admin Dashboard
              </h2>
              <p className="text-xs text-[#9A8D81] truncate mt-1">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onDownloadPdf}
              disabled={pdfGenerating}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#E5B352] bg-[#211916] border border-[#E5B352]/40 rounded hover:bg-[#E5B352] hover:text-[#100B0A] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              title="Download brochure PDF with latest batches, text & photos"
            >
              {pdfGenerating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FileDown className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {pdfGenerating ? 'Generating...' : 'Download PDF'}
              </span>
            </button>
            <button
              type="button"
              onClick={async () => {
                await signOutUser();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#C9BFB4] bg-[#100B0A] border border-white/15 rounded hover:text-[#F5F1EA] cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center w-9 h-9 rounded bg-[#211916] border border-white/15 text-[#F5F1EA] hover:border-[#E5B352] cursor-pointer"
              aria-label="Close admin dashboard"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="theme-scroll px-4 sm:px-6 py-2.5 bg-[#140F0D] border-b border-white/10 flex items-center gap-2 overflow-x-auto shrink-0">
          {(
            [
              { id: 'batches', label: 'Batches & Queue' },
              {
                id: 'notices',
                label: notices.length > 0 ? `Notices (${notices.length})` : 'Notices',
              },
              {
                id: 'gallery',
                label: galleryPhotos.length > 0 ? `Gallery (${galleryPhotos.length})` : 'Gallery',
              },
              {
                id: 'reviews',
                label: reviewsLoaded && pendingReviewsCount > 0 ? `Reviews (${pendingReviewsCount})` : 'Reviews',
              },
              { id: 'content', label: 'Content & Images' },
              { id: 'admins', label: 'Admins' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                tab === item.id
                  ? 'bg-[#E5B352] text-[#100B0A]'
                  : 'bg-[#1D1513] text-[#C9BFB4] hover:text-[#F5F1EA]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Status feedback banner */}
        {(error || notice) && (
          <div
            className={`px-4 sm:px-6 py-2.5 text-xs sm:text-sm font-medium shrink-0 ${
              error
                ? 'bg-[#5A1820] text-[#FEE2E2] border-b border-[#F87171]/30'
                : 'bg-[#143022] text-emerald-200 border-b border-emerald-400/30'
            }`}
          >
            {error || notice}
          </div>
        )}

        {/* Scrollable Content Body */}
        <div className="theme-scroll flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* TAB 1: BATCHES & QUEUE */}
          {tab === 'batches' && (
            <div className="space-y-6">
              {usingDefaultBatches && (
                <div className="hairline-brass rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-sm text-[#F5F1EA]">
                    Currently showing brochure default batches. Load them into Firestore to edit,
                    archive, or queue future batches seamlessly.
                  </p>
                  <button
                    type="button"
                    onClick={handleImportDefaults}
                    disabled={busy}
                    className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[#E5B352] text-[#100B0A] rounded hover:bg-[#F0C46C] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Load Brochure Batches
                  </button>
                </div>
              )}

              {/* Add / Edit Batch Form */}
              <form onSubmit={handleSaveBatch} className="hairline-card rounded-lg p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg uppercase tracking-wide text-[#E5B352] flex items-center gap-2">
                    <CalendarPlus className="w-4 h-4" />
                    {editingBatchId ? 'Edit Batch' : 'Add Upcoming Batch'}
                  </h3>
                  {editingBatchId && (
                    <button
                      type="button"
                      onClick={resetBatchForm}
                      className="text-xs text-[#9A8D81] hover:text-[#F5F1EA] cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#C9BFB4] mb-1">
                      Batch Number
                    </label>
                    <input
                      type="text"
                      value={batchNumber}
                      onChange={(e) => setBatchNumber(e.target.value)}
                      placeholder="e.g. 48"
                      maxLength={20}
                      className="w-full px-3 py-2 text-sm rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] focus:border-[#E5B352] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#C9BFB4] mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => {
                        setStartDate(e.target.value);
                        if (e.target.value && endDate && endDate >= e.target.value && !editingBatchId) {
                          setDatesDisplay(formatIsoDateRange(e.target.value, endDate));
                        }
                      }}
                      className="w-full px-3 py-2 text-sm rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] focus:border-[#E5B352] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#C9BFB4] mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => {
                        setEndDate(e.target.value);
                        if (startDate && e.target.value && e.target.value >= startDate && !editingBatchId) {
                          setDatesDisplay(formatIsoDateRange(startDate, e.target.value));
                        }
                      }}
                      className="w-full px-3 py-2 text-sm rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] focus:border-[#E5B352] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#C9BFB4] mb-1">
                      Display Text (Optional)
                    </label>
                    <input
                      type="text"
                      value={datesDisplay}
                      onChange={(e) => setDatesDisplay(e.target.value)}
                      placeholder="Auto-formatted"
                      maxLength={60}
                      className="w-full px-3 py-2 text-sm rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] focus:border-[#E5B352] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="21 Days Residential"
                    maxLength={60}
                    className="w-full sm:w-56 px-3 py-2 text-xs rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] focus:border-[#E5B352] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[#E5B352] text-[#100B0A] rounded hover:bg-[#F0C46C] disabled:opacity-50 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {editingBatchId ? 'Update Batch' : 'Add to Schedule'}
                  </button>
                </div>
              </form>

              {/* Queue Visualization */}
              <div className="space-y-3">
                <h3 className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-semibold">
                  Displayed Live on Main Page ({displayed.length} / 3 max)
                </h3>
                {displayed.length === 0 ? (
                  <p className="text-sm text-[#9A8D81]">No upcoming batches scheduled.</p>
                ) : (
                  <div className="space-y-2">
                    {displayed.map((b) => renderBatchRow(b, 'Live Now', 'text-emerald-400'))}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <h3 className="text-xs uppercase tracking-[0.14em] text-[#C9BFB4] font-semibold">
                  In Queue — Auto-Promotes Later ({queued.length})
                </h3>
                {queued.length === 0 ? (
                  <p className="text-xs text-[#9A8D81]">
                    Add more future batches above; anything beyond the 3 soonest automatically waits here.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {queued.map((b, i) => renderBatchRow(b, `Queue #${i + 1}`, 'text-[#E5B352]'))}
                  </div>
                )}
              </div>

              {pastOrArchived.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs uppercase tracking-[0.14em] text-[#9A8D81] font-semibold">
                    Cancelled / Past / Archived ({pastOrArchived.length})
                  </h3>
                  <div className="space-y-2">
                    {pastOrArchived.map((b) =>
                      renderBatchRow(
                        b,
                        b.archived ? 'Cancelled' : 'Completed',
                        b.archived ? 'text-[#FCA5A5]' : 'text-[#9A8D81]'
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: BATCH GALLERY */}
          {tab === 'gallery' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveGalleryPhoto}
                className="hairline-card rounded-lg p-4 sm:p-5 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg uppercase tracking-wide text-[#E5B352] flex items-center gap-2">
                    <ImageIcon className="w-4 h-4" />
                    {editingPhotoId ? 'Edit Gallery Photo' : 'Upload Batch Photo'}
                  </h3>
                  {editingPhotoId && (
                    <button
                      type="button"
                      onClick={resetGalleryForm}
                      className="text-xs text-[#9A8D81] hover:text-[#F5F1EA] cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                {/* Upload from device OR paste URL */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                  <div className="md:col-span-4 space-y-2">
                    <label className="w-full h-36 rounded-lg border border-dashed border-[#E5B352]/50 bg-[#100B0A] hover:bg-[#1A1311] transition-colors flex flex-col items-center justify-center gap-2 cursor-pointer overflow-hidden relative">
                      {galleryImageUrl && isSafeGalleryImageUrl(galleryImageUrl) ? (
                        <img
                          src={galleryImageUrl}
                          alt="Selected preview"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <>
                          <Upload className="w-5 h-5 text-[#E5B352]" />
                          <span className="text-xs font-medium text-[#C9BFB4]">
                            {compressingPhoto ? 'Processing photo...' : 'Tap to Upload Photo'}
                          </span>
                          <span className="text-[11px] text-[#786D63]">JPG, PNG or WebP</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handleGalleryFileChange(e)}
                        className="sr-only"
                        disabled={compressingPhoto || busy}
                      />
                    </label>
                    {galleryImageUrl && (
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-emerald-400">Image selected</span>
                        <button
                          type="button"
                          onClick={() => setGalleryImageUrl('')}
                          className="text-[#9A8D81] hover:text-[#F87171] cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="md:col-span-8 space-y-3">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#C9BFB4] mb-1">
                        Or Paste Image URL (Optional)
                      </label>
                      <input
                        type="text"
                        value={galleryImageUrl.startsWith('data:image/') ? '' : galleryImageUrl}
                        onChange={(e) => setGalleryImageUrl(e.target.value)}
                        placeholder={
                          galleryImageUrl.startsWith('data:image/')
                            ? 'Uploaded photo ready (paste URL to replace)'
                            : 'https://... or /assets/brochure/...'
                        }
                        className="w-full px-3 py-2 text-xs font-mono-num rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] focus:border-[#E5B352] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] uppercase tracking-wider text-[#C9BFB4] mb-1">
                          Photo Caption *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={120}
                          value={galleryCaption}
                          onChange={(e) => setGalleryCaption(e.target.value)}
                          placeholder="e.g. Morning PT at Laghech Ghat"
                          className="w-full px-3 py-2 text-sm rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] focus:border-[#E5B352] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-[#C9BFB4] mb-1">
                          Batch Label
                        </label>
                        <input
                          type="text"
                          maxLength={40}
                          value={galleryBatchLabel}
                          onChange={(e) => setGalleryBatchLabel(e.target.value)}
                          placeholder="e.g. Batch 44"
                          className="w-full px-3 py-2 text-sm rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] focus:border-[#E5B352] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] uppercase tracking-wider text-[#C9BFB4]">
                          Words / Message Below Photo
                        </label>
                        <span className="text-[11px] font-mono-num text-[#786D63]">
                          {galleryMessage.length}/600
                        </span>
                      </div>
                      <textarea
                        rows={2}
                        maxLength={600}
                        value={galleryMessage}
                        onChange={(e) => setGalleryMessage(e.target.value)}
                        placeholder="Write a story, memory, or message to show below this picture..."
                        className="w-full px-3 py-2 text-sm rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] focus:border-[#E5B352] focus:outline-none"
                      />
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={busy || compressingPhoto}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[#E5B352] text-[#100B0A] rounded hover:bg-[#F0C46C] disabled:opacity-50 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        {editingPhotoId ? 'Update Photo' : 'Publish Photo'}
                      </button>
                    </div>
                  </div>
                </div>
              </form>

              <div className="space-y-3">
                <h3 className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-semibold">
                  Published Gallery Photos ({galleryPhotos.length})
                </h3>
                {galleryPhotos.length === 0 ? (
                  <p className="text-sm text-[#9A8D81]">
                    No gallery photos uploaded yet. Upload your first batch picture above!
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {galleryPhotos.map((photo) => (
                      <div
                        key={photo.id}
                        className="hairline-card rounded-lg p-3 flex items-start gap-3"
                      >
                        <img
                          src={photo.imageUrl}
                          alt={photo.caption}
                          referrerPolicy="no-referrer"
                          className="w-20 h-20 rounded object-cover bg-[#100B0A] shrink-0 border border-white/10"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          {photo.batchLabel && (
                            <div className="text-[11px] font-mono-num uppercase text-[#E5B352] font-semibold">
                              {photo.batchLabel}
                            </div>
                          )}
                          <div className="text-sm font-semibold text-[#F5F1EA] truncate">
                            {photo.caption}
                          </div>
                          {photo.message && (
                            <p className="text-xs text-[#C9BFB4] line-clamp-2">{photo.message}</p>
                          )}
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPhotoId(photo.id);
                                setGalleryImageUrl(photo.imageUrl);
                                setGalleryCaption(photo.caption);
                                setGalleryBatchLabel(photo.batchLabel);
                                setGalleryMessage(photo.message);
                              }}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded bg-[#211916] border border-white/15 text-[#F5F1EA] hover:border-[#E5B352] cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteGalleryPhoto(photo)}
                              disabled={busy}
                              className="p-1 rounded bg-[#211916] border border-white/15 text-[#9A8D81] hover:text-[#F87171] cursor-pointer"
                              aria-label={`Delete photo ${photo.caption}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: NOTICE BOARD */}
          {tab === 'notices' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveNotice}
                className="hairline-card rounded-lg p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg uppercase tracking-wide text-[#E5B352] flex items-center gap-2">
                    <Bell className="w-4 h-4" />
                    {editingNoticeId ? 'Edit Notice' : 'Post New Notice'}
                  </h3>
                  {editingNoticeId && (
                    <button
                      type="button"
                      onClick={resetNoticeForm}
                      className="text-xs text-[#9A8D81] hover:text-[#F5F1EA] cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] uppercase tracking-wider text-[#C9BFB4] mb-1">
                      Headline *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={noticeTitle}
                      onChange={(e) => setNoticeTitle(e.target.value)}
                      placeholder="e.g. Reporting time update for Batch 45"
                      className="w-full px-3 py-2 text-sm rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] focus:border-[#E5B352] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#C9BFB4] mb-1">
                      Category
                    </label>
                    <select
                      value={noticeTag}
                      onChange={(e) => setNoticeTag(e.target.value as NoticeTag)}
                      className="w-full px-3 py-2 text-sm rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] focus:border-[#E5B352] focus:outline-none"
                    >
                      <option value="info">General Notice</option>
                      <option value="batch">Batch Update</option>
                      <option value="event">Event</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] uppercase tracking-wider text-[#C9BFB4]">
                      Notice Message *
                    </label>
                    <span className="text-[11px] font-mono-num text-[#786D63]">
                      {noticeMessage.length}/600
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    required
                    maxLength={600}
                    value={noticeMessage}
                    onChange={(e) => setNoticeMessage(e.target.value)}
                    placeholder="Write the latest news, update, or instruction for candidates..."
                    className="w-full px-3 py-2 text-sm rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] focus:border-[#E5B352] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs text-[#C9BFB4] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={noticePinned}
                      onChange={(e) => setNoticePinned(e.target.checked)}
                      className="accent-[#E5B352] w-4 h-4"
                    />
                    Pin to top of Notice Board
                  </label>
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[#E5B352] text-[#100B0A] rounded hover:bg-[#F0C46C] disabled:opacity-50 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {editingNoticeId ? 'Update Notice' : 'Publish Notice'}
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                <h3 className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-semibold">
                  Published Notices ({notices.length})
                </h3>
                {notices.length === 0 ? (
                  <p className="text-sm text-[#9A8D81]">
                    No announcements posted yet. Use the form above to notify visitors!
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {notices.map((item) => (
                      <div
                        key={item.id}
                        className="hairline-card rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-[11px]">
                            <span className="font-bold uppercase tracking-wider text-[#E5B352]">
                              {item.tag}
                            </span>
                            {item.pinned && (
                              <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold uppercase">
                                <Pin className="w-3 h-3" />
                                Pinned
                              </span>
                            )}
                          </div>
                          <div className="text-sm font-semibold text-[#F5F1EA]">{item.title}</div>
                          <p className="text-xs text-[#C9BFB4] line-clamp-2 whitespace-pre-line">
                            {item.message}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleTogglePinNotice(item)}
                            disabled={busy}
                            className={`p-1.5 rounded border cursor-pointer ${
                              item.pinned
                                ? 'bg-[#2A1E15] border-[#E5B352]/60 text-[#E5B352]'
                                : 'bg-[#211916] border-white/15 text-[#9A8D81] hover:text-[#E5B352]'
                            }`}
                            title={item.pinned ? 'Unpin notice' : 'Pin notice to top'}
                            aria-label={item.pinned ? 'Unpin notice' : 'Pin notice to top'}
                          >
                            <Pin className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNoticeId(item.id);
                              setNoticeTitle(item.title);
                              setNoticeMessage(item.message);
                              setNoticeTag(item.tag);
                              setNoticePinned(item.pinned);
                            }}
                            className="px-2.5 py-1.5 text-[11px] font-semibold rounded bg-[#211916] border border-white/15 text-[#F5F1EA] hover:border-[#E5B352] cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteNotice(item)}
                            disabled={busy}
                            className="p-1.5 rounded bg-[#211916] border border-white/15 text-[#9A8D81] hover:text-[#F87171] cursor-pointer"
                            aria-label={`Delete notice ${item.title}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: REVIEWS MODERATION */}
          {tab === 'reviews' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 p-1 bg-[#181210] border border-white/10 rounded-lg">
                  {(['pending', 'approved', 'rejected'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setReviewFilter(status)}
                      className={`px-3 py-1.5 text-xs font-semibold capitalize rounded cursor-pointer ${
                        reviewFilter === status
                          ? 'bg-[#E5B352] text-[#100B0A]'
                          : 'text-[#C9BFB4] hover:text-[#F5F1EA]'
                      }`}
                    >
                      {status} ({allReviews.filter((r) => r.status === status).length})
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={loadAllReviews}
                  className="text-xs text-[#E5B352] hover:underline cursor-pointer"
                >
                  Refresh
                </button>
              </div>

              {filteredReviews.length === 0 ? (
                <div className="hairline-card rounded-lg p-8 text-center text-sm text-[#9A8D81]">
                  No {reviewFilter} reviews right now.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredReviews.map((rev) => (
                    <div key={rev.id} className="hairline-card rounded-lg p-4 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-[#F5F1EA]">{rev.authorName}</span>
                          {rev.batchLabel && (
                            <>
                              <span className="text-[#9A8D81]">·</span>
                              <span className="text-[#C9BFB4]">{rev.batchLabel}</span>
                            </>
                          )}
                          <span className="text-[#9A8D81]">·</span>
                          <span className="inline-flex items-center gap-0.5 text-[#E5B352] font-mono-num">
                            <Star className="w-3.5 h-3.5 fill-current" />
                            {rev.rating}/5
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {rev.status !== 'approved' && (
                            <button
                              type="button"
                              onClick={() => handleModerateReview(rev, 'approved')}
                              disabled={busy}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded bg-emerald-600/20 border border-emerald-400/40 text-emerald-300 hover:bg-emerald-600/30 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Approve
                            </button>
                          )}
                          {rev.status !== 'rejected' && (
                            <button
                              type="button"
                              onClick={() => handleModerateReview(rev, 'rejected')}
                              disabled={busy}
                              className="px-2.5 py-1.5 text-xs font-semibold rounded bg-[#211916] border border-white/15 text-[#C9BFB4] hover:text-[#F5F1EA] cursor-pointer"
                            >
                              Reject
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(rev)}
                            disabled={busy}
                            className="p-1.5 rounded bg-[#211916] border border-white/15 text-[#9A8D81] hover:text-[#F87171] cursor-pointer"
                            aria-label="Delete review"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-[#D8CFC6] leading-relaxed">{rev.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: CONTENT & IMAGES */}
          {tab === 'content' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 p-1 bg-[#181210] border border-white/10 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setContentMode('texts')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded cursor-pointer ${
                      contentMode === 'texts'
                        ? 'bg-[#E5B352] text-[#100B0A]'
                        : 'text-[#C9BFB4] hover:text-[#F5F1EA]'
                    }`}
                  >
                    <Type className="w-3.5 h-3.5" />
                    Page Text
                  </button>
                  <button
                    type="button"
                    onClick={() => setContentMode('images')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded cursor-pointer ${
                      contentMode === 'images'
                        ? 'bg-[#E5B352] text-[#100B0A]'
                        : 'text-[#C9BFB4] hover:text-[#F5F1EA]'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    All Images
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleSaveContent}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[#E5B352] text-[#100B0A] rounded hover:bg-[#F0C46C] disabled:opacity-50 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  {busy ? 'Saving...' : 'Save Live Changes'}
                </button>
              </div>

              {contentMode === 'texts' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {EDITABLE_TEXT_FIELDS.map((field) => (
                    <div key={field.key} className={field.multiline ? 'md:col-span-2' : ''}>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label className="text-xs text-[#C9BFB4] font-medium">
                          {field.label}{' '}
                          <span className="text-[#786D63]">· {field.section}</span>
                        </label>
                        {draftTexts[field.key] !== DEFAULT_TEXTS[field.key] && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraftTexts((prev) => ({
                                ...prev,
                                [field.key]: DEFAULT_TEXTS[field.key],
                              }))
                            }
                            className="inline-flex items-center gap-1 text-[11px] text-[#E5B352] hover:underline cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Reset
                          </button>
                        )}
                      </div>
                      {field.multiline ? (
                        <textarea
                          rows={3}
                          value={draftTexts[field.key] ?? ''}
                          onChange={(e) =>
                            setDraftTexts((prev) => ({ ...prev, [field.key]: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-sm rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] focus:border-[#E5B352] focus:outline-none"
                        />
                      ) : (
                        <input
                          type="text"
                          value={draftTexts[field.key] ?? ''}
                          onChange={(e) =>
                            setDraftTexts((prev) => ({ ...prev, [field.key]: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-sm rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] focus:border-[#E5B352] focus:outline-none"
                        />
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-[#9A8D81]">
                    Paste any direct HTTPS image URL (e.g. hosted CDN or public image link) or
                    keep the original brochure asset path.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {EDITABLE_IMAGE_FIELDS.map((field) => (
                      <div
                        key={field.key}
                        className="hairline-card rounded-lg p-3 flex items-center gap-3"
                      >
                        <img
                          src={draftImages[field.key] || DEFAULT_IMAGES[field.key]}
                          alt={field.label}
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 rounded object-cover bg-[#100B0A] shrink-0 border border-white/10"
                        />
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-[#F5F1EA] truncate">
                              {field.label}
                            </span>
                            {draftImages[field.key] !== DEFAULT_IMAGES[field.key] && (
                              <button
                                type="button"
                                onClick={() =>
                                  setDraftImages((prev) => ({
                                    ...prev,
                                    [field.key]: DEFAULT_IMAGES[field.key],
                                  }))
                                }
                                className="text-[11px] text-[#E5B352] hover:underline shrink-0 cursor-pointer"
                              >
                                Reset
                              </button>
                            )}
                          </div>
                          <input
                            type="text"
                            value={draftImages[field.key] ?? ''}
                            onChange={(e) =>
                              setDraftImages((prev) => ({ ...prev, [field.key]: e.target.value }))
                            }
                            placeholder="/assets/brochure/..."
                            className="w-full px-2.5 py-1.5 text-xs font-mono-num rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] focus:border-[#E5B352] focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: ADMINS */}
          {tab === 'admins' && (
            <div className="space-y-5">
              <form onSubmit={handleAddAdmin} className="hairline-card rounded-lg p-4 sm:p-5 space-y-3">
                <h3 className="font-display text-lg uppercase tracking-wide text-[#E5B352] flex items-center gap-2">
                  <UserPlus className="w-4 h-4" />
                  Add Another Admin
                </h3>
                <p className="text-xs text-[#9A8D81]">
                  Grant another team member full admin access using their verified Google email
                  address.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="email"
                    required
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="col.member@gmail.com"
                    className="sm:col-span-2 px-3 py-2.5 text-sm rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] focus:border-[#E5B352] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    placeholder="Label (optional)"
                    maxLength={100}
                    className="px-3 py-2.5 text-sm rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] focus:border-[#E5B352] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[#E5B352] text-[#100B0A] rounded hover:bg-[#F0C46C] disabled:opacity-50 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Grant Admin Access
                </button>
              </form>

              <div className="space-y-2">
                <h3 className="text-xs uppercase tracking-[0.14em] text-[#C9BFB4] font-semibold">
                  Authorized Admins ({adminsList.length})
                </h3>
                {adminsList.map((adm) => (
                  <div
                    key={adm.email}
                    className="hairline-card rounded-lg px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#F5F1EA] truncate">
                        {adm.email}{' '}
                        {adm.isPrimary && (
                          <span className="ml-1.5 text-[11px] uppercase tracking-wider text-[#E5B352] font-semibold">
                            Primary
                          </span>
                        )}
                      </div>
                      {adm.displayName && (
                        <div className="text-xs text-[#9A8D81]">{adm.displayName}</div>
                      )}
                    </div>
                    {!adm.isPrimary && (
                      <button
                        type="button"
                        onClick={() => handleRemoveAdmin(adm.email)}
                        disabled={busy}
                        className="p-2 text-[#9A8D81] hover:text-[#F87171] cursor-pointer shrink-0"
                        aria-label={`Remove admin ${adm.email}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
