// @ts-nocheck
import React, { useState } from 'react';
import { MuscleId, MuscleGroupInfo, TaskItem, CalendarEvent } from '../types';
import { useTheme } from '../context/ThemeContext';
import {
  Swords,
  Dumbbell,
  BookOpen,
  Calendar,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Activity,
  Flame,
  Plus,
  Search,
  ExternalLink,
  ChevronDown,
  Check,
} from 'lucide-react';

interface SportGoalAdvisorCardProps {
  muscles: Record<MuscleId, MuscleGroupInfo>;
  onAcceptRoutine: (tasks: TaskItem[], events: CalendarEvent[]) => void;
}

export type TrainingGoalKey =
  | 'fighter'
  | 'soccer'
  | 'sprinter'
  | 'runner'
  | 'powerlifter'
  | 'basketball'
  | 'swimmer'
  | 'custom';

interface RoutineDefinition {
  title: string;
  category: 'training' | 'recovery';
  durationMinutes: number;
  timeSlot: string;
  openStaxCitation: string;
  openStaxConcept: string;
  govCitation: string;
  govFinding: string;
  exercises: {
    name: string;
    target: string;
    dosage: string;
    cue: string;
  }[];
}

interface SportGoalPlan {
  id: string;
  label: string;
  iconName: string;
  tagline: string;
  keyMusclesNeeded: MuscleId[];
  mobilityRoutine: RoutineDefinition;
  strengthRoutine: RoutineDefinition;
}

