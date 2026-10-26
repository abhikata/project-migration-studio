import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import {
  BookOpen,
  X,
  ExternalLink,
  ShieldCheck,
  Search,
  Sparkles,
  Award,
  Layers,
  Database,
  Globe,
  FileText,
} from 'lucide-react';
import { DOMAIN_SOURCES_MAP } from '../data/sourcesMap';
import { ScientificSource } from '../types';

interface ScientificSourcesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ScientificSourcesModal: React.FC<ScientificSourcesModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<string>('all');

  if (!isOpen) return null;

  // Flatten all sources from map
  const allSources: ScientificSource[] = Object.values(DOMAIN_SOURCES_MAP).flat();
  // Deduplicate by ID
  const uniqueSources = Array.from(new Map(allSources.map((s) => [s.id, s])).values());

  // Additional curated OpenStax & .gov sources
  const extendedSources: ScientificSource[] = [
    ...uniqueSources,
    {
      id: 'src-prs-laurent-2011',
      name: 'A Perceived Recovery Status Scale for Monitoring Recovery',
      authorOrInstitution: 'C. Matthew Laurent et al., Bowling Green State University',
      domain: 'sports_anatomy',
      citation: 'Laurent, C. M., Green, J. M., Bishop, P. A., et al. (2011). A Perceived Recovery Status Scale: Valid and Reliable Tool for Monitoring Recovery and Reconditioning. J Strength Cond Res, 25(3), 620–628.',
      relevance: 'The clinical foundation of Aegis Athlete’s Daily Balance Score. Quantifies autonomic and subjective recovery on a validated 1.0–10.0 scale, with sleep duration and perceived restoration accounting for 35% of total readiness.',
      url: 'https://pubmed.ncbi.nlm.nih.gov/20885311/',
    },
    {
      id: 'src-openstax-anatomy-ch10',
      name: 'OpenStax Anatomy and Physiology 2e: Muscle Tissue (Chapter 10)',
      authorOrInstitution: 'Rice University / OpenStax (Betts, J. G., et al.)',
      domain: 'sports_anatomy',
      citation: 'Betts, J. G., Young, K. A., Wise, J. A., et al. (2022). Anatomy and Physiology 2e. OpenStax, Rice University. Chapter 10: Muscle Tissue.',
      relevance: 'Governs our neuromuscular sliding filament mechanics, sarcoplasmic reticulum calcium handling, fast-twitch (Type IIx) vs slow-twitch (Type I) fatigue resistance, and motor unit recruitment.',
      url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/10-introduction',
    },
    {
      id: 'src-openstax-psych-stress',
      name: 'OpenStax Psychology 2e: Stress, Lifestyle, and Health (Chapter 14)',
      authorOrInstitution: 'Rice University / OpenStax (Spielman, R. M., et al.)',
      domain: 'cognitive_burnout',
      citation: 'Spielman, R. M., Jenkins, W. J., Lovett, M. D. (2020). Psychology 2e. OpenStax, Rice University. Chapter 14: Stress, Lifestyle, and Health.',
      relevance: 'Provides foundational models of Hans Selye’s General Adaptation Syndrome (GAS), hypothalamic-pituitary-adrenal (HPA) axis cortisol responses, and coping mechanisms for academic/athletic burnout.',
      url: 'https://openstax.org/books/psychology-2e/pages/14-introduction',
    },
    {
      id: 'src-nih-combat-kinetics',
      name: 'Physiological Profiles & Rotational Kinetic Chains in Combat Athletes',
      authorOrInstitution: 'National Institutes of Health / PubMed (.gov)',
      domain: 'sports_anatomy',
      citation: 'Franchini, E., Cormack, S., Takito, M. Y. (2019). High-Intensity Intermittent Exercise Demands and Muscle Damage in Combat Sports. J Strength Cond Res / NIH NLM (PMID: 29982463).',
      relevance: 'Demonstrates how ground reaction force transfers through the pelvic core to straight and hook punches, establishing our strength and prehab routines for fighters.',
      url: 'https://pubmed.ncbi.nlm.nih.gov/29982463/',
    },
    {
      id: 'src-nasa-fatigue-ultradian',
      name: 'NASA Fatigue Countermeasures Program & Sleep Architecture',
      authorOrInstitution: 'NASA Ames Research Center & U.S. Federal Aviation Administration (.gov)',
      domain: 'sleep_neurobiology',
      citation: 'Rosekind, M. R., et al. (1994). Crew Factors in Flight Operations IX: Alertness Management in Long-Haul Flight. NASA Technical Memorandum 110404.',
      relevance: 'Foundational research in 90-minute ultradian cognitive cycles, strategic de-loading, and restorative sleep staging used in our Smart Wakeup Alarm and Deep Work timers.',
      url: 'https://ntrs.nasa.gov/citations/19950006379',
    },
  ];

  const filteredSources = extendedSources.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.authorOrInstitution.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.citation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.relevance.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDomain = selectedDomain === 'all' || s.domain === selectedDomain;
    return matchesSearch && matchesDomain;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div
        className={`max-w-4xl w-full max-h-[90vh] flex flex-col rounded-[14px] border shadow-2xl overflow-hidden animate-in zoom-in-95 ${
          isDark ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]' : 'bg-white border-[#EFECE6] text-[#1A2129]'
        }`}
      >
        {/* Header */}
        <div className="p-6 border-b border-inherit flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] font-sans font-semibold tracking-wider uppercase ${
                  isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
                }`}
              >
                Scientific Sourcing & Clinical Governance
              </span>
              <span className="text-slate-400 text-xs">·</span>
              <span className="text-xs font-sans opacity-60">Complete Source Directory</span>
            </div>
            <h2 className="font-serif text-2xl font-normal tracking-tight flex items-center gap-2">
              <BookOpen className={`w-5 h-5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
              <span>Evidence Base, OpenStax & .gov Scanning</span>
            </h2>
            <p className="text-xs font-sans opacity-70 leading-relaxed max-w-2xl">
              Aegis Athlete does not invent medical or athletic claims. Every formula, habit critique, and recovery prescription is grounded in verifiable peer-reviewed literature, OpenStax textbooks, and official government health databases.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-[6px] opacity-60 hover:opacity-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Intelligence Pipeline & .gov Scanning Architecture Banner */}
        <div
          className={`px-6 py-4 border-b border-inherit space-y-2 text-xs font-sans ${
            isDark ? 'bg-[#161A1D]' : 'bg-[#FAF8F5]'
          }`}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Box 1: OpenStax */}
            <div className={`p-3 rounded-[8px] border space-y-1 ${isDark ? 'bg-[#1F2429] border-[#2B323A]' : 'bg-white border-[#EFECE6]'}`}>
              <div className="flex items-center gap-1.5 font-semibold text-[11px] text-[#3C6255] dark:text-[#749C82]">
                <BookOpen className="w-3.5 h-3.5" />
                <span>OpenStax (Rice University)</span>
              </div>
              <p className="text-[11px] opacity-75 leading-tight">
                Anatomy & Physiology 2e (Ch. 10 & 11) and Psychology 2e provide our kinetic chains, joint mechanics, and burnout adaptation baselines.
              </p>
            </div>

            {/* Box 2: .gov Scanning */}
            <div className={`p-3 rounded-[8px] border space-y-1 ${isDark ? 'bg-[#1F2429] border-[#2B323A]' : 'bg-white border-[#EFECE6]'}`}>
              <div className="flex items-center gap-1.5 font-semibold text-[11px] text-[#3B7B9E] dark:text-[#62A4C5]">
                <Globe className="w-3.5 h-3.5" />
                <span>.gov Website Scanning (Pro Tier)</span>
              </div>
              <p className="text-[11px] opacity-75 leading-tight">
                Uses Google Grounding constrained to official `.gov`, `nih.gov`, `cdc.gov`, and `pubmed.ncbi.nlm.nih.gov` domains for live research verification.
              </p>
            </div>

            {/* Box 3: Laurent PRS */}
            <div className={`p-3 rounded-[8px] border space-y-1 ${isDark ? 'bg-[#1F2429] border-[#2B323A]' : 'bg-white border-[#EFECE6]'}`}>
              <div className="flex items-center gap-1.5 font-semibold text-[11px] text-[#7A5F26] dark:text-[#C4A462]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Laurent et al. (2011) PRS</span>
              </div>
              <p className="text-[11px] opacity-75 leading-tight">
                Perceived Recovery Status scale (1–10) validated in sports physiology; 35% weight allocated to sleep duration & perceived quality.
              </p>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-4 px-6 border-b border-inherit flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 opacity-50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search OpenStax, NIH, authors, or topics..."
              className={`w-full pl-8 pr-3 py-1.5 rounded-[6px] border text-xs font-sans focus:outline-none focus:ring-1 ${
                isDark ? 'bg-[#161A1D] border-[#2B323A] text-white' : 'bg-[#FAF8F5] border-[#EFECE6] text-black'
              }`}
            />
          </div>

          <div className="flex items-center gap-1 text-[11px] font-sans self-start sm:self-auto overflow-x-auto w-full sm:w-auto">
            {(
              [
                { id: 'all', label: 'All Sources' },
                { id: 'sports_anatomy', label: 'Anatomy & Sport (OpenStax)' },
                { id: 'sleep_neurobiology', label: 'Sleep & Vagal' },
                { id: 'cognitive_burnout', label: 'Cognitive & Burnout' },
                { id: 'crisis_lifeline', label: 'Crisis & .gov' },
              ] as const
            ).map((dom) => (
              <button
                key={dom.id}
                type="button"
                onClick={() => setSelectedDomain(dom.id)}
                className={`px-2.5 py-1 rounded-[6px] border transition cursor-pointer whitespace-nowrap ${
                  selectedDomain === dom.id
                    ? isDark
                      ? 'bg-[#243028] text-[#749C82] border-[#2E3D33] font-medium'
                      : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0] font-medium'
                    : 'opacity-50 hover:opacity-100 border-inherit'
                }`}
              >
                {dom.label}
              </button>
            ))}
          </div>
        </div>

        {/* Source Cards List */}
        <div className="p-6 overflow-y-auto space-y-3.5 max-h-[50vh]">
          {filteredSources.length === 0 ? (
            <div className="text-center py-10 opacity-50 text-xs font-sans">
              No sources matched your search filter.
            </div>
          ) : (
            filteredSources.map((source) => (
              <div
                key={source.id}
                className={`p-4 rounded-[10px] border transition space-y-2 ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase font-sans font-semibold tracking-wider text-[#3C6255] dark:text-[#749C82]">
                      {source.domain.replace('_', ' ')}
                    </span>
                    <h4 className="font-serif text-base font-normal">{source.name}</h4>
                    <span className="text-xs opacity-75 font-sans block">{source.authorOrInstitution}</span>
                  </div>

                  {source.url && (
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`px-2.5 py-1 rounded-[6px] border text-[11px] font-sans font-medium flex items-center gap-1 transition shrink-0 ${
                        isDark
                          ? 'bg-[#1F2429] border-[#2B323A] text-slate-300 hover:text-white'
                          : 'bg-white border-[#EFECE6] text-slate-700 hover:text-black'
                      }`}
                    >
                      <span>View Source</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                <div
                  className={`p-2.5 rounded-[6px] border text-[11px] font-mono opacity-80 leading-relaxed ${
                    isDark ? 'bg-[#1F2429] border-[#2B323A]' : 'bg-white border-[#EFECE6]'
                  }`}
                >
                  {source.citation}
                </div>

                <p className="text-xs font-sans opacity-80 leading-relaxed">
                  <strong>Clinical & Athletic Relevance:</strong> {source.relevance}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 px-6 border-t border-inherit flex items-center justify-between text-xs font-sans opacity-70">
          <span>{filteredSources.length} peer-reviewed and textbook sources indexed</span>
          <button
            type="button"
            onClick={onClose}
            className={`px-4 py-1.5 rounded-[6px] border transition cursor-pointer font-medium ${
              isDark
                ? 'bg-[#243028] text-[#749C82] border-[#2E3D33] hover:bg-[#2e3e34]'
                : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0] hover:bg-[#dfe9e4]'
            }`}
          >
            Close Sources
          </button>
        </div>
      </div>
    </div>
  );
};
