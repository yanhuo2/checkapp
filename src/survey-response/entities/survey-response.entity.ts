import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('survey_responses')
export class SurveyResponse {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  user_id: number;

  @Column({ type: 'date', nullable: true })
  birth_date: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  height: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  weight: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  waist: number;

  @Column({ type: 'tinyint', nullable: true })
  is_menopause: number;

  @Column({ type: 'date', nullable: true })
  last_period_date: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  cycle_disorder: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  disorder_frequency: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  cycle_length: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  period_length: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  menstrual_volume: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  disease_type: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  disease_name: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  hot_flash_sweating: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  sensory_disturbance: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  diarrhea: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  insomnia: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  palpitation: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  formication: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  depression_suspicion: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  irritability: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  headache: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  vertigo: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  fatigue: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  bone_joint_pain: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  urinary_tract_infection: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  sexual_quality_change: string;

  @Column({ type: 'tinyint', nullable: true })
  uterus_removed: number;

  @Column({ type: 'tinyint', nullable: true })
  breast_benign_lesions: number;

  @Column({ type: 'tinyint', nullable: true })
  uterine_fibroids: number;

  @Column({ type: 'tinyint', nullable: true })
  endometriosis: number;

  @Column({ type: 'tinyint', nullable: true })
  endometrial_hyperplasia: number;

  @Column({ type: 'tinyint', nullable: true })
  gallstones: number;

  @Column({ type: 'tinyint', nullable: true })
  epilepsy: number;

  @Column({ type: 'tinyint', nullable: true })
  migraine: number;

  @Column({ type: 'tinyint', nullable: true })
  asthma: number;

  @Column({ type: 'tinyint', nullable: true })
  meningioma: number;

  @Column({ type: 'tinyint', nullable: true })
  lupus: number;

  @Column({ type: 'tinyint', nullable: true })
  hypertension: number;

  @Column({ type: 'tinyint', nullable: true })
  diabetes: number;

  @Column({ type: 'tinyint', nullable: true })
  rheumatoid_arthritis: number;

  @Column({ type: 'tinyint', nullable: true })
  porphyria: number;

  @Column({ type: 'tinyint', nullable: true })
  otosclerosis: number;

  @Column({ type: 'tinyint', nullable: true })
  unexplained_vaginal_bleeding: number;

  @Column({ type: 'tinyint', nullable: true })
  breast_cancer: number;

  @Column({ type: 'tinyint', nullable: true })
  ovarian_cancer: number;

  @Column({ type: 'tinyint', nullable: true })
  endometrial_cancer: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  other_cancer: string;

  @Column({ type: 'tinyint', nullable: true })
  thrombosis_family_history: number;

  @Column({ type: 'tinyint', nullable: true })
  breast_cancer_family_history: number;

  @Column({ type: 'datetime', nullable: true })
  created_at: Date;

  @Column({ type: 'int', nullable: true })
  menarche_age: number;

  @Column({ type: 'int', nullable: true })
  parity: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  has_mirena: string;

  @Column({ type: 'date', nullable: true })
  mirena_placement_date: string;

  @Column({ type: 'tinyint', nullable: true, default: 0 })
  menopause_genital_dryness: number;

  @Column({ type: 'tinyint', nullable: true, default: 0 })
  menopause_genital_burning: number;

  @Column({ type: 'tinyint', nullable: true, default: 0 })
  menopause_genital_irritation: number;

  @Column({ type: 'tinyint', nullable: true, default: 0 })
  menopause_urinary_frequency: number;

  @Column({ type: 'tinyint', nullable: true, default: 0 })
  menopause_urinary_urgency: number;

  @Column({ type: 'tinyint', nullable: true, default: 0 })
  menopause_urinary_pain: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  menopause_duration: string;

  @Column({ type: 'text', nullable: true })
  menstrual_notes: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  want_resume_menstruation: string;

  @Column({ type: 'tinyint', nullable: true, default: 0 })
  uterine_sarcoma: number;

  @Column({ type: 'tinyint', nullable: true, default: 0 })
  ovarian_removed: number;

  @Column({ type: 'tinyint', nullable: true, default: 0 })
  hyperlipidemia: number;

  @Column({ type: 'tinyint', nullable: true, default: 0 })
  fragility_fracture: number;

  @Column({ type: 'tinyint', nullable: true, default: 0 })
  thrombosis: number;

  @Column({ type: 'tinyint', nullable: true, default: 0 })
  other_disease: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  other_disease_value: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  current_medication: string;
} 