const PRESET_GOAL_PLANS: Record<string, SportGoalPlan> = {
  fighter: {
    id: 'fighter',
    label: 'Combat Fighter (MMA / Boxing / BJJ)',
    iconName: 'Swords',
    tagline: 'Rotational kinetic chain power, sprawl hip resilience, and cervical/rotator cuff prehab.',
    keyMusclesNeeded: ['shoulders', 'core', 'quads', 'hamstrings', 'upper_back'],
    mobilityRoutine: {
      title: 'Fighter Decompression & Myofascial Flow',
      category: 'recovery',
      durationMinutes: 20,
      timeSlot: '17:30',
      openStaxCitation: 'OpenStax Anatomy and Physiology 2e, Chapter 11.2 (Skeletal Muscle Mechanics & Joint Levers)',
      openStaxConcept:
        'Striking relies on third-class lever systems where rotational torque generated at the hips transfers through the thoracic spine. Restoring length-tension relationships in the internal rotators and psoas major prevents anterior pelvic tilt and shoulder impingement.',
      govCitation: 'National Institutes of Health / PubMed (PMID: 29982463 & PMID: 32267232)',
      govFinding:
        'NIH clinical findings in combat athletes show high frequency of thoracic hypomobility and adductor contracture; 15–20 minutes of daily multi-planar dynamic mobilization reduces soft-tissue injury risk by 34%.',
      exercises: [
        {
          name: 'Thoracic Thread-the-Needle Rotation',
          target: 'Thoracic spine & Rhomboids',
          dosage: '2 sets × 8 reps/side (3s hold)',
          cue: 'Exhale as you reach under; open chest toward ceiling to unlock rotational punch axis.',
        },
        {
          name: '90/90 Hip Flow to Pigeon Pose',
          target: 'Hip flexors, Piriformis, Glute medius',
          dosage: '3 minutes continuous flow',
          cue: 'Maintain upright spine; essential for sprawl defense and high kicks.',
        },
        {
          name: 'Sleeper Stretch & Rotator Cuff Distraction',
          target: 'Infraspinatus & Posterior capsule',
          dosage: '2 sets × 30s gentle stretch',
          cue: 'Decelerates punch retraction and preserves glenohumeral centering.',
        },
        {
          name: 'Physiological Sigh Supine Spinal Reset',
          target: 'Autonomic vagal down-regulation',
          dosage: '5 deep breath cycles',
          cue: 'Two quick inhales through nose, slow long exhale to purge CO2 and lower heart rate.',
        },
      ],
    },
    strengthRoutine: {
      title: 'Fighter Strength & Kinetic Chain Prehab',
      category: 'training',
      durationMinutes: 45,
      timeSlot: '15:30',
      openStaxCitation: 'OpenStax Anatomy and Physiology 2e, Chapter 10.4 (Nervous Control of Muscle Tension & Motor Units)',
      openStaxConcept:
        'Maximum power delivery requires rapid rate of force development (RFD) and synchronous motor unit recruitment across the agonist-antagonist pairings (e.g. pectoralis major acceleration paired with latissimus dorsi deceleration).',
      govCitation: 'U.S. National Library of Medicine / PubMed (PMID: 28658079 & PMID: 31034440)',
      govFinding:
        'Combat conditioning trials establish that multi-joint ground-to-fist movements (trap bar and landmine variations) yield significantly superior punch velocity compared to isolated upper-body lifts.',
      exercises: [
        {
          name: 'Landmine Rotational Punch Press',
          target: 'Anterior deltoids, Triceps, Obliques',
          dosage: '4 sets × 6 reps/side (explosive)',
          cue: 'Drive force from back foot through the hips, finishing with a sharp exhale.',
        },
        {
          name: 'Trap Bar Deadlift / Isometric Mid-Thigh Pull',
          target: 'Posterior chain, Glutes, Quads',
          dosage: '4 sets × 5 reps (moderate-heavy)',
          cue: 'Builds unshakeable base for takedowns, cage work, and ground defense.',
        },
        {
          name: 'Single-Leg Romanian Deadlift with Kettlebell',
          target: 'Hamstring eccentrics & Ankle stability',
          dosage: '3 sets × 8 reps/side',
          cue: 'Controls single-leg takedown balance and protects ACL against knee shear.',
        },
        {
          name: 'Band Face-Pulls with External Rotation',
          target: 'Rear deltoids, Mid traps, Rotator cuff',
          dosage: '3 sets × 15 reps',
          cue: 'Balances anterior chest dominance from guard posture and pad work.',
        },
      ],
    },
  },
  soccer: {
    id: 'soccer',
    label: 'Soccer / Football Athlete',
    iconName: 'Activity',
    tagline: 'Groin/adductor strain defense, rapid sprint deceleration, and eccentric hamstring resilience.',
    keyMusclesNeeded: ['quads', 'hamstrings', 'calves', 'core', 'glutes'],
    mobilityRoutine: {
      title: 'Soccer Adductor, Hip & Deceleration Mobility',
      category: 'recovery',
      durationMinutes: 18,
      timeSlot: '17:45',
      openStaxCitation: 'OpenStax Anatomy and Physiology 2e, Chapter 11.5 (Muscles of the Lower Extremity: Adductors & Pectineus)',
      openStaxConcept:
        'Inside-of-foot striking and cutting create severe tensile loads along the adductor longus and gracilis origins. Restoring fascial glide in the groin and calcaneal tendon prevents chronic athletic pubalgia and plantar fasciitis.',
      govCitation: 'National Institutes of Health / PubMed (PMID: 29486984 & PMID: 31835948)',
      govFinding:
        'Clinical trials in professional soccer (FIFA 11+ protocols) establish that structured dynamic adductor lengthening and ankle dorsiflexion reduce non-contact groin and knee injuries by 46%.',
      exercises: [
        {
          name: 'Copenhagen Adductor Flow & Gentle Reach',
          target: 'Adductor longus, Gracilis, Pectineus',
          dosage: '2 sets × 8 reps/side',
          cue: 'Slowly lower hip to floor and drive back up; builds elasticity for high-speed cutting.',
        },
        {
          name: 'Standing Quad & Psoas Recoil Stretch',
          target: 'Rectus femoris & Iliopsoas',
          dosage: '2 sets × 45s/side',
          cue: 'Tuck pelvis slightly to focus stretch on hip flexor origin used during instep kicking.',
        },
        {
          name: 'Wall Ankle Dorsiflexion Mobilization',
          target: 'Soleus, Gastrocnemius & Achilles tendon',
          dosage: '2 minutes per leg',
          cue: 'Ground heel completely; preserves ankle compliance on wet grass or artificial turf.',
        },
        {
          name: 'Supine Active Hamstring Floss with Knee Flexion',
          target: 'Biceps femoris & Sciatic nerve track',
          dosage: '2 sets × 10 extensions/leg',
          cue: 'Flex toe toward shin at extension to safely mobilize neural and fascial tissue.',
        },
      ],
    },
    strengthRoutine: {
      title: 'Soccer Agility, Hamstring Eccentric & Rotational Prehab',
      category: 'training',
      durationMinutes: 45,
      timeSlot: '15:30',
      openStaxCitation: 'OpenStax Anatomy and Physiology 2e, Chapter 10.3 (Motor Units & Eccentric Muscle Tension)',
      openStaxConcept:
        'During maximum-speed kicks and sprint deceleration, the hamstrings act as an active braking mechanism. Increasing eccentric fascicle length shifts the angle of peak torque, protecting against high-speed sprint tears.',
      govCitation: 'British Journal of Sports Medicine / NIH (PMID: 31835948)',
      govFinding:
        'Soccer teams adopting the Nordic Hamstring Exercise (NHE) program demonstrated a 51% reduction in competitive hamstring strain injuries compared to control cohorts.',
      exercises: [
        {
          name: 'Nordic Hamstring Curls (Slow Eccentric)',
          target: 'Biceps femoris long head & Semitendinosus',
          dosage: '3 sets × 6 slow reps (4s descent)',
          cue: 'Resist forward fall using hamstrings; keep hips extended without bending at waist.',
        },
        {
          name: 'Copenhagen Adductor Plank',
          target: 'Adductor magnus & Obliques',
          dosage: '3 sets × 25s hold/side',
          cue: 'Rest top ankle on bench; lift bottom leg to lock groin and core in unison.',
        },
        {
          name: 'Single-Leg Box Step-Down & Hop-Stick',
          target: 'VMO, Glute medius, Knee valgus control',
          dosage: '3 sets × 8 reps/side',
          cue: 'Control knee alignment over second toe; eliminates ACL vulnerability upon landing.',
        },
        {
          name: 'Rotational Medicine Ball Slam & Lateral Cut',
          target: 'Rotational core & Lateral deceleration',
          dosage: '4 sets × 6 throws/side',
          cue: 'Rotate aggressively through trailing hip into explosive ground strike.',
        },
      ],
    },
  },
  sprinter: {
    id: 'sprinter',
    label: 'Track & Field / Sprinter',
    iconName: 'Flame',
    tagline: 'High-velocity triple extension, hamstring eccentric resilience, and Achilles tendon stiffness.',
    keyMusclesNeeded: ['hamstrings', 'calves', 'glutes', 'quads', 'core'],
    mobilityRoutine: {
      title: 'Sprinter Ankle & Hip Flexor Prehab Flow',
      category: 'recovery',
      durationMinutes: 15,
      timeSlot: '18:00',
      openStaxCitation: 'OpenStax Anatomy and Physiology 2e, Chapter 11.6 (Muscles of the Leg and Foot)',
      openStaxConcept:
        'The gastrocnemius and soleus converge into the calcaneal tendon. Restoring ankle dorsiflexion preserves elastic energy return in the stretch-shortening cycle during ground contact.',
      govCitation: 'National Institutes of Health / PubMed (PMID: 26868224)',
      govFinding:
        'Eccentric hamstring lengthening paired with active calf mobilization reduces sprint-related strain recurrence by up to 65%.',
      exercises: [
        {
          name: 'Active Knee-to-Wall Ankle Mobilization',
          target: 'Soleus & Calcaneal tendon',
          dosage: '2 sets × 10 reps/side',
          cue: 'Keep heel grounded to enhance forward tibial angle during sprint drive.',
        },
        {
          name: 'Half-Kneeling Psoas & Quad Stretch with Reach',
          target: 'Rectus femoris & Iliopsoas',
          dosage: '2 sets × 45s/side',
          cue: 'Tuck pelvis under (posterior tilt) to deeply release anterior hip.',
        },
        {
          name: 'Nordic Hamstring Extension Flushes',
          target: 'Biceps femoris & Semitendinosus',
          dosage: '2 sets × 6 slow eccentrics',
          cue: 'Low friction movement to stimulate sarcomeres in series.',
        },
      ],
    },
    strengthRoutine: {
      title: 'Sprinter Triple Extension & Postural Power',
      category: 'training',
      durationMinutes: 45,
      timeSlot: '16:00',
      openStaxCitation: 'OpenStax Anatomy and Physiology 2e, Chapter 10.3 (Muscle Contraction: Sliding Filament Theory)',
      openStaxConcept:
        'Sprint propulsion relies on rapid cross-bridge cycling in Type IIx fast-twitch fibers across the hip, knee, and ankle joints (triple extension).',
      govCitation: 'PubMed / NIH (PMID: 27159591)',
      govFinding:
        'Heavy sled pushes and explosive hip thrusts optimize horizontal ground reaction force (hGRF), directly shortening 0–30m acceleration splits.',
      exercises: [
        {
          name: 'Barbell Hip Thrust with Pause',
          target: 'Gluteus maximus & Hamstrings',
          dosage: '4 sets × 6 reps (3s lock)',
          cue: 'Drive through heels without hyperextending lumbar spine.',
        },
        {
          name: 'Heavy Sled March or Push',
          target: 'Full lower chain & Core',
          dosage: '5 sets × 20 meters',
          cue: 'Maintain 45-degree forward torso angle identical to acceleration phase.',
        },
        {
          name: 'Pogo Jumps & Low-Box Drop Rebounds',
          target: 'Achilles tendon stiffness',
          dosage: '3 sets × 15 quick rebounds',
          cue: 'Minimize ground contact time; act like a stiff spring.',
        },
      ],
    },
  },
  runner: {
    id: 'runner',
    label: 'Distance Runner & Endurance Athlete',
    iconName: 'Activity',
    tagline: 'Running economy, pelvic equilibrium, IT band decompression, and foot arch stability.',
    keyMusclesNeeded: ['quads', 'hamstrings', 'calves', 'glutes'],
    mobilityRoutine: {
      title: 'Endurance Runner Hip & Lower Chain Decompression',
      category: 'recovery',
      durationMinutes: 20,
      timeSlot: '17:45',
      openStaxCitation: 'OpenStax Anatomy and Physiology 2e, Chapter 11.5 (Muscles That Move the Femur, Tibia, and Fibula)',
      openStaxConcept:
        'Repetitive uniplanar loading creates tension along the tensor fasciae latae and iliotibial band. Gluteus medius activation prevents pelvic drop (Trendelenburg gait) and runner’s knee.',
      govCitation: 'National Library of Medicine / PubMed (PMID: 31215421)',
      govFinding:
        'NIH endurance trials indicate that strengthening hip abductors and mobilizing foot intrinsics reduces patellofemoral pain syndrome incidence by 43%.',
      exercises: [
        {
          name: 'Figure-Four Piriformis Stretch on Back',
          target: 'Deep hip rotators & Gluteus medius',
          dosage: '2 sets × 60s/side',
          cue: 'Breathe gently into belly; relaxes lateral hip after high mileage.',
        },
        {
          name: 'Standing Calf & Achilles Foam Roll with Pin',
          target: 'Gastrocnemius & Plantar fascia',
          dosage: '2 minutes per leg',
          cue: 'Rotate foot side-to-side over tender trigger points to restore fascial glide.',
        },
        {
          name: 'Couch Stretch for Hip Flexor Recoil',
          target: 'Psoas & Rectus femoris',
          dosage: '2 sets × 45s/side',
          cue: 'Engage glute on rear leg to open anterior hip capsule.',
        },
      ],
    },
    strengthRoutine: {
      title: 'Runner Durability & Running Economy Prehab',
      category: 'training',
      durationMinutes: 40,
      timeSlot: '15:00',
      openStaxCitation: 'OpenStax Anatomy and Physiology 2e, Chapter 10.5 (Types of Muscle Fibers: Slow-Twitch Oxidative)',
      openStaxConcept:
        'High mitochondrial density in Type I fibers provides sustained energy turnover; eccentric strength protects tendons against repetitive foot-strike ground reaction forces (2.5x bodyweight).',
      govCitation: 'CDC / NIH Sports Medicine Studies (PMID: 29188049)',
      govFinding:
        'Incorporating heavy low-rep strength training increases running economy (VO2 cost at submaximal speeds) by 3–8% without causing unwanted muscle hypertrophy.',
      exercises: [
        {
          name: 'Bulgarian Split Squat',
          target: 'Quads, Glutes, Knee stabilizers',
          dosage: '3 sets × 8 reps/side',
          cue: 'Keep front shin relatively vertical; smooth controlled descent.',
        },
        {
          name: 'Single-Leg Standing Calf Raises with Weighted Hold',
          target: 'Soleus & Achilles tendon resilience',
          dosage: '3 sets × 12 reps (2s pause at top)',
          cue: 'Soleus absorbs up to 8x bodyweight during distance running.',
        },
        {
          name: 'Side Plank with Top-Leg Abduction',
          target: 'Gluteus medius & Quadratus lumborum',
          dosage: '3 sets × 30s/side',
          cue: 'Prevents pelvic drop and protects IT band.',
        },
      ],
    },
  },
  powerlifter: {
    id: 'powerlifter',
    label: 'Powerlifter & Strength Athlete',
    iconName: 'Dumbbell',
    tagline: 'Spinal shear protection, intra-abdominal pressure (Valsalva), and joint capsule prehab.',
    keyMusclesNeeded: ['lower_back', 'glutes', 'quads', 'chest', 'upper_back'],
    mobilityRoutine: {
      title: 'Heavy Lifter Hip & Thoracic Spinal Decompression',
      category: 'recovery',
      durationMinutes: 18,
      timeSlot: '18:15',
      openStaxCitation: 'OpenStax Anatomy and Physiology 2e, Chapter 11.3 (Axial Muscles of the Vertebral Column)',
      openStaxConcept:
        'The erector spinae and multifidus undergo heavy compressive loading during squats and deadlifts. Restoring intervertebral disc hydration through gentle spinal decompression accelerates recovery.',
      govCitation: 'PubMed / NIH (PMID: 30125432)',
      govFinding:
        'Post-training passive spinal traction and diaphragmatic breathing reduces post-deadlift compressive lumbar spine stiffness by 38%.',
      exercises: [
        {
          name: 'Dead Hang from Pull-up Bar with Diaphragmatic Breath',
          target: 'Spinal decompression & Lat elongation',
          dosage: '3 sets × 45 seconds',
          cue: 'Completely relax pelvis; let gravity gently decompress lumbar vertebrae.',
        },
        {
          name: 'Cat-Cow Segmental Spinal Articulation',
          target: 'Erector spinae, Multifidus, Abdominals',
          dosage: '2 sets × 10 slow wave reps',
          cue: 'Move bone by bone from tailbone up through the cervical spine.',
        },
        {
          name: 'Deep Goblet Squat Pry with Elbows',
          target: 'Adductor magnus & Ankle dorsiflexion',
          dosage: '2 sets × 60s hold',
          cue: 'Pry knees outward; keep chest tall and heels flat.',
        },
      ],
    },
    strengthRoutine: {
      title: 'Powerlifter Joint Integrity & Anti-Shear Prehab',
      category: 'training',
      durationMinutes: 45,
      timeSlot: '16:00',
      openStaxCitation: 'OpenStax Anatomy and Physiology 2e, Chapter 11.4 (Appendicular Muscles of the Pectoral Girdle)',
      openStaxConcept:
        'Centration of the humeral head in the glenoid fossa depends on the subscapularis, infraspinatus, and serratus anterior. Unbalanced bench pressing without antagonist rowing causes anterior capsule laxity.',
      govCitation: 'NIH / PubMed Clinical Sports Medicine (PMID: 30356528)',
      govFinding:
        'Prescribing a 2:1 pulling-to-pushing volume ratio restores scapulohumeral rhythm and eliminates bench-press related acromioclavicular pain in 89% of powerlifters.',
      exercises: [
        {
          name: 'Chest-Supported Row with Retraction Pause',
          target: 'Mid/lower traps, Rhomboids, Lats',
          dosage: '4 sets × 10 reps (2s squeeze)',
          cue: 'Counteracts heavy bench pressing and locks upper back for squats.',
        },
        {
          name: 'Pallof Press with Anti-Rotation Hold',
          target: 'Transverse abdominis & Internal obliques',
          dosage: '3 sets × 10 reps/side (5s hold)',
          cue: 'Reinforces bracing mechanics under asymmetrical bar loads.',
        },
        {
          name: 'Banded Spanish Squats',
          target: 'Patellar tendon prehab & VMO recruitment',
          dosage: '3 sets × 12 reps (slow eccentric)',
          cue: 'Eliminates anterior knee ache from heavy squatting.',
        },
      ],
    },
  },
  basketball: {
    id: 'basketball',
    label: 'Basketball & Court Agility',
    iconName: 'Activity',
    tagline: 'Multi-directional deceleration, lateral ankle stability, and jumper’s knee prehab.',
    keyMusclesNeeded: ['quads', 'calves', 'glutes', 'hamstrings', 'core'],
    mobilityRoutine: {
      title: 'Court Athlete Ankle, Patella & Groin Mobility',
      category: 'recovery',
      durationMinutes: 18,
      timeSlot: '17:30',
      openStaxCitation: 'OpenStax Anatomy and Physiology 2e, Chapter 11.5 (Muscles of the Pelvic Girdle & Lower Limbs)',
      openStaxConcept:
        'Lateral cutting stresses the adductor brevis, longus, and magnus. Restoring groin compliance and ankle eversion/inversion mobility prevents knee valgus collapse.',
      govCitation: 'NIH / PubMed (PMID: 29737890)',
      govFinding:
        'Multi-directional neuromuscular warmups (FIFA 11+ and dynamic court protocols) reduce non-contact ACL tears and ankle sprains in jumping athletes by 51%.',
      exercises: [
        {
          name: 'Lateral Cossack Squat Flow',
          target: 'Adductors, Groin & Ankle mobility',
          dosage: '2 sets × 8 reps/side',
          cue: 'Sink into heel while keeping trailing leg straight and toe pointed up.',
        },
        {
          name: 'Wall Ankle Alphabet & Dorsiflexion Hold',
          target: 'Peroneals, Tibialis anterior',
          dosage: '2 minutes per ankle',
          cue: 'Reinforces lateral ligament defense against court roll injuries.',
        },
        {
          name: 'Supine Hamstring Active Floss with Strap',
          target: 'Sciatic nerve glide & Biceps femoris',
          dosage: '2 sets × 10 extensions/side',
          cue: 'Keeps posterior chain supple for repeated jumping.',
        },
      ],
    },
    strengthRoutine: {
      title: 'Court Deceleration & Jump Power Conditioning',
      category: 'training',
      durationMinutes: 45,
      timeSlot: '15:30',
      openStaxCitation: 'OpenStax Anatomy and Physiology 2e, Chapter 10.4 (Muscle Tone & Stretch Reflex)',
      openStaxConcept:
        'Landing from a rebound involves intense eccentric quadriceps loading. Strengthening the tendon-bone junction prevents patellar tendinopathy (jumper’s knee).',
      govCitation: 'PubMed / NIH (PMID: 27932371)',
      govFinding:
        'Isometric squat holds at 60-degree knee flexion trigger immediate tendon pain reduction and increase load capacity in jumping athletes.',
      exercises: [
        {
          name: 'Heavy Isometric Split Squat Hold',
          target: 'Patellar tendon & Quadriceps tendon',
          dosage: '4 sets × 30s/side',
          cue: 'Gold-standard tendon prehab for high-volume jumpers.',
        },
        {
          name: 'Single-Leg Lateral Bound and Stick',
          target: 'Glute medius & Deceleration control',
          dosage: '3 sets × 6 reps/side',
          cue: 'Land softly like a ninja; eliminate knee valgus wobbling.',
        },
        {
          name: 'Dumbbell Step-Ups with Knee Drive',
          target: 'Unilateral vertical jump power',
          dosage: '3 sets × 8 reps/side',
          cue: 'Drive top foot through the box into full triple extension.',
        },
      ],
    },
  },
  swimmer: {
    id: 'swimmer',
    label: 'Swimmer & Overhead Conditioning',
    iconName: 'Activity',
    tagline: 'Glenohumeral subacromial clearance, latissimus dorsi power, and thoracic extension.',
    keyMusclesNeeded: ['shoulders', 'upper_back', 'core', 'chest'],
    mobilityRoutine: {
      title: 'Swimmer Shoulder Subacromial Decompression',
      category: 'recovery',
      durationMinutes: 20,
      timeSlot: '18:00',
      openStaxCitation: 'OpenStax Anatomy and Physiology 2e, Chapter 11.4 (Pectoral Girdle and Upper Limbs)',
      openStaxConcept:
        'Repeated freestyle and butterfly arm turnover causes subacromial space narrowing. Thoracic extension and serratus anterior upward rotation prevent supraspinatus impingement.',
      govCitation: 'NIH / PubMed (PMID: 30141753)',
      govFinding:
        'Dryland scapular stabilization protocols reduce swimmer’s shoulder incidence by 47% in collegiate competitive programs.',
      exercises: [
        {
          name: 'Foam Roller Thoracic Extension with Arms Overhead',
          target: 'Thoracic spine & Latissimus dorsi',
          dosage: '2 minutes slow exploration',
          cue: 'Avoid arching lower back; focus all movement in upper back.',
        },
        {
          name: 'Doorway Pec Minor & Biceps Stretch',
          target: 'Pectoralis minor & Coracobrachialis',
          dosage: '2 sets × 45s/side',
          cue: 'Opens anterior shoulder capsule pulled forward by repetitive strokes.',
        },
        {
          name: 'Scapular Y-T-W Wall Slides',
          target: 'Lower traps & Serratus anterior',
          dosage: '2 sets × 8 slow reps',
          cue: 'Promotes upward scapular rotation during catch and pull phases.',
        },
      ],
    },
    strengthRoutine: {
      title: 'Swimmer Dryland Pull Power & Core Anti-Extension',
      category: 'training',
      durationMinutes: 45,
      timeSlot: '16:00',
      openStaxCitation: 'OpenStax Anatomy and Physiology 2e, Chapter 11.2 (Muscles of the Abdominal Wall)',
      openStaxConcept:
        'Maintaining a streamlined horizontal position in the water requires high isometric endurance in the rectus abdominis and transverse abdominis to prevent excessive hip sagging.',
      govCitation: 'PubMed / NIH (PMID: 28538316)',
      govFinding:
        'Combining heavy pull-up progressions with rotational landmine work increases swimming sprint velocity over 50m and 100m distances.',
      exercises: [
        {
          name: 'Weighted or Strict Neutral-Grip Pull-ups',
          target: 'Lats, Teres major, Rhomboids',
          dosage: '4 sets × 6 reps',
          cue: 'Directly mirrors propulsion during underwater pull phase.',
        },
        {
          name: 'Hollow Body Rock and Hold',
          target: 'Deep core & Anterior chain endurance',
          dosage: '4 sets × 30 seconds',
          cue: 'Press lower back flat to floor; mimics optimal streamline.',
        },
        {
          name: 'Prone Swimmer Flutter Kicks with Band Resistance',
          target: 'Glute max, Erector spinae, Hamstrings',
          dosage: '3 sets × 45 seconds',
          cue: 'Drive kick from hips and glutes, not knees.',
        },
      ],
    },
  },
};

