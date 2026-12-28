import { useState, type FormEvent } from 'react';
import { Check, Copy, Download, Expand, MessageCircle } from 'lucide-react';
import { ENROLLMENT_STEPS, REFUND_POLICY } from '../data/brochure';
import type { ManagedBatch } from '../lib/cms';
import { SafeImage } from './SafeImage';
import type { LightboxAsset } from './LightboxModal';

interface EnrollmentAndRefundProps {
  batches: ManagedBatch[];
  selectedBatch: ManagedBatch;
  onSelectBatch: (batch: ManagedBatch) => void;
  onOpenLightbox: (asset: LightboxAsset) => void;
  texts: Record<string, string>;
  images: Record<string, string>;
}

type WithdrawalOption = 'before' | 'day1' | 'day2' | 'day3' | 'after';

const WITHDRAWAL_OPTIONS: { id: WithdrawalOption; label: string; days: number; eligible: boolean }[] = [
  { id: 'before', label: 'Before Start', days: 0, eligible: true },
  { id: 'day1', label: 'Day 1', days: 1, eligible: true },
  { id: 'day2', label: 'Day 2', days: 2, eligible: true },
  { id: 'day3', label: 'Day 3', days: 3, eligible: true },
  { id: 'after', label: 'After Day 3', days: 4, eligible: false },
];

