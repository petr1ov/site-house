import { useState } from 'react';
import { ArchitecturalAnatomy } from './components/ArchitecturalAnatomy';
import { CliffsideScrollHero } from './components/CliffsideScrollHero';
import { Footer } from './components/Footer';
import { InquirySection } from './components/InquirySection';
import { Navbar } from './components/Navbar';
import { ProcessAndProof } from './components/ProcessAndProof';
import { ResidenceModal } from './components/ResidenceModal';
import { ResidencesShowcase } from './components/ResidencesShowcase';
import { RESIDENCES, type ResidenceProject } from './data/residences';

export default function App() {
  const [selectedResidence, setSelectedResidence] = useState<ResidenceProject | null>(null);
  const [preselectedProject, setPreselectedProject] = useState('');

  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleRequestDossier = (projectName: string) => {
    setSelectedResidence(null);
    setPreselectedProject(projectName);
    scrollToSection('contacts');
  };

  return (
    <div className="min-h-screen bg-[#090A0C] text-[#F4F2EE]">
      <Navbar onOpenInquiry={() => scrollToSection('contacts')} />

      <main>
        <CliffsideScrollHero
          onExploreProjects={() => scrollToSection('projects')}
          onInspectFlagship={() => setSelectedResidence(RESIDENCES[0])}
        />

        <ResidencesShowcase onSelectResidence={(project) => setSelectedResidence(project)} />

        <ArchitecturalAnatomy />

        <ProcessAndProof />

        <InquirySection preselectedProject={preselectedProject} />
      </main>

      <Footer />

      <ResidenceModal
        project={selectedResidence}
        onClose={() => setSelectedResidence(null)}
        onRequestDossier={handleRequestDossier}
      />
    </div>
  );
}