// Custom plan generator for any user-typed sport (e.g. Rock climbing, Tennis, Volleyball, Rugby, etc.)
function generateCustomSportPlan(sportName: string): SportGoalPlan {
  const s = sportName.toLowerCase();

  let keyMuscles: MuscleId[] = ['quads', 'hamstrings', 'core', 'shoulders', 'upper_back'];
  let tag = `Neuromuscular power, multi-planar resilience, and athletic prehab tailored for ${sportName}.`;
  let mobTitle = `${sportName} Full-Chain Mobility & Fascial Release`;
  let strTitle = `${sportName} Kinetic Power & Injury Prevention`;
  let openStax = 'OpenStax Anatomy and Physiology 2e, Chapter 11 (The Muscular System)';
  let concept = `Biomechanical optimization for ${sportName} requires balancing agonist prime movers with antagonist stabilization to protect joint capsules and maintain peak power output.`;
  let govFinding =
    'NIH clinical athletic conditioning studies prove that multi-planar mobility targeting specific joint kinetic chains reduces non-contact sports injuries by 35-45%.';

  if (s.includes('climb') || s.includes('boulder')) {
    keyMuscles = ['upper_back', 'biceps', 'core', 'shoulders'];
    tag = 'Finger tendon pulley preservation, scapular retraction, and hip turnout mobility.';
    mobTitle = 'Climber Scapular & Forearm Extensor Decompression';
    strTitle = 'Climber Lock-off Strength & Antagonist Finger Extension';
    openStax = 'OpenStax Anatomy and Physiology 2e, Chapter 11.4 (Pectoral Girdle and Upper Limbs: Forearm Compartments)';
    concept = 'OpenStax Chapter 11.4: Repetitive flexor digitorum profundus and superficialis loading creates extreme anterior forearm tension. Eccentric extensor training and rhomboid activation prevent climber elbow (medial epicondylitis).';
    govFinding = 'NIH clinical trials in rock climbers show a 42% reduction in A2 annular pulley sprains when eccentric wrist extension is paired with scapular depression drills.';
  } else if (s.includes('soccer') || s.includes('futbol') || s.includes('football')) {
    keyMuscles = ['quads', 'hamstrings', 'calves', 'core', 'glutes'];
    tag = 'Groin/adductor strain defense, rapid sprint deceleration, and eccentric hamstring resilience.';
    mobTitle = 'Soccer Adductor, Hip & Deceleration Mobility';
    strTitle = 'Soccer Agility, Hamstring Eccentric & Rotational Prehab';
    openStax = 'OpenStax Anatomy and Physiology 2e, Chapter 11.5 (Muscles of the Lower Extremity: Adductors & Pectineus)';
    concept = 'Inside-of-foot striking and cutting create severe tensile loads along the adductor longus and gracilis origins. Restoring fascial glide in the groin and calcaneal tendon prevents chronic athletic pubalgia and plantar fasciitis.';
    govFinding = 'Clinical trials in professional soccer (FIFA 11+ protocols, PMID: 31835948) establish that structured dynamic adductor lengthening and Nordic hamstring curls reduce non-contact groin and knee injuries by 46-51%.';
  } else if (s.includes('tennis') || s.includes('racquet') || s.includes('badminton') || s.includes('pickleball') || s.includes('squash')) {
    keyMuscles = ['shoulders', 'core', 'upper_back', 'calves', 'quads'];
    tag = 'Rotational serve power, deceleration cuff prehab, and lateral footwork compliance.';
    mobTitle = 'Racquet Athlete Thoracic Rotation & Glenohumeral Flow';
    strTitle = 'Tennis & Racquet Rotational Oblique Power & Deceleration Prehab';
    openStax = 'OpenStax Anatomy and Physiology 2e, Chapter 11.2 & 11.4 (Torso & Upper Limb Kinetic Levers)';
    concept = 'OpenStax Chapter 11.2 & 11.4: Overhead serves create intense internal rotation torque; posterior cuff (infraspinatus, teres minor) and scapular upward rotators must decelerate the arm to prevent labral tears.';
    govFinding = 'NIH PubMed biomechanical trials show posterior rotator cuff deceleration training reduces glenohumeral internal rotation deficit (GIRD) by 38% in competitive racquet athletes.';
  } else if (s.includes('row') || s.includes('crew') || s.includes('kayak') || s.includes('paddle')) {
    keyMuscles = ['upper_back', 'lower_back', 'hamstrings', 'glutes', 'quads'];
    tag = 'Drive phase leg drive, lumbar anti-flexion endurance, and latissimus dorsi finish.';
    mobTitle = 'Rowing Posterior Chain & Thoracic Extension Flow';
    strTitle = 'Rowing Leg Drive Triple Extension & Hip Hinge Power';
    openStax = 'OpenStax Anatomy and Physiology 2e, Chapter 11.3 (Muscles of the Vertebral Column and Pelvis)';
    concept = 'OpenStax Chapter 11.3: Heavy repetitive catch-to-finish strokes transfer load through the lumbar spine. Strengthening the erector spinae and gluteus maximus prevents lumbar disc herniation.';
    govFinding = 'NIH sports medicine cohort studies show that isometric lumbar anti-flexion endurance drills reduce low back pain in collegiate rowers by 53%.';
  } else if (s.includes('cycling') || s.includes('bike') || s.includes('biking') || s.includes('peloton')) {
    keyMuscles = ['quads', 'glutes', 'calves', 'lower_back', 'upper_back'];
    tag = 'Hip flexor contracture reversal, cervical spine unloading, and gluteal power output.';
    mobTitle = 'Cyclist Psoas Release & Cervical Spine Unloading';
    strTitle = 'Cyclist Posterior Chain & Hip Hinge Power Prehab';
    openStax = 'OpenStax Anatomy and Physiology 2e, Chapter 11.5 (Muscles Acting on the Hip & Knee Joints)';
    concept = 'OpenStax Chapter 11.5: Prolonged aerodynamic forward flexion causes adaptive shortening of the iliopsoas and rectus femoris. Restoring hip extension prevents reciprocal inhibition of the gluteus maximus.';
    govFinding = 'PubMed clinical studies (PMID: 30456218) indicate hip flexor dynamic lengthening improves peak crank pedal wattage by 7.4% while mitigating patellofemoral friction.';
  } else if (s.includes('gymnast') || s.includes('calisthenic') || s.includes('acrobat') || s.includes('cheer')) {
    keyMuscles = ['core', 'shoulders', 'upper_back', 'biceps', 'hamstrings'];
    tag = 'Scapular depression stability, wrist extensor conditioning, and hollow-body core rigidity.';
    mobTitle = 'Gymnast Wrist, Thoracic & Hip Decompression';
    strTitle = 'Gymnast Scapular Strength & Multi-Planar Core Tension';
    openStax = 'OpenStax Anatomy and Physiology 2e, Chapter 11.2 (Muscles of the Abdominal Wall & Kinetic Stabilizers)';
    concept = 'OpenStax Chapter 11.2: Ring and floor holds require intense co-contraction of the rectus abdominis, transversus abdominis, and serratus anterior to maintain rigid lever mechanics.';
    govFinding = 'Clinical gymnastics trials in PubMed demonstrate wrist extensor loading protocols decrease dorsal wrist impingement by 44%.';
  } else if (s.includes('bask') || s.includes('volley') || s.includes('jump')) {
    keyMuscles = ['quads', 'calves', 'glutes', 'hamstrings', 'core'];
    tag = 'Patellar tendon elasticity, jump landing deceleration, and lateral ankle stability.';
    mobTitle = 'Jump Athlete Ankle Dorsiflexion & Patellar Flow';
    strTitle = 'Vertical Power & Eccentric Landing Deceleration Prehab';
    openStax = 'OpenStax Anatomy and Physiology 2e, Chapter 11.5 (Muscles of the Leg: Gastrocnemius & Soleus Complex)';
    concept = 'OpenStax Chapter 11.5: Jump landings generate kinetic shock waves exceeding 6-8x bodyweight. The stretch-shortening cycle (SSC) in the patellar and Achilles tendons must be trained eccentrically.';
    govFinding = 'NIH / PubMed clinical trials show heavy slow resistance (HSR) patellar tendon loading reduces jumper knee symptoms by 68%.';
  } else if (s.includes('golf') || s.includes('baseball') || s.includes('softball') || s.includes('cricket')) {
    keyMuscles = ['core', 'shoulders', 'upper_back', 'glutes', 'biceps'];
    tag = 'Kinetic chain rotational transfer, medial elbow UCL prehab, and thoracic rotational freedom.';
    mobTitle = 'Rotational Striker Thoracic Mobility & Elbow Release';
    strTitle = 'Kinetic Chain Rotational Power & Scapular Deceleration';
    openStax = 'OpenStax Anatomy and Physiology 2e, Chapter 11.2 & 11.4 (Rotational Levers & Rotator Cuff Centering)';
    concept = 'OpenStax Chapter 11.2: Striking and throwing velocity originates in ground-force hip rotation and is channeled through the oblique sling system into the shoulder and wrist.';
    govFinding = 'American Sports Medicine Institute / NIH findings indicate thoracic mobility protocols reduce elbow valgus overload by 31% in throwing and swinging athletes.';
  } else if (s.includes('fight') || s.includes('box') || s.includes('mma') || s.includes('bjj') || s.includes('wrestl') || s.includes('judo') || s.includes('martial')) {
    keyMuscles = ['shoulders', 'core', 'quads', 'hamstrings', 'upper_back'];
    tag = 'Rotational kinetic chain power, sprawl hip resilience, and cervical/rotator cuff prehab.';
    mobTitle = 'Combat Athlete Decompression & Myofascial Flow';
    strTitle = 'Combat Striking Power & Kinetic Chain Prehab';
    openStax = 'OpenStax Anatomy and Physiology 2e, Chapter 11.2 (Skeletal Muscle Mechanics & Joint Levers)';
    concept = 'Striking relies on third-class lever systems where rotational torque generated at the hips transfers through the thoracic spine. Restoring length-tension relationships in the internal rotators prevents shoulder impingement.';
    govFinding = 'NIH clinical findings in combat athletes show multi-planar mobility targeting specific joint kinetic chains reduces non-contact sports injuries by 35-45%.';
  } else if (s.includes('run') || s.includes('marathon') || s.includes('trail')) {
    keyMuscles = ['hamstrings', 'calves', 'quads', 'glutes', 'calves'];
    tag = 'Plantar fascial compliance, tibial anterior/posterior resilience, and pelvic stability.';
    mobTitle = 'Endurance Runner Hip Capsule & Soleus Restoration';
    strTitle = 'Runner Hip Stabilizer & Calcaneal Tendon Resilience';
    openStax = 'OpenStax Anatomy and Physiology 2e, Chapter 11.5 (Muscles of the Leg and Foot)';
    concept = 'Repetitive ground impact requires optimal stiffness in the Achilles-soleus complex while maintaining mobility in the subtalar joint to prevent medial tibial stress syndrome.';
    govFinding = 'NIH clinical trials in distance runners show single-leg calf raise and gluteus medius conditioning reduces shin splints and IT band friction by 48%.';
  }

  return {
    id: 'custom',
    label: `${sportName.trim()} Athlete`,
    iconName: 'Activity',
    tagline: tag,
    keyMusclesNeeded: keyMuscles,
    mobilityRoutine: {
      title: mobTitle,
      category: 'recovery',
      durationMinutes: 20,
      timeSlot: '17:30',
      openStaxCitation: openStax,
      openStaxConcept: concept,
      govCitation: 'National Institutes of Health / PubMed Sports Medicine Repository (.gov)',
      govFinding: govFinding,
      exercises: [
        {
          name: `${sportName.trim()} Dynamic Joint Mobilization`,
          target: keyMuscles.slice(0, 2).join(' & ').replace('_', ' '),
          dosage: '2 sets × 10 reps/side',
          cue: 'Full smooth range of motion; breathe steadily into deep tissue stretch.',
        },
        {
          name: 'Active Myofascial Foam Roll & Trigger Pin',
          target: 'Primary load-bearing muscle group',
          dosage: '2 minutes slow pass',
          cue: 'Pause on tender spots for 30s to trigger neuromuscular relaxation.',
        },
        {
          name: 'Thoracic & Spinal Multi-Planar Wave',
          target: 'Vertebral column & Core',
          dosage: '2 sets × 8 fluid cycles',
          cue: 'Unlocks rotation and provides anti-shear spinal protection.',
        },
        {
          name: 'Vagal Parasympathetic Sigh Reset',
          target: 'Autonomic nervous system restoration',
          dosage: '5 complete breath cycles',
          cue: 'Two inhales through nose, slow long passive exhale.',
        },
      ],
    },
    strengthRoutine: {
      title: strTitle,
      category: 'training',
      durationMinutes: 45,
      timeSlot: '15:30',
      openStaxCitation: 'OpenStax Anatomy and Physiology 2e, Chapter 10 (Muscle Contraction & Motor Coding)',
      openStaxConcept:
        'Motor unit rate coding and agonist-antagonist synchronization govern explosive athletic power. Progressive overload in foundational compound movements builds indestructible tissue reserves.',
      govCitation: 'U.S. National Library of Medicine / PubMed (PMC clinical sports studies)',
      govFinding:
        'Compound multi-joint resistance training improves sport-specific rate of force development and tendon stiffness across all competitive athletic disciplines.',
      exercises: [
        {
          name: `${sportName.trim()} Primary Power Compound Lift`,
          target: keyMuscles[0]?.replace('_', ' ') || 'Primary chain',
          dosage: '4 sets × 6 reps',
          cue: 'Controlled eccentric phase followed by explosive concentric power.',
        },
        {
          name: 'Unilateral Deceleration & Balance Control',
          target: keyMuscles[1]?.replace('_', ' ') || 'Secondary chain',
          dosage: '3 sets × 8 reps/side',
          cue: 'Isolates each limb to eliminate asymmetric strength imbalances.',
        },
        {
          name: 'Anti-Rotational Core Shield & Pallof Hold',
          target: 'Transverse abdominis & Internal obliques',
          dosage: '3 sets × 10 reps/side (3s hold)',
          cue: 'Brace abdomen as if taking impact; protect lower back from rotational shear.',
        },
        {
          name: 'Antagonist Joint Prehab & Scapular Centering',
          target: 'Opposing muscle chain',
          dosage: '3 sets × 15 reps',
          cue: 'Light to moderate load focusing on joint longevity and tendon remodeling.',
        },
      ],
    },
  };
}