export function EnrollmentAndRefund({
  batches,
  selectedBatch,
  onSelectBatch,
  onOpenLightbox,
  texts,
  images,
}: EnrollmentAndRefundProps) {
  const [candidateName, setCandidateName] = useState('');
  const [candidatePhone, setCandidatePhone] = useState('');
  const [contactIdx, setContactIdx] = useState(0);
  const [inquiryType, setInquiryType] = useState<'seat' | 'paid'>('seat');
  const [formError, setFormError] = useState('');
  const [copiedMsg, setCopiedMsg] = useState(false);

  const [withdrawal, setWithdrawal] = useState<WithdrawalOption>('before');

  const rawPrimary = (texts.contactPrimary || '9518175109').replace(/\D/g, '') || '9518175109';
  const rawSecondary = (texts.contactSecondary || '7696583847').replace(/\D/g, '') || '7696583847';
  const fmtFull = (digits: string) => (digits.startsWith('0') ? digits : `0${digits}`);
  const fmtWa = (digits: string) => {
    const stripped = digits.replace(/^0+/, '');
    return stripped.length === 10 ? `91${stripped}` : stripped;
  };
  const liveContacts = [
    { display: rawPrimary, full: fmtFull(rawPrimary), waNumber: fmtWa(rawPrimary) },
    { display: rawSecondary, full: fmtFull(rawSecondary), waNumber: fmtWa(rawSecondary) },
  ];
  const activeContact = liveContacts[contactIdx] || liveContacts[0];
  const displayedBatches = batches.slice(0, 3);
  const qrSrc = images.paymentQr || '/assets/brochure/payment_qr.png';
  const logoSrc = images.logo || '/assets/brochure/logo.png';

  const buildMessage = () => {
    const cleanName = candidateName.trim() || '[Candidate Name]';
    const cleanPhone = candidatePhone.trim() || '[WhatsApp Number]';
    if (inquiryType === 'paid') {
      return `Jai Hind Sir! I have paid the Rs. 2,000 registration fee for ${selectedBatch.label} (${selectedBatch.dates}).\nName: ${cleanName}\nWhatsApp: ${cleanPhone}\nSharing payment screenshot next.`;
    }
    return `Jai Hind Sir! I would like to check seat availability before registering for ${selectedBatch.label} (${selectedBatch.dates}).\nName: ${cleanName}\nWhatsApp: ${cleanPhone}`;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (candidateName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    const digits = candidatePhone.replace(/\D/g, '');
    if (digits.length < 10) {
      setFormError('Please enter a valid 10-digit WhatsApp number.');
      return;
    }
    setFormError('');
    const url = `https://wa.me/${activeContact.waNumber}?text=${encodeURIComponent(buildMessage())}`;
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(buildMessage());
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  // Interactive Refund Estimator strictly matching PDF Page 12 rule #3
  // 18% GST on Rs. 32,000 (inclusive GST: 32000 * 18 / 118 or flat 18% note — explain clearly without inventing numbers)
  const selectedWithdraw =
    WITHDRAWAL_OPTIONS.find((w) => w.id === withdrawal) || WITHDRAWAL_OPTIONS[0];
  const messCharges = selectedWithdraw.days * 1000;

  return (
    <>
      {/* PAGE 11: ENROLLMENT PROCEDURE */}
      <section id="enroll" className="py-12 sm:py-16 bg-[#100B0A] border-t border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-medium">
            11. Four Steps To Your Seat
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-[#F5F1EA] mt-1.5">
            Enrollment Procedure
          </h2>
          <div className="section-rule mt-3 mb-6" />

          {/* QR Code + Registration Process */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Exact Scannable QR Code */}
            <div className="lg:col-span-4 flex flex-col items-center">
              <div className="bg-white p-3.5 rounded-xl shadow-lg w-full max-w-[290px]">
                <SafeImage
                  src={qrSrc}
                  alt="Official Soldier Unplugged UPI Registration Fee QR Code for Rs. 2,000"
                  className="w-full aspect-square rounded"
                  imgClassName="w-full h-full object-contain"
                  onClick={() =>
                    onOpenLightbox({
                      src: qrSrc,
                      title: 'Scan to Pay — Rs. 2,000',
                      caption: 'Registration fee (part of total Rs. 32,000 course fee)',
                      isQr: true,
                    })
                  }
                />
              </div>
              <p className="font-display text-base uppercase tracking-[0.14em] text-[#E5B352] mt-4">
                Scan To Pay
              </p>
              <div className="flex items-center gap-3 mt-3">
                <button
                  type="button"
                  onClick={() =>
                    onOpenLightbox({
                      src: qrSrc,
                      title: 'Scan to Pay — Rs. 2,000',
                      caption: 'Registration fee (part of total Rs. 32,000 course fee)',
                      isQr: true,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#F5F1EA] bg-[#181210] border border-white/15 rounded hover:border-[#E5B352] transition-colors cursor-pointer"
                >
                  <Expand className="w-3.5 h-3.5" />
                  Zoom QR
                </button>
                <a
                  href={qrSrc}
                  download="Soldier_Unplugged_Registration_QR.png"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#100B0A] bg-[#E5B352] rounded hover:bg-[#F0C46C] transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Save QR
                </a>
              </div>
            </div>

            {/* 4 Steps */}
            <div className="lg:col-span-8">
              <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-semibold mb-4">
                Registration Process
              </p>
              <div className="divide-y divide-white/10">
                {ENROLLMENT_STEPS.map((item) => (
                  <div key={item.step} className="py-4 flex items-start gap-4">
                    <span className="w-7 h-7 rounded-full bg-[#E5B352] text-[#100B0A] font-mono-num text-sm font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {item.step}
                    </span>
                    <p className="text-[15px] sm:text-base text-[#F5F1EA] leading-relaxed">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>

              {/* Fee Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
                <div className="hairline-card rounded-lg p-6">
                  <div className="text-xs uppercase tracking-[0.14em] text-[#9A8D81]">
                    Registration Fee
                  </div>
                  <div className="font-display font-mono-num text-4xl font-bold text-[#E5B352] mt-2">
                    {texts.registrationFee || '2,000 /-'}
                  </div>
                  <p className="text-sm text-[#C9BFB4] mt-2">(Part of the course fee)</p>
                  <p className="text-sm font-semibold text-[#F5F1EA] mt-1">
                    {texts.registrationNote || 'Balance 30k to be submitted on arrival.'}
                  </p>
                </div>

                <div className="hairline-card rounded-lg p-6">
                  <div className="text-xs uppercase tracking-[0.14em] text-[#9A8D81]">
                    Course Fee
                  </div>
                  <div className="font-display font-mono-num text-4xl font-bold text-[#E5B352] mt-2">
                    {texts.courseFee || '32,000 /-'}
                  </div>
                  <p className="text-sm text-[#C9BFB4] mt-2">
                    {texts.courseFeeNote || '(Including stay, meals, administrative charges, training & GST)'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive WhatsApp Seat-Check & Registration Message Builder */}
          <div className="mt-12 hairline-brass rounded-lg p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#F5F1EA]">
                  WhatsApp Seat Check &amp; Registration
                </h3>
                <p className="text-sm text-[#C9BFB4] mt-1">
                  Kindly check seat availability prior to registration. Pre-fill your message and
                  open WhatsApp directly.
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 bg-[#100B0A] border border-white/10 rounded-lg w-fit">
                <button
                  type="button"
                  onClick={() => setInquiryType('seat')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                    inquiryType === 'seat'
                      ? 'bg-[#E5B352] text-[#100B0A]'
                      : 'text-[#C9BFB4] hover:text-[#F5F1EA]'
                  }`}
                >
                  Check Seat First
                </button>
                <button
                  type="button"
                  onClick={() => setInquiryType('paid')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                    inquiryType === 'paid'
                      ? 'bg-[#E5B352] text-[#100B0A]'
                      : 'text-[#C9BFB4] hover:text-[#F5F1EA]'
                  }`}
                >
                  Paid Rs. 2,000
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="candidate-name"
                  className="block text-xs uppercase tracking-wider text-[#C9BFB4] mb-1.5"
                >
                  Candidate Full Name
                </label>
                <input
                  id="candidate-name"
                  type="text"
                  value={candidateName}
                  onChange={(e) => {
                    setCandidateName(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="Enter your name"
                  className="w-full px-4 py-3 text-sm rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] placeholder:text-[#786D63] focus:border-[#E5B352] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="candidate-phone"
                  className="block text-xs uppercase tracking-wider text-[#C9BFB4] mb-1.5"
                >
                  Your WhatsApp Number
                </label>
                <input
                  id="candidate-phone"
                  type="tel"
                  value={candidatePhone}
                  onChange={(e) => {
                    setCandidatePhone(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="10-digit mobile number"
                  className="w-full px-4 py-3 text-sm rounded bg-[#100B0A] border border-white/15 text-[#F5F1EA] placeholder:text-[#786D63] font-mono-num focus:border-[#E5B352] focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-xs uppercase tracking-wider text-[#C9BFB4] mb-1.5">
                  Preferred Batch
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {displayedBatches.map((batch) => (
                    <button
                      key={batch.id}
                      type="button"
                      onClick={() => onSelectBatch(batch)}
                      className={`py-2.5 px-2 text-xs font-mono-num font-semibold rounded border transition-colors cursor-pointer ${
                        selectedBatch.id === batch.id
                          ? 'bg-[#251A16] border-[#E5B352] text-[#E5B352]'
                          : 'bg-[#100B0A] border-white/15 text-[#C9BFB4] hover:border-white/30'
                      }`}
                    >
                      {batch.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs uppercase tracking-wider text-[#C9BFB4] mb-1.5">
                  Send To (WhatsApp Only)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {liveContacts.map((c, idx) => (
                    <button
                      key={`${c.display}-${idx}`}
                      type="button"
                      onClick={() => setContactIdx(idx)}
                      className={`py-2.5 px-3 text-xs font-mono-num font-semibold rounded border transition-colors cursor-pointer ${
                        contactIdx === idx
                          ? 'bg-[#251A16] border-[#E5B352] text-[#E5B352]'
                          : 'bg-[#100B0A] border-white/15 text-[#C9BFB4] hover:border-white/30'
                      }`}
                    >
                      {c.full}
                    </button>
                  ))}
                </div>
              </div>

              {formError && (
                <p className="md:col-span-2 text-sm text-[#F87171] font-medium" role="alert">
                  {formError}
                </p>
              )}

              <div className="md:col-span-2 flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold uppercase tracking-[0.08em] bg-[#E5B352] text-[#100B0A] rounded hover:bg-[#F0C46C] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  Open WhatsApp ({activeContact.display})
                </button>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3.5 text-sm font-semibold text-[#F5F1EA] bg-[#181210] border border-white/15 rounded hover:border-[#E5B352] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedMsg ? (
                    <Check className="w-4 h-4 text-[#E5B352]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  {copiedMsg ? 'Message Copied' : 'Copy Message'}
                </button>
              </div>
            </form>
          </div>

          {/* Crimson Notice Bar */}
          <div className="mt-8 rounded-lg bg-[#821D2A] px-6 sm:px-8 py-6">
            <p className="text-sm sm:text-base font-semibold uppercase tracking-wide text-[#F5F1EA]">
              {texts.enrollNotice ||
                `Kindly check seat availability prior to registration through the given WhatsApp numbers: ${liveContacts[0].full}, ${liveContacts[1].full}`}
            </p>
            <p className="font-mono-num text-sm text-[#E5B352] font-semibold mt-3">
              {liveContacts[0].display}, {liveContacts[1].display}
            </p>
            <p className="text-xs sm:text-sm text-[#F5F1EA]/90 mt-1">
              {texts.contactCaption || 'COL. RAJEEV BHARWAN @ Mumma Sir (WHATSAPP ONLY, PLEASE)'}
            </p>
          </div>
        </div>
      </section>

      {/* PAGE 12: REFUND POLICY */}
      <section id="refund" className="py-12 sm:py-16 bg-[#120D0B] border-t border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-medium">
            12. Clear Terms, No Surprises
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-[#F5F1EA] mt-1.5">
            Refund Policy
          </h2>
          <div className="section-rule mt-3 mb-6" />

          <div className="divide-y divide-white/10 border-y border-white/10">
            {REFUND_POLICY.map((rule) => (
              <div key={rule.num} className="py-3.5 sm:py-4 flex items-start gap-4 sm:gap-6">
                <span className="font-display font-mono-num text-2xl sm:text-3xl font-bold text-[#821D2A] shrink-0 leading-none pt-0.5 select-none">
                  {rule.num}
                </span>
                <p className="text-sm sm:text-[15px] text-[#F5F1EA] leading-relaxed">{rule.text}</p>
              </div>
            ))}
          </div>

          {/* Interactive Withdrawal Rule Checker */}
          <div className="mt-10 hairline-card rounded-lg p-6 sm:p-8">
            <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-semibold">
              Withdrawal &amp; Transfer Rule Checker
            </p>
            <p className="text-sm text-[#C9BFB4] mt-1 mb-4">
              Select when a withdrawal request is made after paying Rs. 32,000:
            </p>
            <div className="flex flex-wrap gap-2">
              {WITHDRAWAL_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setWithdrawal(opt.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded border transition-colors cursor-pointer whitespace-nowrap ${
                    withdrawal === opt.id
                      ? 'bg-[#E5B352] border-[#E5B352] text-[#100B0A]'
                      : 'bg-[#100B0A] border-white/15 text-[#C9BFB4] hover:text-[#F5F1EA]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="mt-5 pt-5 border-t border-white/10 text-sm sm:text-base text-[#F5F1EA]">
              {selectedWithdraw.eligible ? (
                <p>
                  <strong className="text-[#E5B352]">Eligible for refund:</strong> Deductions
                  include <strong>18% GST</strong>
                  {selectedWithdraw.days > 0 ? (
                    <>
                      {' '}
                      + <strong className="font-mono-num">Rs. {messCharges.toLocaleString('en-IN')}</strong>{' '}
                      ({selectedWithdraw.days} day{selectedWithdraw.days > 1 ? 's' : ''} × Rs. 1,000 Mess Charges)
                    </>
                  ) : (
                    ' + applicable Rs. 1,000 per day Mess Charges if commenced.'
                  )}{' '}
                  Note: Rs. 2,000 registration fee is non-refundable (transferable to subsequent
                  batches if informed within 4 days of registration).
                </p>
              ) : (
                <p>
                  <strong className="text-[#F87171]">Not eligible for refund:</strong> Refund is
                  applicable only if applied within the <strong>first 3 days</strong> of course
                  commencement.
                </p>
              )}
            </div>
          </div>

          <div className="mt-8 hairline-card rounded-lg px-6 py-5 flex items-center gap-4">
            <img
              src={logoSrc}
              alt="Soldier Unplugged logo"
              className="w-11 h-11 rounded-full shrink-0"
            />
            <div>
              <div className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-semibold">
                Questions about fees or a batch shift?
              </div>
              <p className="text-sm text-[#C9BFB4] mt-0.5">
                WhatsApp <span className="font-mono-num text-[#F5F1EA]">{liveContacts[0].full}</span> or{' '}
                <span className="font-mono-num text-[#F5F1EA]">{liveContacts[1].full}</span> before you
                register.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
