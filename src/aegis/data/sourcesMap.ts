// @ts-nocheck
import { ScientificSource, StressCategory } from '../types';

export const DOMAIN_SOURCES_MAP: Record<StressCategory, ScientificSource[]> = {
  happy_flourishing: [
    {
      id: 'src-flow-01',
      name: 'Flow State & Optimal Neurocognitive Function',
      authorOrInstitution: 'Mihaly Csikszentmihalyi, Claremont Graduate University',
      domain: 'positive_psychology',
      citation: 'Csikszentmihalyi, M. (1990). Flow: The Psychology of Optimal Experience. Harper & Row.',
      relevance: 'Validates that you are in high autotelic alignment. Dopamine, norepinephrine, and anandamide synchronize to enable high performance without subjective strain.',
      url: 'https://en.wikipedia.org/wiki/Flow_(psychology)',
    },
    {
      id: 'src-broaden-02',
      name: 'Broaden-and-Build Neurobiology of Positive Affect',
      authorOrInstitution: 'Dr. Barbara Fredrickson, University of North Carolina',
      domain: 'positive_psychology',
      citation: 'Fredrickson, B. L. (2004). The broaden-and-build theory of positive emotions. Philos Trans R Soc Lond B Biol Sci, 359(1449), 1367–1377.',
      relevance: 'Demonstrates that genuine positive emotional states broaden cognitive peripheral awareness and build durable physical and social resilience reserves.',
      url: 'https://pubmed.ncbi.nlm.nih.gov/15347528/',
    },
    {
      id: 'src-endo-03',
      name: 'Zone 2 Mitochondrial Biogenesis & Endorphin Potentiation',
      authorOrInstitution: 'Dr. Iñigo San Millán, University of Colorado School of Medicine',
      domain: 'sports_anatomy',
      citation: 'San-Millán, I. & Brooks, G.A. (2018). Assessment of Metabolic Flexibility and Mitochondrial Health in Elite Athletes. Sports Medicine, 48(5), 1181–1193.',
      relevance: 'Highlights that positive energy states optimize lactate clearance and mitochondrial oxidative phosphorylation for sustained mental and physical stamina.',
    },
  ],

  crisis_suicidal: [
    {
      id: 'src-988-lifeline',
      name: '988 Suicide & Crisis Lifeline',
      authorOrInstitution: 'U.S. Substance Abuse and Mental Health Services Administration (SAMHSA)',
      domain: 'crisis_lifeline',
      citation: 'National Suicide Prevention Lifeline Protocol, 42 U.S.C. 290bb-36c.',
      relevance: 'Immediate, 24/7 free and confidential support for people in suicidal crisis or emotional distress. Call or text 988 anytime.',
      url: 'tel:988',
      isEmergencyHotline: true,
    },
    {
      id: 'src-ctl-741741',
      name: 'Crisis Text Line (Free 24/7 SMS)',
      authorOrInstitution: 'Crisis Text Line / American Foundation for Suicide Prevention',
      domain: 'crisis_lifeline',
      citation: 'Crisis Text Line Telehealth Intervention Efficacy Studies (2020).',
      relevance: 'Free, confidential crisis counseling via text message. Text HOME to 741741 to connect with a compassionate crisis counselor within minutes.',
      url: 'sms:741741?body=HOME',
      isEmergencyHotline: true,
    },
    {
      id: 'src-trevor-01',
      name: 'The Trevor Project Lifeline',
      authorOrInstitution: 'The Trevor Project (LGBTQ+ Youth Crisis Support)',
      domain: 'crisis_lifeline',
      citation: 'Trevor Project National Survey on LGBTQ Youth Mental Health (2023).',
      relevance: '24/7 free and confidential crisis intervention and suicide prevention lifeline. Call 1-866-488-7386 or text START to 678-678.',
      url: 'tel:18664887386',
      isEmergencyHotline: true,
    },
    {
      id: 'src-iasp-intl',
      name: 'International Association for Suicide Prevention (IASP)',
      authorOrInstitution: 'IASP & Befrienders Worldwide',
      domain: 'crisis_lifeline',
      citation: 'World Health Organization (WHO) Mental Health Action Plan 2013–2030.',
      relevance: 'Global verified helpline directory linking crisis centers across 130+ nations.',
      url: 'https://findahelpline.com',
      isEmergencyHotline: true,
    },
  ],

  relationship_breakup: [
    {
      id: 'src-heartbreak-neuro',
      name: 'Neurobiology of Romantic Rejection & Social Pain',
      authorOrInstitution: 'Dr. Helen Fisher & Dr. Lucy Brown, Albert Einstein College of Medicine',
      domain: 'relationship_grief',
      citation: 'Fisher, H. E. et al. (2010). Reward, Addiction, and Emotion Regulation Systems Associated With Rejection in Love. Journal of Neurophysiology, 104(1), 51–60.',
      relevance: 'fMRI brain imaging proves that romantic rejection and heartbreak stimulate the secondary somatosensory cortex and dorsal anterior cingulate cortex—the exact same neural pathways that register physical pain. You are experiencing real, biological trauma.',
      url: 'https://pubmed.ncbi.nlm.nih.gov/20445032/',
    },
    {
      id: 'src-neff-compassion',
      name: 'Mindful Self-Compassion in Acute Relational Distress',
      authorOrInstitution: 'Dr. Kristin Neff, University of Texas at Austin',
      domain: 'relationship_grief',
      citation: 'Neff, K. D. (2003). Self-Compassion: An Alternative Conceptualization of a Healthy Attitude Toward Oneself. Self and Identity, 2(2), 85–101.',
      relevance: 'Replaces self-blame with common humanity. Reminds you that heartbreak is a universal human vulnerability, and self-kindness significantly lowers systemic cortisol.',
    },
    {
      id: 'src-vagal-heartbreak',
      name: 'Parasympathetic Vagal Down-Regulation Protocol',
      authorOrInstitution: 'Stanford Center for Neurobiology (Huberman Lab)',
      domain: 'sleep_neurobiology',
      citation: 'Balban, M. Y. et al. (2023). Brief structured respiration practices enhance mood and reduce physiological arousal. Cell Reports Medicine, 4(1), 100895.',
      relevance: 'The physiological sigh (two inhales + extended exhale) actively offsets the sympathetic tachypnea and physical chest tightness caused by acute grief.',
    },
  ],

  work_burnout: [
    {
      id: 'src-newport-cognitive',
      name: 'Attention Residue & Cognitive Friction in Knowledge Work',
      authorOrInstitution: 'Dr. Cal Newport, Georgetown University / Sophie Leroy, Univ of Washington',
      domain: 'cognitive_burnout',
      citation: 'Leroy, S. (2009). Why is it so hard to do my work? The challenge of attention residue. Organizational Behavior and Human Decision Processes, 109(2), 168–181.',
      relevance: 'Shows that rapidly switching between emails, Slack messages, and project tasks leaves persistent cognitive residue that drains executive prefrontal networks even when sitting still.',
    },
    {
      id: 'src-glymphatic-01',
      name: 'Glymphatic Brain Waste Clearance & Slow-Wave Sleep',
      authorOrInstitution: 'Dr. Maiken Nedergaard, University of Rochester Medical Center',
      domain: 'sleep_neurobiology',
      citation: 'Xie, L. et al. (2013). Sleep Drives Metabolite Clearance from the Adult Brain. Science, 342(6156), 373–377.',
      relevance: 'Demonstrates that the brain clears neurotoxic metabolic waste (including beta-amyloid) during Stage 3 Slow-Wave Sleep, which is cut off when work stress prevents adequate rest.',
    },
    {
      id: 'src-kleitman-cycles',
      name: 'Basic Rest-Activity Cycle (BRAC) & Ultradian Rhythms',
      authorOrInstitution: 'Nathaniel Kleitman, University of Chicago',
      domain: 'cognitive_burnout',
      citation: 'Kleitman, N. (1982). Basic rest-activity cycle—22 years later. Sleep, 5(4), 311–317.',
      relevance: 'Human cognitive focus operates in 90-minute ultradian cycles. Pushing past 90 minutes without a biological break leads to exponentially diminishing returns and burnout.',
    },
  ],

  academic_pressure: [
    {
      id: 'src-acad-01',
      name: 'Executive Function Depletion & Memory Consolidation',
      authorOrInstitution: 'Harvard Division of Sleep Medicine',
      domain: 'cognitive_burnout',
      citation: 'Stickgold, R. (2005). Sleep-dependent memory consolidation. Nature, 437(7063), 1272–1278.',
      relevance: 'Late-night cramming sacrifices REM sleep, which reduces factual recall and conceptual reasoning by up to 30%. Sleep is where memory is chemically etched into synapses.',
    },
    {
      id: 'src-pomodoro-focus',
      name: 'Visuomotor Ciliary Relaxation & Pomodoro Pacing',
      authorOrInstitution: 'Dr. Andrew Huberman, Stanford Neurobiology',
      domain: 'cognitive_burnout',
      citation: 'Huberman Lab Neuroplasticity & Visual System Studies (2021).',
      relevance: 'Fixating on screens creates focal sympathetic tension. Looking at a wide horizon for 5 minutes relaxes the ciliary muscle and instantly lowers autonomic arousal.',
    },
  ],

  athletic_overtraining: [
    {
      id: 'src-rice-anatomy',
      name: 'Muscular System Structure & Functional Kinetics',
      authorOrInstitution: 'Rice University OpenStax Anatomy and Physiology 2e (Chapter 11)',
      domain: 'sports_anatomy',
      citation: 'Betts, J. G. et al. (2022). Anatomy and Physiology 2e. OpenStax, Rice University. Chapter 11: Muscular System.',
      relevance: 'The foundational anatomy textbook for collegiate kinesiology. Provides anatomical origin, insertion, and recovery kinetics for all 11 major muscle groups in plain English.',
    },
    {
      id: 'src-acwr-gabbett',
      name: 'The Training—Injury Prevention Paradox (ACWR)',
      authorOrInstitution: 'Dr. Tim Gabbett, Gabbett Science / British Journal of Sports Medicine',
      domain: 'sports_anatomy',
      citation: 'Gabbett, T. J. (2016). The training—injury prevention paradox: should athletes be training smarter and harder? Br J Sports Med, 50(5), 273–280.',
      relevance: 'Acute:Chronic Workload Ratio (ACWR) proves that fatigue spikes exceed chronic conditioning, multiplying injury and overreaching risk. Keeping ratio between 0.8–1.3 is optimal.',
    },
    {
      id: 'src-ots-consensus',
      name: 'European College of Sport Science & ACSM Overtraining Consensus',
      authorOrInstitution: 'Meeusen et al., ECSS & ACSM Joint Statement',
      domain: 'sports_anatomy',
      citation: 'Meeusen, R. et al. (2013). Prevention, diagnosis, and treatment of the overtraining syndrome: joint consensus statement. Med Sci Sports Exerc, 45(1), 186–205.',
      relevance: 'Proves that non-functional overreaching begins with neuroendocrine and psychological mood disturbances before measurable muscular breakdown occurs.',
    },
  ],

  general_strain: [
    {
      id: 'src-sigh-general',
      name: 'Physiological Sigh Breathing Protocol for Autonomic Tone',
      authorOrInstitution: 'Stanford University School of Medicine (Cell Reports, 2023)',
      domain: 'sleep_neurobiology',
      citation: 'Balban, M. Y. et al. (2023). Brief structured respiration practices enhance mood and reduce physiological arousal. Cell Reports Medicine, 4(1), 100895.',
      relevance: 'Rapid vagal nerve stimulation that immediately offloads CO2 and shifts nervous system from fight-or-flight to rest-and-digest.',
    },
    {
      id: 'src-sleep-temp',
      name: 'Thermoregulation & Circadian Sleep Architecture',
      authorOrInstitution: 'National Sleep Foundation & Walker Lab, UC Berkeley',
      domain: 'sleep_neurobiology',
      citation: 'Walker, M. (2017). Why We Sleep: Unlocking the Power of Sleep and Dreams. Scribner.',
      relevance: 'A core body temperature reduction of 2–3°F is required to initiate Slow-Wave Sleep (Deep Sleep). Bedroom temperature between 65–68°F accelerates sleep onset.',
    },
  ],
};

export function getSourcesForStressCategory(category: StressCategory): ScientificSource[] {
  return DOMAIN_SOURCES_MAP[category] || DOMAIN_SOURCES_MAP.general_strain;
}