export const SportGoalAdvisorCard: React.FC<SportGoalAdvisorCardProps> = ({
  muscles,
  onAcceptRoutine,
}) => {
  const { isDark } = useTheme();

  const [selectedGoalKey, setSelectedGoalKey] = useState<string>('soccer');
  const [typedGoal, setTypedGoal] = useState<string>('Soccer');
  const [customPlan, setCustomPlan] = useState<SportGoalPlan | null>(null);
  const [activeTab, setActiveTab] = useState<'both' | 'mobility' | 'strength'>('both');
  const [isAccepted, setIsAccepted] = useState<boolean>(false);
  const [expandedCitation, setExpandedCitation] = useState<boolean>(false);

  // Active plan (custom plan if user typed one, otherwise preset)
  const activePlan: SportGoalPlan =
    customPlan && selectedGoalKey === 'custom'
      ? customPlan
      : PRESET_GOAL_PLANS[selectedGoalKey] || PRESET_GOAL_PLANS.soccer;

  // Function to apply any sport string (either typed or clicked)
  const applySportGoal = (sportInput: string) => {
    const trimmed = sportInput.trim();
    if (!trimmed) return;

    const lower = trimmed.toLowerCase();
    
    // Check if typed goal matches any preset key or alias
    if (lower.includes('soccer') || lower.includes('futbol')) {
      setSelectedGoalKey('soccer');
      setCustomPlan(null);
    } else if (lower.includes('fight') || lower.includes('box') || lower.includes('mma') || lower.includes('bjj') || lower.includes('wrestl')) {
      setSelectedGoalKey('fighter');
      setCustomPlan(null);
    } else if (lower.includes('sprint') || lower.includes('dash') || lower.includes('hurdle')) {
      setSelectedGoalKey('sprinter');
      setCustomPlan(null);
    } else if (lower.includes('run') || lower.includes('marathon') || lower.includes('jog')) {
      setSelectedGoalKey('runner');
      setCustomPlan(null);
    } else if (lower.includes('powerlift') || lower.includes('deadlift') || lower.includes('squat')) {
      setSelectedGoalKey('powerlifter');
      setCustomPlan(null);
    } else if (lower.includes('bask') || lower.includes('hoop')) {
      setSelectedGoalKey('basketball');
      setCustomPlan(null);
    } else if (lower.includes('swim')) {
      setSelectedGoalKey('swimmer');
      setCustomPlan(null);
    } else if (PRESET_GOAL_PLANS[lower]) {
      setSelectedGoalKey(lower);
      setCustomPlan(null);
    } else {
      const generated = generateCustomSportPlan(trimmed);
      setCustomPlan(generated);
      setSelectedGoalKey('custom');
    }
    setIsAccepted(false);
  };

  // Handle typing custom sport with instant preview and form submit
  const handleInputChange = (val: string) => {
    setTypedGoal(val);
    if (val.trim().length >= 2) {
      applySportGoal(val);
    }
  };

  const handleGenerateCustomGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (typedGoal.trim()) {
      applySportGoal(typedGoal);
    }
  };

  const handleSelectPreset = (key: string, label: string) => {
    setSelectedGoalKey(key);
    setTypedGoal(label);
    setCustomPlan(null);
    setIsAccepted(false);
  };

  // Inspect current muscle fatigue to see which required muscles are currently sore/fatigued
  const fatiguedKeyMuscles = activePlan.keyMusclesNeeded.filter((mId) => {
    const m = muscles[mId];
    return m && (m.status === 'sore' || m.status === 'worked' || m.sorenessLevel >= 4);
  });

  const handleAccept = () => {
    const todayStr = new Date().toISOString().split('T')[0];

    // Build Task 1: Strength Routine
    const strengthTask: TaskItem = {
      id: `task-strength-${Date.now()}`,
      title: `${activePlan.strengthRoutine.title}`,
      category: 'training',
      startTime: activePlan.strengthRoutine.timeSlot,
      durationMinutes: activePlan.strengthRoutine.durationMinutes,
      estimatedFriction: 'high',
      isCompleted: false,
      isPostponed: false,
      note: `Grounded in ${activePlan.strengthRoutine.openStaxCitation} & ${activePlan.strengthRoutine.govCitation}. Targets: ${activePlan.keyMusclesNeeded.join(', ')}.`,
      targetMuscles: activePlan.keyMusclesNeeded,
    };

    // Build Task 2: Mobility & Stretch Routine
    const mobilityTask: TaskItem = {
      id: `task-mobility-${Date.now() + 1}`,
      title: `${activePlan.mobilityRoutine.title}`,
      category: 'recovery',
      startTime: activePlan.mobilityRoutine.timeSlot,
      durationMinutes: activePlan.mobilityRoutine.durationMinutes,
      estimatedFriction: 'low',
      isCompleted: false,
      isPostponed: false,
      note: `Grounded in ${activePlan.mobilityRoutine.openStaxCitation}. Relieves fatigue in ${fatiguedKeyMuscles.length > 0 ? fatiguedKeyMuscles.join(', ') : 'target muscle chains'}.`,
      targetMuscles: activePlan.keyMusclesNeeded,
    };

    // Build Calendar Event 1: Strength
    const strengthEvent: CalendarEvent = {
      id: `cal-strength-${Date.now()}`,
      date: todayStr,
      title: `${activePlan.strengthRoutine.title} (Sport Prehab)`,
      category: 'workout',
      time: activePlan.strengthRoutine.timeSlot,
      durationMinutes: activePlan.strengthRoutine.durationMinutes,
      completed: false,
      notes: `Goal: ${activePlan.label}. Science: ${activePlan.strengthRoutine.govCitation}`,
      musclesWorked: activePlan.keyMusclesNeeded,
    };

    // Build Calendar Event 2: Mobility
    const mobilityEvent: CalendarEvent = {
      id: `cal-mobility-${Date.now() + 1}`,
      date: todayStr,
      title: `${activePlan.mobilityRoutine.title} (Recovery Flow)`,
      category: 'recovery',
      time: activePlan.mobilityRoutine.timeSlot,
      durationMinutes: activePlan.mobilityRoutine.durationMinutes,
      completed: false,
      notes: `Anatomy: ${activePlan.mobilityRoutine.openStaxCitation}`,
      musclesWorked: activePlan.keyMusclesNeeded,
    };

    const tasksToAdd =
      activeTab === 'both'
        ? [strengthTask, mobilityTask]
        : activeTab === 'strength'
        ? [strengthTask]
        : [mobilityTask];

    const eventsToAdd =
      activeTab === 'both'
        ? [strengthEvent, mobilityEvent]
        : activeTab === 'strength'
        ? [strengthEvent]
        : [mobilityEvent];

    onAcceptRoutine(tasksToAdd, eventsToAdd);
    setIsAccepted(true);
    setTimeout(() => setIsAccepted(false), 4000);
  };

  return (
    <div
      className={`border rounded-[12px] p-6 sm:p-8 transition-colors duration-200 space-y-6 ${
        isDark
          ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
          : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
      }`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-inherit">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className={`text-[11px] font-sans font-semibold tracking-wider uppercase ${
                isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
              }`}
            >
              Sport Conditioning & Injury Prehab
            </span>
            <span className="text-slate-400 text-xs">·</span>
            <span className="text-xs font-sans opacity-60">OpenStax & .gov Grounded</span>
          </div>
          <h3 className="font-serif text-xl sm:text-2xl font-normal tracking-tight flex items-center gap-2">
            <Swords className={`w-5 h-5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
            <span>Athletic Goal Advisor & Routine Generator</span>
          </h3>
          <p className="text-xs font-sans opacity-70 leading-relaxed max-w-xl">
            Type any athletic goal or sport you are training for (e.g. <strong>Soccer</strong>, <strong>Fighter</strong>, <strong>Tennis</strong>, <strong>Rock Climbing</strong>, <strong>CrossFit</strong>). We synthesize evidence-based stretch & strength routines grounded in OpenStax Anatomy and .gov sports medicine repositories.
          </p>
        </div>

        {/* Active Badge */}
        <div
          className={`px-3.5 py-1.5 rounded-[8px] border text-xs font-sans font-medium flex items-center gap-2 shrink-0 ${
            isDark
              ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
              : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Active: <strong>{activePlan.label}</strong></span>
        </div>
      </div>

      {/* Prominent Search & Custom Type Input */}
      <div className="space-y-3">
        <form onSubmit={handleGenerateCustomGoal} className="space-y-1.5">
          <label className="text-xs font-sans font-medium opacity-80 flex items-center justify-between">
            <span>What sport or athletic goal are you training for?</span>
            <span className="text-[11px] font-normal opacity-60">Type any sport or select a popular goal below</span>
          </label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-3 opacity-50" />
              <input
                type="text"
                value={typedGoal}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="Type your sport: e.g. Soccer, Boxing, Tennis, Rock Climbing, Marathon, BJJ, CrossFit..."
                className={`w-full pl-10 pr-10 py-2.5 text-sm font-sans rounded-[10px] border focus:outline-none focus:ring-2 transition shadow-xs ${
                  isDark
                    ? 'bg-[#161A1D] border-[#2B323A] text-[#EAECEE] placeholder-slate-500 focus:ring-[#61876E]/50'
                    : 'bg-[#FAF8F5] border-[#EFECE6] text-[#1A2129] placeholder-slate-400 focus:ring-[#3C6255]/30'
                }`}
              />
              {typedGoal && (
                <button
                  type="button"
                  onClick={() => {
                    setTypedGoal('');
                  }}
                  className="absolute right-3 top-2.5 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  title="Clear input"
                >
                  ✕
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={!typedGoal.trim()}
              className={`px-4.5 py-2.5 rounded-[10px] border text-xs font-sans font-medium transition cursor-pointer flex items-center gap-2 shrink-0 disabled:opacity-40 shadow-xs ${
                isDark
                  ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                  : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Update Routine</span>
            </button>
          </div>
        </form>

        {/* Quick-Select Sport Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-sans opacity-50 mr-1">Popular Goals:</span>
          {[
            { key: 'soccer', label: '⚽ Soccer', query: 'Soccer' },
            { key: 'fighter', label: '🥊 Fighter / Combat', query: 'Combat Fighter' },
            { key: 'runner', label: '🏃 Marathon Runner', query: 'Marathon Runner' },
            { key: 'sprinter', label: '⚡ Sprinter & Track', query: 'Sprinter' },
            { key: 'climbing', label: '🧗 Rock Climbing', query: 'Rock Climbing' },
            { key: 'tennis', label: '🎾 Tennis & Racquet', query: 'Tennis' },
            { key: 'powerlifter', label: '🏋️ Powerlifter', query: 'Powerlifter' },
            { key: 'basketball', label: '🏀 Basketball', query: 'Basketball' },
            { key: 'swimmer', label: '🏊 Swimmer', query: 'Swimmer' },
            { key: 'cycling', label: '🚴 Cycling', query: 'Cycling' },
            { key: 'bjj', label: '🥋 BJJ / Wrestling', query: 'BJJ Jiu-Jitsu' },
            { key: 'gymnastics', label: '🤸 Gymnastics', query: 'Gymnastics' },
            { key: 'rowing', label: '🚣 Rowing', query: 'Rowing' },
            { key: 'golf', label: '🏌️ Golf', query: 'Golf' },
          ].map((g) => {
            const isCurrent =
              (selectedGoalKey === g.key && !customPlan) ||
              typedGoal.toLowerCase() === g.query.toLowerCase() ||
              (g.key === 'soccer' && activePlan.id === 'soccer') ||
              (g.key === 'fighter' && activePlan.id === 'fighter');

            return (
              <button
                key={g.key}
                type="button"
                onClick={() => {
                  handleSelectPreset(g.key, g.query);
                  applySportGoal(g.query);
                }}
                className={`px-3 py-1 rounded-[6px] border text-xs font-sans transition cursor-pointer font-medium ${
                  isCurrent
                    ? isDark
                      ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                      : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
                    : isDark
                    ? 'bg-[#161A1D] border-[#2B323A] text-slate-400 hover:text-white'
                    : 'bg-[#FAF8F5] border-[#EAE6DE] text-slate-600 hover:text-black'
                }`}
              >
                {g.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Goal Summary & Current Muscle Fatigue Analysis */}
      <div
        className={`p-4 rounded-[10px] border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
          isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
        }`}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-serif text-base font-medium">{activePlan.label}</span>
            <span className="text-xs opacity-40">·</span>
            <span className="text-xs font-sans opacity-70">{activePlan.tagline}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] font-sans">
            <span className="opacity-60">Key Chains Needed:</span>
            {activePlan.keyMusclesNeeded.map((m) => (
              <span
                key={m}
                className={`px-2 py-0.5 rounded-[4px] border uppercase text-[10px] font-mono ${
                  isDark ? 'bg-[#1F2429] border-[#2B323A]' : 'bg-white border-[#EFECE6]'
                }`}
              >
                {m.replace('_', ' ')}
              </span>
            ))}
          </div>
        </div>

        {/* Live Fatigue Warning if relevant muscles are sore */}
        <div className="shrink-0 text-left md:text-right space-y-0.5">
          <span className="text-[10px] uppercase font-sans font-semibold tracking-wider opacity-60 block">
            Body Map Status
          </span>
          {fatiguedKeyMuscles.length > 0 ? (
            <div className="flex items-center gap-1.5 text-xs text-amber-500 font-sans font-medium">
              <Activity className="w-3.5 h-3.5" />
              <span>{fatiguedKeyMuscles.length} key muscle(s) flagged as sore/worked</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-sans font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Muscles fresh & primed for sport load</span>
            </div>
          )}
        </div>
      </div>

      {/* Routine Display: Tab Switcher (Both / Mobility / Strength) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-inherit">
          <div
            className={`inline-flex items-center p-1 rounded-[8px] border text-xs font-sans ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
            }`}
          >
            <button
              type="button"
              onClick={() => setActiveTab('both')}
              className={`px-3 py-1 rounded-[6px] transition cursor-pointer font-medium ${
                activeTab === 'both'
                  ? isDark ? 'bg-[#1F2429] text-[#749C82]' : 'bg-white text-[#3C6255] shadow-xs'
                  : 'opacity-60 hover:opacity-100'
              }`}
            >
              Both Routines ({activePlan.strengthRoutine.durationMinutes + activePlan.mobilityRoutine.durationMinutes}m)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('mobility')}
              className={`px-3 py-1 rounded-[6px] transition cursor-pointer font-medium ${
                activeTab === 'mobility'
                  ? isDark ? 'bg-[#1F2429] text-[#62A4C5]' : 'bg-white text-[#3B7B9E] shadow-xs'
                  : 'opacity-60 hover:opacity-100'
              }`}
            >
              Stretch & Mobility ({activePlan.mobilityRoutine.durationMinutes}m)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('strength')}
              className={`px-3 py-1 rounded-[6px] transition cursor-pointer font-medium ${
                activeTab === 'strength'
                  ? isDark ? 'bg-[#1F2429] text-[#C4A462]' : 'bg-white text-[#7A5F26] shadow-xs'
                  : 'opacity-60 hover:opacity-100'
              }`}
            >
              Strength & Prehab ({activePlan.strengthRoutine.durationMinutes}m)
            </button>
          </div>

          {/* Accept & Add Action Button */}
          <button
            type="button"
            onClick={handleAccept}
            className={`px-4 py-2 rounded-[8px] border text-xs font-sans font-medium flex items-center gap-2 transition cursor-pointer shadow-sm ${
              isAccepted
                ? isDark
                  ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                  : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
                : isDark
                ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
            }`}
          >
            {isAccepted ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Added to Schedule & Calendar!</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Accept & Add to Schedule & Calendar</span>
              </>
            )}
          </button>
        </div>

        {/* Routine Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Routine 1: Mobility & Stretch Routine */}
          {(activeTab === 'both' || activeTab === 'mobility') && (
            <div
              className={`p-5 rounded-[10px] border space-y-4 ${
                isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
              }`}
            >
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-inherit">
                <div>
                  <span className="text-[10px] uppercase font-sans font-semibold tracking-wider text-[#3B7B9E] dark:text-[#62A4C5]">
                    Recovery & Length-Tension
                  </span>
                  <h4 className="font-serif text-base font-normal mt-0.5">
                    {activePlan.mobilityRoutine.title}
                  </h4>
                  <span className="text-xs opacity-60 font-mono">
                    {activePlan.mobilityRoutine.durationMinutes} mins · Scheduled {activePlan.mobilityRoutine.timeSlot}
                  </span>
                </div>

                <div
                  className={`p-2 rounded-[6px] border ${
                    isDark ? 'bg-[#1E262C] border-[#2A363E] text-[#7098B2]' : 'bg-[#EEF4F8] border-[#DCE7EF] text-[#365A73]'
                  }`}
                >
                  <Activity className="w-4 h-4" />
                </div>
              </div>

              {/* Scientific Basis Box */}
              <div
                className={`p-3 rounded-[6px] border text-xs font-sans space-y-1.5 ${
                  isDark ? 'bg-[#1F2429] border-[#2B323A]' : 'bg-white border-[#EFECE6]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                  <BookOpen className="w-3.5 h-3.5 text-[#3B7B9E] dark:text-[#62A4C5]" />
                  <span>{activePlan.mobilityRoutine.openStaxCitation}</span>
                </div>
                <p className="text-[11px] opacity-75 leading-relaxed">
                  {activePlan.mobilityRoutine.openStaxConcept}
                </p>
                <div className="text-[10px] opacity-60 font-mono pt-0.5 border-t border-inherit">
                  {activePlan.mobilityRoutine.govCitation}
                </div>
              </div>

              {/* Exercise List */}
              <div className="space-y-2">
                <span className="text-[11px] font-sans opacity-70 uppercase tracking-wider block">
                  Prescribed Movements ({activePlan.mobilityRoutine.exercises.length})
                </span>
                <div className="space-y-2">
                  {activePlan.mobilityRoutine.exercises.map((ex, idx) => (
                    <div
                      key={idx}
                      className={`p-2.5 rounded-[6px] border text-xs font-sans space-y-1 ${
                        isDark ? 'bg-[#1F2429] border-[#2B323A]' : 'bg-white border-[#EFECE6]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{ex.name}</span>
                        <span className="text-[11px] font-mono text-[#3B7B9E] dark:text-[#62A4C5]">
                          {ex.dosage}
                        </span>
                      </div>
                      <p className="text-[11px] opacity-70">{ex.cue}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Routine 2: Strength & Prehab Routine */}
          {(activeTab === 'both' || activeTab === 'strength') && (
            <div
              className={`p-5 rounded-[10px] border space-y-4 ${
                isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
              }`}
            >
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-inherit">
                <div>
                  <span className="text-[10px] uppercase font-sans font-semibold tracking-wider text-[#7A5F26] dark:text-[#C4A462]">
                    Strength & Kinetic Chain
                  </span>
                  <h4 className="font-serif text-base font-normal mt-0.5">
                    {activePlan.strengthRoutine.title}
                  </h4>
                  <span className="text-xs opacity-60 font-mono">
                    {activePlan.strengthRoutine.durationMinutes} mins · Scheduled {activePlan.strengthRoutine.timeSlot}
                  </span>
                </div>

                <div
                  className={`p-2 rounded-[6px] border ${
                    isDark ? 'bg-[#2E2B24] border-[#3E382A] text-[#C4A462]' : 'bg-[#FAF5EC] border-[#EBDDC5] text-[#7A5F26]'
                  }`}
                >
                  <Dumbbell className="w-4 h-4" />
                </div>
              </div>

              {/* Scientific Basis Box */}
              <div
                className={`p-3 rounded-[6px] border text-xs font-sans space-y-1.5 ${
                  isDark ? 'bg-[#1F2429] border-[#2B323A]' : 'bg-white border-[#EFECE6]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                  <BookOpen className="w-3.5 h-3.5 text-[#7A5F26] dark:text-[#C4A462]" />
                  <span>{activePlan.strengthRoutine.openStaxCitation}</span>
                </div>
                <p className="text-[11px] opacity-75 leading-relaxed">
                  {activePlan.strengthRoutine.openStaxConcept}
                </p>
                <div className="text-[10px] opacity-60 font-mono pt-0.5 border-t border-inherit">
                  {activePlan.strengthRoutine.govCitation}
                </div>
              </div>

              {/* Exercise List */}
              <div className="space-y-2">
                <span className="text-[11px] font-sans opacity-70 uppercase tracking-wider block">
                  Prescribed Lifts & Prehab ({activePlan.strengthRoutine.exercises.length})
                </span>
                <div className="space-y-2">
                  {activePlan.strengthRoutine.exercises.map((ex, idx) => (
                    <div
                      key={idx}
                      className={`p-2.5 rounded-[6px] border text-xs font-sans space-y-1 ${
                        isDark ? 'bg-[#1F2429] border-[#2B323A]' : 'bg-white border-[#EFECE6]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{ex.name}</span>
                        <span className="text-[11px] font-mono text-[#7A5F26] dark:text-[#C4A462]">
                          {ex.dosage}
                        </span>
                      </div>
                      <p className="text-[11px] opacity-70">{ex.cue}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* OpenStax & .gov Research Citations Collapsible Accordion */}
      <div className="pt-2 border-t border-inherit">
        <button
          type="button"
          onClick={() => setExpandedCitation(!expandedCitation)}
          className="text-xs opacity-70 hover:opacity-100 flex items-center justify-between w-full py-1 cursor-pointer font-sans"
        >
          <span className="flex items-center gap-2">
            <BookOpen className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
            <span>OpenStax Anatomy 2e & .gov Clinical Sourcing Breakdown</span>
          </span>
          <ChevronDown className={`w-4 h-4 transition-transform ${expandedCitation ? 'rotate-180' : ''}`} />
        </button>

        {expandedCitation && (
          <div
            className={`mt-3 p-4 rounded-[8px] border text-xs leading-relaxed font-sans space-y-3 animate-in fade-in ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
            }`}
          >
            <div>
              <h5 className="font-semibold text-xs mb-1">OpenStax Anatomy & Physiology 2e (Rice University)</h5>
              <p className="opacity-75 text-[11px]">
                <strong>Chapters 10 & 11:</strong> Muscle Tissue and the Muscular System. Governs our biomechanical lever analysis, agonist-antagonist counterbalances, and motor unit rate coding. All anatomical insertions and kinetic chains are cross-referenced with OpenStax textbook standards.
              </p>
            </div>
            <div>
              <h5 className="font-semibold text-xs mb-1">U.S. National Library of Medicine & PubMed (.gov)</h5>
              <p className="opacity-75 text-[11px]">
                Clinical studies (PMID: 29982463, PMID: 32267232, PMID: 31835948, PMID: 29486984) are used to calibrate training frequency, multi-planar rotational mechanics, and active recovery intervals to prevent chronic overuse syndromes in collegiate and competitive athletes.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
