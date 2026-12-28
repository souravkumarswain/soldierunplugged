import { useState } from 'react';
import { BATCHES, type BatchInfo } from './data/brochure';
import { Navbar } from './components/Navbar';
import { HeroAndVision } from './components/HeroAndVision';
import { SocialAndJoin } from './components/SocialAndJoin';
import { TrainingSection } from './components/TrainingSection';
import { RulesAndMonkFamily } from './components/RulesAndMonkFamily';
import { PackingChecklist } from './components/PackingChecklist';
import { EnrollmentAndRefund } from './components/EnrollmentAndRefund';
import { TravelAndFooter } from './components/TravelAndFooter';
import { LightboxModal, type LightboxAsset } from './components/LightboxModal';

export default function App() {
  const [selectedBatch, setSelectedBatch] = useState<BatchInfo>(BATCHES[0]);
  const [lightboxAsset, setLightboxAsset] = useState<LightboxAsset | null>(null);

  return (
    <div className="min-h-screen bg-[#100B0A] text-[#F5F1EA]">
      <Navbar />
      <main>
        <HeroAndVision
          selectedBatch={selectedBatch}
          onSelectBatch={setSelectedBatch}
          onOpenLightbox={setLightboxAsset}
        />
        <SocialAndJoin onOpenLightbox={setLightboxAsset} />
        <TrainingSection onOpenLightbox={setLightboxAsset} />
        <RulesAndMonkFamily onOpenLightbox={setLightboxAsset} />
        <PackingChecklist />
        <EnrollmentAndRefund
          selectedBatch={selectedBatch}
          onSelectBatch={setSelectedBatch}
          onOpenLightbox={setLightboxAsset}
        />
        <TravelAndFooter
          selectedBatch={selectedBatch}
          onOpenLightbox={setLightboxAsset}
        />
      </main>
      <LightboxModal asset={lightboxAsset} onClose={() => setLightboxAsset(null)} />
    </div>
  );
}
