import { DiseaseEducation } from '@/types/education';

export const MOCK_DISEASES: DiseaseEducation[] = [
  {
    id: 'disease-hypertension',
    name: 'Essential Hypertension',
    medicalName: 'Primary Systemic Arterial Hypertension',
    category: 'Cardiovascular',
    summary:
      'A persistent elevation of systemic arterial blood pressure requiring comprehensive lifestyle modifications and long-term pharmacological therapy to mitigate cardiovascular risk.',
    readTimeMinutes: 7,
    featured: false,
    reviewedBy: 'Dr. Robert Chen, Sp.JP, FIHA (Cardiology)',
    lastUpdated: 'February 2026',

    education: {
      definition:
        'Hypertension is diagnosed when resting systolic blood pressure is persistently >= 130 mmHg and/or diastolic blood pressure is persistently >= 80 mmHg on two or more clinical evaluations. Often termed "the silent killer" because it typically progresses without overt symptoms until target organ damage occurs.',
      causes: [
        'Multifactorial genetic predisposition influencing renal sodium handling',
        'Excess sympathetic nervous system activation and neurohormonal dysregulation',
        'Overactivation of the Renin-Angiotensin-Aldosterone System (RAAS)',
        'Endothelial dysfunction leading to increased total peripheral vascular resistance',
        'Progressive arterial wall stiffness associated with aging and vascular remodeling',
      ],
      riskFactors: [
        'High dietary sodium intake (> 2,300 mg/day) and low dietary potassium',
        'Physical inactivity and sedentary lifestyle',
        'Obesity or increased abdominal adiposity (BMI >= 25 kg/m²)',
        'Chronic psychological stress and sympathetic overdrive',
        'Excessive alcohol consumption and tobacco use',
        'Family history of premature cardiovascular disease',
      ],
      symptoms: {
        primary: [
          'Often asymptomatic in early to moderate stages (silent progression)',
          'Occipital morning headache that subsides later in the day',
          'Episodic dizziness or unsteadiness upon standing',
        ],
        secondary: [
          'Visual disturbances (blurred vision, diplopia due to retinopathy)',
          'Palpitations or sensation of racing heart',
          'Exertional dyspnea (shortness of breath during mild activity)',
          'Epistaxis (nosebleeds) during acute severe hypertensive surges',
        ],
      },
      complications: [
        'Ischemic stroke and intracerebral hemorrhage',
        'Coronary artery disease, myocardial infarction, and heart failure (HFpEF/HFrEF)',
        'Chronic kidney disease (CKD) progressing to end-stage renal disease',
        'Hypertensive retinopathy leading to visual impairment',
        'Thoracic and abdominal aortic aneurysms',
      ],
      whenToSeekMedicalAttention: [
        'Blood pressure reading >= 180/120 mmHg (Hypertensive Urgency/Crisis)',
        'Severe acute headache accompanied by altered mental status or confusion',
        'Acute chest tightness, pressure, or radiating pain to the jaw/left arm',
        'Sudden shortness of breath, sudden numbness, or facial drooping',
      ],
    },

    prevention: {
      lifestyleRecommendations: [
        'Maintain a target body mass index (BMI) between 18.5 and 24.9 kg/m²',
        'Adopt the DASH (Dietary Approaches to Stop Hypertension) dietary pattern',
        'Achieve complete cessation of smoking and avoid second-hand smoke exposure',
        'Prioritize 7-8 hours of quality restorative sleep nightly to prevent nocturnal surges',
        'Incorporate daily stress-reduction practices (mindfulness, diaphragmatic breathing)',
      ],
      dietaryGuidance: {
        recommended: [
          'Potassium-rich foods: leafy greens, bananas, avocados, legumes',
          'Magnesium-dense whole grains, raw seeds, and nuts',
          'Fatty fish (salmon, mackerel) rich in cardioprotective Omega-3 fatty acids',
          'Fresh berries containing vasodilatory anthocyanins',
        ],
        limitOrAvoid: [
          'Ultra-processed foods, canned soups, and cured meats high in sodium',
          'Saturated fats, trans-fats, and deep-fried foods',
          'Excessive caffeine consumption before blood pressure measurements',
          'Canned energy drinks and high-fructose corn syrup beverages',
        ],
      },
      physicalActivity: {
        recommendation:
          'At least 150 minutes per week of moderate-intensity aerobic physical activity (e.g., brisk walking, swimming, cycling) or 75 minutes of vigorous exercise, supplemented by dynamic resistance exercise 2-3 days per week.',
        cautions: [
          'Avoid isometric maximal straining (heavy weightlifting valsalva) if resting SBP > 160 mmHg',
          'Ensure adequate gradual warm-up and cool-down periods of 10 minutes',
        ],
      },
      preventiveHealthMeasures: [
        'Home blood pressure monitoring (HBPM) using a validated upper-arm oscillometric cuff',
        'Annual comprehensive metabolic panel and urine albumin-to-creatinine ratio',
        'Regular adherence checks to prescribed pharmacotherapy without self-discontinuation',
      ],
      routineHealthScreening: [
        {
          testName: 'Blood Pressure Assessment (Averaged seated readings)',
          frequency: 'Monthly for controlled; Weekly during titration',
          targetRange: '< 130/80 mmHg',
        },
        {
          testName: 'Serum Creatinine & Estimated GFR (eGFR)',
          frequency: 'Every 6 to 12 months',
          targetRange: 'eGFR > 60 mL/min/1.73m²',
        },
        {
          testName: 'Lipid Panel (Total, LDL-C, HDL-C, Triglycerides)',
          frequency: 'Annually',
          targetRange: 'LDL-C < 100 mg/dL (< 70 mg/dL if high CV risk)',
        },
      ],
    },

    classification: {
      overview:
        'Systemic arterial hypertension is categorized according to resting office-based sphygmomanometer readings based on ACC/AHA and ESC Clinical Practice Guidelines.',
      types: [
        {
          name: 'Normal Blood Pressure',
          description: 'Optimal vascular homeostasis with low 10-year atherosclerotic risk.',
          characteristics: ['Systolic < 120 mmHg', 'AND Diastolic < 80 mmHg'],
          diagnosticCriteria: 'Consistent resting measurements under standardized conditions',
        },
        {
          name: 'Elevated Blood Pressure',
          description: 'Early vascular strain; high likelihood of progressing to sustained clinical hypertension.',
          characteristics: ['Systolic 120 - 129 mmHg', 'AND Diastolic < 80 mmHg'],
          diagnosticCriteria: 'Non-pharmacologic lifestyle therapy recommended first line',
        },
        {
          name: 'Stage 1 Hypertension',
          description: 'Sustained elevation requiring lifestyle changes plus single-agent medication for elevated ASCVD risk.',
          characteristics: ['Systolic 130 - 139 mmHg', 'OR Diastolic 80 - 89 mmHg'],
          diagnosticCriteria: 'Confirmed across minimum two separate office visits',
        },
        {
          name: 'Stage 2 Hypertension',
          description: 'Significant pressure elevation typically requiring immediate dual-agent combination therapy.',
          characteristics: ['Systolic >= 140 mmHg', 'OR Diastolic >= 90 mmHg'],
          diagnosticCriteria: 'Immediate initiation of pharmacological dual-regimen',
        },
        {
          name: 'Hypertensive Crisis',
          description: 'Life-threatening acute vascular emergency requiring immediate emergency department care.',
          characteristics: ['Systolic > 180 mmHg', 'AND/OR Diastolic > 120 mmHg'],
          diagnosticCriteria: 'Differentiated into Urgency (no organ damage) vs Emergency (acute organ failure)',
        },
      ],
      comparisonNotes:
        'Essential (Primary) Hypertension accounts for 90-95% of adult cases with no single identifiable cause. Secondary Hypertension (5-10%) stems from an identifiable etiology such as renal artery stenosis, primary aldosteronism, pheochromocytoma, or obstructive sleep apnea.',
    },

    pharmacotherapy: {
      treatmentObjectives: [
        'Achieve standard target blood pressure < 130/80 mmHg in eligible adults',
        'Prevent target organ damage: stroke, myocardial infarction, and renal insufficiency',
        'Optimize long-term cardiovascular survival with minimal medication adverse effects',
      ],
      nonPharmacological: [
        'Restricting sodium intake to < 2,000 mg/day (approx. 1 level teaspoon of salt)',
        'Weight loss of even 5-10% produces clinically significant 5-10 mmHg SBP reductions',
        'Aerobic cardiovascular training 30-45 minutes at least 5 days a week',
      ],
      pharmacologicalOverview:
        'Initial first-line pharmacological treatment incorporates four main drug classes: ACE Inhibitors, Angiotensin Receptor Blockers (ARBs), Calcium Channel Blockers (CCBs), and Thiazide/Thiazide-like Diuretics. Monotherapy or fixed-dose combinations are tailored to comorbidities.',
      drugClasses: [
        {
          className: 'Calcium Channel Blockers (Dihydropyridines)',
          mechanism: 'Inhibits L-type calcium channels on vascular smooth muscle, causing peripheral vasodilation and reduced systemic vascular resistance.',
          examples: ['Amlodipine Besylate', 'Nifedipine GITS', 'Felodipine'],
          indications: 'Essential hypertension, isolated systolic hypertension in elderly, angina pectoris',
          commonSideEffects: ['Peripheral ankle edema', 'Reflex tachycardia', 'Flushing', 'Headache'],
          contraindications: ['Severe aortic stenosis', 'Unstable angina', 'Known hypersensitivity'],
          monitoringParameters: ['Lower extremity edema', 'Heart rate', 'Resting blood pressure'],
        },
        {
          className: 'Angiotensin-Converting Enzyme (ACE) Inhibitors',
          mechanism: 'Blocks conversion of Angiotensin I to Angiotensin II, reducing aldosterone secretion, promoting natriuresis, and preventing bradykinin degradation.',
          examples: ['Lisinopril', 'Ramipril', 'Enalapril', 'Captopril'],
          indications: 'Hypertension with diabetes, heart failure with reduced ejection fraction, chronic kidney disease with proteinuria',
          commonSideEffects: ['Persistent dry cough (bradykinin mediated)', 'Hyperkalemia', 'Dizziness', 'Hypotension'],
          contraindications: ['Pregnancy (teratogenic in 2nd/3rd trimester)', 'History of angioedema', 'Bilateral renal artery stenosis'],
          monitoringParameters: ['Serum potassium', 'Serum creatinine and eGFR 1-2 weeks post initiation'],
        },
        {
          className: 'Angiotensin II Receptor Blockers (ARBs)',
          mechanism: 'Selectively antagonizes AT1 receptor subtype, blocking vasoconstriction and aldosterone release without inhibiting bradykinin breakdown.',
          examples: ['Candesartan', 'Losartan Potassium', 'Telmisartan', 'Valsartan'],
          indications: 'Alternative to ACE inhibitors in patients developing chronic dry cough; diabetic nephropathy',
          commonSideEffects: ['Dizziness', 'Fatigue', 'Hyperkalemia', 'Hypotension'],
          contraindications: ['Pregnancy', 'Concurrent use with Aliskiren in diabetic patients', 'Bilateral renal artery stenosis'],
          monitoringParameters: ['Serum potassium', 'eGFR', 'Blood pressure monitoring'],
        },
        {
          className: 'Thiazide & Thiazide-like Diuretics',
          mechanism: 'Inhibits Na+/Cl- cotransporter in distal convoluted tubule, increasing urinary excretion of sodium and water to reduce extracellular volume.',
          examples: ['Hydrochlorothiazide (HCTZ)', 'Indapamide', 'Chlorthalidone'],
          indications: 'First-line monotherapy or combination therapy in essential hypertension and osteoporosis',
          commonSideEffects: ['Hypokalemia', 'Hyponatremia', 'Hyperuricemia (may trigger gout)', 'Hyperglycemia'],
          contraindications: ['Anuria', 'Severe renal impairment (eGFR < 30 mL/min for HCTZ)', 'Severe electrolyte depletion'],
          monitoringParameters: ['Serum electrolytes (Na+, K+)', 'Uric acid levels', 'Fasting plasma glucose'],
        },
      ],
      drugInteractionsWarning: [
        'Concomitant use of NSAIDs (e.g., Ibuprofen, Diclofenac) blunts antihypertensive efficacy and increases acute renal failure risk',
        'Dual RAAS blockade (combining ACEI + ARB) is contraindicated due to heightened risk of hyperkalemia and renal failure',
        'Potassium supplements or potassium-sparing diuretics taken alongside ACEI/ARBs require strict electrolyte monitoring',
      ],
      treatmentMonitoring: [
        'Re-evaluate blood pressure 2 to 4 weeks after initiating or titrating antihypertensive therapy',
        'Assess adherence, adverse effects, and HBPM log at each follow-up consultation',
        'Perform annual electrocardiogram (ECG) to monitor for left ventricular hypertrophy (LVH)',
      ],
    },
  },
  {
    id: 'disease-diabetes-type-2',
    name: 'Type 2 Diabetes Mellitus',
    medicalName: 'Non-Insulin-Dependent Diabetes Mellitus (T2DM)',
    category: 'Endocrine & Metabolic',
    summary:
      'A metabolic disorder characterized by progressive peripheral insulin resistance paired with relative pancreatic beta-cell secretory defect, resulting in sustained chronic hyperglycemia.',
    readTimeMinutes: 8,
    featured: true,
    reviewedBy: 'Dr. Melissa Wong, Sp.PD-KEMD (Endocrinology)',
    lastUpdated: 'January 2026',

    education: {
      definition:
        'Type 2 Diabetes Mellitus is a metabolic pathology defined by persistent hyperglycemia resulting from peripheral insulin resistance in skeletal muscle and adipose tissue, accompanied by progressive decline in pancreatic beta-cell insulin secretion.',
      causes: [
        'Genetic susceptibility involving polygenic loci affecting insulin signaling',
        'Glucolipotoxicity impairing beta-cell secretory function over time',
        'Excess hepatic gluconeogenesis driven by hepatic insulin resistance',
        'Adipokine dysregulation and chronic low-grade systemic inflammation',
        'Incretin effect impairment (reduced GLP-1 and GIP postprandial secretion)',
      ],
      riskFactors: [
        'Overweight or visceral obesity (waist circumference > 90 cm in men, > 80 cm in Asian women)',
        'Physical inactivity and predominantly sedentary occupations',
        'First-degree relative with diagnosed Type 2 Diabetes',
        'History of gestational diabetes mellitus (GDM) or polycystic ovary syndrome (PCOS)',
        'Acanthosis nigricans (hyperpigmented velvety skin patches indicating severe insulin resistance)',
        'Dyslipidemia (Triglycerides > 150 mg/dL, HDL-C < 35 mg/dL)',
      ],
      symptoms: {
        primary: [
          'Polyuria (excessive urination, especially nocturia)',
          'Polydipsia (unquenchable chronic thirst)',
          'Polyphagia (constant hunger despite adequate caloric intake)',
        ],
        secondary: [
          'Unexplained weight loss despite preserved appetite',
          'Persistent generalized fatigue and lethargy',
          'Slow-healing cutaneous ulcers or recurrent fungal infections (candidiasis)',
          'Distal symmetric peripheral paresthesia (tingling, numbness in toes/feet)',
          'Transient blurred vision due to osmotic shifts within ocular lenses',
        ],
      },
      complications: [
        'Microvascular: Diabetic retinopathy, diabetic nephropathy, and diabetic neuropathy',
        'Macrovascular: Coronary heart disease, peripheral arterial disease, and cerebrovascular stroke',
        'Diabetic foot ulceration with high osteomyelitis and amputation risk',
        'Hyperosmolar Hyperglycemic State (HHS) - acute metabolic emergency',
      ],
      whenToSeekMedicalAttention: [
        'Capillary blood glucose persistently > 300 mg/dL accompanied by nausea or vomiting',
        'Signs of acute dehydration: dry mucous membranes, postural dizziness, confusion',
        'Any new break in skin, erythema, warmth, or ulcer on the feet or toes',
        'Symptoms of hypoglycemia: diaphoresis, tremors, confusion (blood glucose < 70 mg/dL)',
      ],
    },

    prevention: {
      lifestyleRecommendations: [
        'Aim for minimum 5-7% total body weight reduction in individuals with prediabetes',
        'Limit sedentary screen time; break continuous sitting every 30 minutes',
        'Adopt a low-glycemic Mediterranean or balanced plant-forward dietary pattern',
        'Avoid sugary sweetened beverages, soda, and commercial fruit juices',
      ],
      dietaryGuidance: {
        recommended: [
          'Soluble dietary fiber (oats, barley, legumes, chia seeds)',
          'Non-starchy cruciferous vegetables (broccoli, cauliflower, spinach)',
          'Lean protein sources (skinless poultry, tofu, eggs, lentils)',
          'Healthy monounsaturated fats (extra virgin olive oil, nuts)',
        ],
        limitOrAvoid: [
          'Refined carbohydrates (white bread, instant noodles, white rice in large portions)',
          'Pastries, cookies, candies, and sweetened desserts',
          'Trans fatty acids and hydrogenated cooking oils',
        ],
      },
      physicalActivity: {
        recommendation:
          'Minimum 150 minutes of moderate-to-vigorous aerobic exercise weekly spread across at least 3 days, with no more than 2 consecutive days without activity. Combine with resistance training 2-3 sessions per week.',
        cautions: [
          'Inspect feet thoroughly before and after every workout for friction blisters',
          'Carry rapidly absorbable simple carbohydrates (15g glucose tablets) if taking sulfonylureas or insulin',
        ],
      },
      preventiveHealthMeasures: [
        'Daily self-inspection of feet using a hand mirror',
        'Annual dilated eye examination by an ophthalmologist for early retinopathy screening',
        'Annual dental check-ups to manage periodontal disease which exacerbates glycemic control',
      ],
      routineHealthScreening: [
        {
          testName: 'Hemoglobin A1c (HbA1c)',
          frequency: 'Every 3 months (uncontrolled) or 6 months (stable)',
          targetRange: '< 7.0% (individualized: 6.5 - 8.0%)',
        },
        {
          testName: 'Fasting Plasma Glucose (FPG)',
          frequency: 'Self-monitoring or regular lab test',
          targetRange: '80 - 130 mg/dL',
        },
        {
          testName: 'Postprandial Blood Glucose (2-hr post meal)',
          frequency: 'Self-monitoring as needed',
          targetRange: '< 180 mg/dL',
        },
        {
          testName: 'Urine Albumin-to-Creatinine Ratio (UACR)',
          frequency: 'Annually',
          targetRange: '< 30 mg/g creatinine',
        },
      ],
    },

    classification: {
      overview:
        'Diabetes mellitus encompasses several distinct metabolic conditions categorized by underlying pathogenic mechanisms and etiology.',
      types: [
        {
          name: 'Type 1 Diabetes Mellitus (T1DM)',
          description: 'Autoimmune destruction of pancreatic beta cells leading to absolute insulin deficiency.',
          characteristics: ['Usually juvenile onset', 'Presence of autoantibodies (anti-GAD65, IA-2)', 'Ketosis-prone', 'Absolute insulin dependence'],
          diagnosticCriteria: 'Low/undetectable C-peptide, positive islet cell antibodies',
        },
        {
          name: 'Type 2 Diabetes Mellitus (T2DM)',
          description: 'Combination of progressive peripheral insulin resistance and secondary beta-cell secretory failure.',
          characteristics: ['Adult onset predominantly', 'Strong link to adiposity and metabolic syndrome', 'Variable endogenous insulin production'],
          diagnosticCriteria: 'FPG >= 126 mg/dL OR HbA1c >= 6.5% OR 2-hr OGTT >= 200 mg/dL',
        },
        {
          name: 'Gestational Diabetes Mellitus (GDM)',
          description: 'Hyperglycemia first recognized during the second or third trimester of pregnancy.',
          characteristics: ['Placental lactogen hormones promote insulin resistance', 'Resolves post-delivery but carries high lifetime T2DM risk'],
          diagnosticCriteria: 'Standard 75g 2-hour oral glucose tolerance test at 24-28 weeks gestation',
        },
        {
          name: 'Monogenic Diabetes (MODY)',
          description: 'Single-gene mutation affecting beta-cell transcription factors or enzymes.',
          characteristics: ['Autosomal dominant transmission', 'Non-insulin dependent in early stages', 'Onset typically before 25 years'],
          diagnosticCriteria: 'Confirmed by targeted genetic sequencing panel',
        },
      ],
      comparisonNotes:
        'Unlike Type 1 Diabetes where insulin replacement is compulsory from day one, Type 2 Diabetes typically begins with lifestyle interventions and oral hypoglycemic agents, with insulin introduced if glycemic goals remain unmet.',
    },

    pharmacotherapy: {
      treatmentObjectives: [
        'Maintain individualized glycemic targets (HbA1c < 7.0% in most non-pregnant adults)',
        'Mitigate cardiorenal risk through organ-protective medications (SGLT2i, GLP-1 RA)',
        'Prevent episodes of severe hypoglycemia and avoid excessive medication-induced weight gain',
      ],
      nonPharmacological: [
        'Structured Medical Nutrition Therapy (MNT) by a registered clinical dietitian',
        'Self-monitoring of blood glucose (SMBG) or Continuous Glucose Monitoring (CGM)',
        'Comprehensive diabetes self-management education and support (DSMES)',
      ],
      pharmacologicalOverview:
        'Metformin remains the foundational first-line agent unless contraindicated. Second-line therapy is tailored according to cardiovascular, renal, or weight-loss priorities, prominently featuring SGLT2 inhibitors and GLP-1 receptor agonists.',
      drugClasses: [
        {
          className: 'Biguanides',
          mechanism: 'Activates AMP-activated protein kinase (AMPK), decreasing hepatic gluconeogenesis and enhancing peripheral muscle glucose uptake.',
          examples: ['Metformin HCl', 'Metformin Extended-Release (XR)'],
          indications: 'First-line pharmacological agent for Type 2 Diabetes Mellitus',
          commonSideEffects: ['Diarrhea, nausea, abdominal cramps', 'Metallic taste', 'Vitamin B12 deficiency with prolonged use'],
          contraindications: ['Severe renal impairment (eGFR < 30 mL/min/1.73m²)', 'Acute metabolic acidosis', 'Severe hepatic impairment'],
          monitoringParameters: ['Renal function (eGFR) annually', 'Serum Vitamin B12 levels every 2-3 years'],
        },
        {
          className: 'SGLT2 Inhibitors (Gliflozins)',
          mechanism: 'Inhibits sodium-glucose cotransporter 2 in the renal proximal tubule, promoting glucosuria and osmotic diuresis.',
          examples: ['Empagliflozin', 'Dapagliflozin', 'Canagliflozin'],
          indications: 'T2DM with established atherosclerotic cardiovascular disease, heart failure (HFpEF/HFrEF), or chronic kidney disease',
          commonSideEffects: ['Mycotic genital infections', 'Urinary tract infections', 'Volume depletion / postural hypotension', 'Euglycemic DKA (rare)'],
          contraindications: ['Type 1 Diabetes (high DKA risk)', 'Dialysis / end-stage kidney disease for glycemic efficacy'],
          monitoringParameters: ['Blood pressure', 'Renal function', 'Symptoms of genital fungal infection'],
        },
        {
          className: 'GLP-1 Receptor Agonists (Incretin Mimetics)',
          mechanism: 'Mimics endogenous GLP-1, stimulating glucose-dependent insulin secretion, suppressing inappropriate glucagon, and slowing gastric emptying.',
          examples: ['Semaglutide', 'Liraglutide', 'Dulaglutide'],
          indications: 'T2DM with high cardiovascular risk, obesity management, or compelling need to promote weight loss',
          commonSideEffects: ['Nausea, vomiting, delayed gastric emptying', 'Diarrhea or constipation', 'Injection site reactions'],
          contraindications: ['Personal or family history of medullary thyroid carcinoma (MTC)', 'Multiple Endocrine Neoplasia syndrome type 2 (MEN 2)'],
          monitoringParameters: ['Gastrointestinal tolerance', 'Weight reduction curve', 'Pancreatic enzyme signs if severe abdominal pain'],
        },
        {
          className: 'DPP-4 Inhibitors (Gliptins)',
          mechanism: 'Inhibits dipeptidyl peptidase-4 enzyme, prolonging the circulating half-life of active GLP-1 and GIP incretin hormones.',
          examples: ['Sitagliptin', 'Linagliptin', 'Vildagliptin'],
          indications: 'Add-on therapy when hypoglycemia must be avoided; well-tolerated in elderly patients',
          commonSideEffects: ['Nasopharyngitis', 'Headache', 'Upper respiratory tract symptoms', 'Joint pain (rare)'],
          contraindications: ['History of pancreatitis with DPP-4i', 'Hypersensitivity'],
          monitoringParameters: ['Renal dose adjustment (except Linagliptin)', 'Skin lesions / rash'],
        },
      ],
      drugInteractionsWarning: [
        'Concurrent alcohol abuse while taking Metformin significantly increases the risk of lactic acidosis',
        'Combining Sulfonylureas (e.g., Glimepiride) with Insulin dramatically increases the risk of severe hypoglycemic events',
        'Iodinated radiocontrast media: Metformin must be withheld prior to or at the time of procedure in patients with eGFR 30-60 mL/min',
      ],
      treatmentMonitoring: [
        'Evaluate HbA1c every 3 months until stable, then at least twice annually',
        'Review glucose logs or CGM ambulatory glucose profiles (AGP) during visits',
        'Comprehensive annual assessment for neuropathy, retinopathy, and nephropathy',
      ],
    },
  },
  {
    id: 'disease-bronchial-asthma',
    name: 'Bronchial Asthma',
    medicalName: 'Chronic Inflammatory Airway Disease',
    category: 'Respiratory',
    summary:
      'A heterogeneous chronic inflammatory disorder of the conducting airways characterized by bronchial hyperresponsiveness, reversible airflow limitation, and recurring respiratory symptoms.',
    readTimeMinutes: 6,
    featured: true,
    reviewedBy: 'Dr. Amanda Hart, Sp.P (Pulmonologi)',
    lastUpdated: 'February 2026',
    videoUrl: 'https://www.youtube.com/watch?v=RssB_jXgEAA',
    videoThumbnailUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&q=80',
    videoDurationSeconds: 420,

    education: {
      definition:
        'Asthma is a common, chronic respiratory disease characterized by recurring episodes of paroxysmal wheezing, breathlessness, chest tightness, and coughing, accompanied by variable expiratory airflow limitation that is often reversible spontaneously or with bronchodilator treatment.',
      causes: [
        'Th2-mediated allergic airway inflammation with eosinophil and mast cell recruitment',
        'Genetic susceptibility involving cytokine gene clusters on chromosome 5q',
        'Structural airway remodeling with basement membrane thickening and smooth muscle hypertrophy',
        'Environmental allergen sensitization during early childhood',
      ],
      riskFactors: [
        'Personal or family history of atopy (allergic rhinitis, atopic dermatitis, eczema)',
        'Exposure to indoor allergens (dust mites, pet dander, cockroach antigens, molds)',
        'Outdoor air pollutants, ozone, particulate matter PM2.5, and tobacco smoke',
        'Occupational sensitizers (flour, isocyanates, wood dust, chemical vapors)',
        'Viral upper respiratory tract infections (especially Rhinovirus and RSV)',
      ],
      symptoms: {
        primary: [
          'Expiratory wheezing (musical high-pitched whistling during exhalation)',
          'Episodic shortness of breath (dyspnea) worsening at night or in early morning',
          'Recurrent dry cough, particularly triggered by cold air or laughing',
        ],
        secondary: [
          'Sensation of chest constriction or tightness',
          'Fatigue and decreased exercise tolerance',
          'Tachypnea and prolonged expiratory phase during exacerbations',
        ],
      },
      complications: [
        'Acute severe asthma (Status Asthmaticus) requiring emergency mechanical ventilation',
        'Permanent irreversible airway remodeling with fixed airflow obstruction',
        'Pneumothorax or pneumomediastinum resulting from severe alveolar rupture',
        'Chronic sleep disruption and reduced quality of life',
      ],
      whenToSeekMedicalAttention: [
        'Severe breathlessness: unable to speak full sentences in one breath',
        'Use of accessory respiratory muscles (supraclavicular and intercostal retractions)',
        'Peak Expiratory Flow (PEF) < 50% of personal best reading',
        'Lack of relief within 15-20 minutes after using rescue inhaler (4-6 puffs of Salbutamol)',
      ],
    },

    prevention: {
      lifestyleRecommendations: [
        'Formulate and follow a personalized written Asthma Action Plan (AAP)',
        'Identify and strictly avoid verified environmental and occupational asthma triggers',
        'Encase pillows and mattresses in impermeable allergen-barrier covers',
        'Maintain indoor relative humidity below 50% to prevent fungal and mold growth',
      ],
      dietaryGuidance: {
        recommended: [
          'Antioxidant-dense fruits (citrus, berries) rich in Vitamin C',
          'Dietary Vitamin D sources (fortified milk, fatty fish, egg yolks)',
          'Magnesium-rich foods to support airway smooth muscle relaxation',
        ],
        limitOrAvoid: [
          'Sulfite-containing foods and beverages (dried fruit, wine, processed potatoes)',
          'Known food allergens in atopic individuals (peanuts, shellfish, tree nuts)',
        ],
      },
      physicalActivity: {
        recommendation:
          'Maintain regular aerobic physical activity. Exercise-induced bronchoconstriction (EIB) should be managed with pre-exercise prophylactic inhaled therapy, not by sedentary avoidance.',
        cautions: [
          'Pre-medicate with prescribed fast-acting bronchodilator 15 minutes before vigorous exercise if indicated',
          'Wear a buff or scarf covering the mouth and nose when exercising in cold, dry weather',
        ],
      },
      preventiveHealthMeasures: [
        'Receive annual influenza vaccination and pneumococcal immunization',
        'Rinse mouth and gargle with water thoroughly after every inhaled corticosteroid dose to prevent oral candidiasis (thrush)',
      ],
      routineHealthScreening: [
        {
          testName: 'Spirometry (FEV1, FVC, FEV1/FVC Ratio with Bronchodilator reversibility)',
          frequency: 'Baseline and annually or when controlling status shifts',
          targetRange: 'FEV1 > 80% predicted; FEV1/FVC > 0.75',
        },
        {
          testName: 'Peak Expiratory Flow (PEF) Monitoring',
          frequency: 'Daily home monitoring in moderate-to-severe persistent asthma',
          targetRange: '> 80% of personal best (Green Zone)',
        },
      ],
    },

    classification: {
      overview:
        'Asthma severity is categorized based on symptom frequency, nocturnal awakenings, reliever medication usage, and objective spirometry measurements before controller therapy initiation.',
      types: [
        {
          name: 'Intermittent Asthma',
          description: 'Infrequent symptoms with normal baseline pulmonary function between flare-ups.',
          characteristics: ['Daytime symptoms <= 2 days/week', 'Nighttime awakenings <= 2 times/month', 'SABA reliever use <= 2 days/week', 'FEV1 > 80% predicted'],
          diagnosticCriteria: 'No interference with daily routine activities',
        },
        {
          name: 'Mild Persistent Asthma',
          description: 'Symptoms occur more than twice weekly but not continuously.',
          characteristics: ['Daytime symptoms > 2 days/week (not daily)', 'Nighttime awakenings 3-4 times/month', 'Minor limitation of normal activity', 'FEV1 >= 80% predicted'],
          diagnosticCriteria: 'Requires daily low-dose inhaled corticosteroid controller',
        },
        {
          name: 'Moderate Persistent Asthma',
          description: 'Daily symptoms and frequent nocturnal awakenings affecting exercise capacity.',
          characteristics: ['Daily daytime symptoms', 'Nighttime awakenings > 1 time/week', 'Daily SABA use', 'FEV1 60% - 80% predicted'],
          diagnosticCriteria: 'Indicates medium-dose ICS-LABA combination therapy',
        },
        {
          name: 'Severe Persistent Asthma',
          description: 'Continuous symptoms throughout the day severely limiting physical activities.',
          characteristics: ['Symptoms throughout the day', 'Nighttime awakenings nightly', 'Frequent exacerbations', 'FEV1 < 60% predicted'],
          diagnosticCriteria: 'Requires high-dose ICS-LABA plus add-on biologic or LAMA',
        },
      ],
      comparisonNotes:
        'GINA (Global Initiative for Asthma) guidelines now recommend that all adults and adolescents with asthma receive ICS-containing controller therapy to reduce the risk of severe exacerbations, rather than SABA-only treatment.',
    },

    pharmacotherapy: {
      treatmentObjectives: [
        'Achieve good symptom control and maintain normal activity levels including exercise',
        'Minimize future risk of asthma-related mortality, exacerbations, persistent airflow limitation, and treatment side effects',
      ],
      nonPharmacological: [
        'Inhaler technique training: verify proper device handling (MDI with spacer, DPI) at every clinical visit',
        'Trigger avoidance and smoking cessation programs for both patient and cohabitants',
      ],
      pharmacologicalOverview:
        'Asthma pharmacotherapy relies on two principal classes: Controllers (primarily Inhaled Corticosteroids to treat chronic inflammation) and Relievers (Rapid-acting bronchodilators to treat bronchoconstriction).',
      drugClasses: [
        {
          className: 'Inhaled Corticosteroids (ICS)',
          mechanism: 'Suppresses inflammatory gene transcription, reduces mucosal edema, eosinophilic infiltration, and capillary permeability in the airways.',
          examples: ['Budesonide', 'Fluticasone Propionate', 'Beclomethasone Dipropionate'],
          indications: 'Cornerstone controller medication for all persistent asthma severity stages',
          commonSideEffects: ['Oral candidiasis (thrush)', 'Dysphonia (hoarseness)', 'Throat irritation'],
          contraindications: ['Primary treatment of status asthmaticus without acute bronchodilators', 'Hypersensitivity'],
          monitoringParameters: ['Inhaler inhalation technique', 'Oral cavity inspection', 'Growth trajectory in pediatric patients'],
        },
        {
          className: 'Short-Acting Beta-2 Agonists (SABA)',
          mechanism: 'Stimulates beta-2 adrenergic receptors on bronchial smooth muscle, activating adenylate cyclase and inducing rapid bronchodilation.',
          examples: ['Salbutamol (Albuterol)', 'Terbutaline Sulfate'],
          indications: 'Rapid relief of acute bronchospasm and prophylaxis for exercise-induced bronchoconstriction',
          commonSideEffects: ['Fine skeletal muscle tremors', 'Palpitations and tachycardia', 'Hypokalemia at high doses'],
          contraindications: ['Tachyarrhythmias', 'Severe coronary artery disease cautions'],
          monitoringParameters: ['Frequency of reliever cannister refills (frequent refills signal poorly controlled disease)'],
        },
        {
          className: 'Long-Acting Beta-2 Agonists (LABA)',
          mechanism: 'Provides sustained bronchial smooth muscle relaxation for 12 to 24 hours via prolonged receptor binding.',
          examples: ['Formoterol Fumarate (fast onset)', 'Salmeterol Xinafoate'],
          indications: 'Add-on controller in combination with ICS; NEVER to be used as monotherapy without ICS',
          commonSideEffects: ['Tachycardia', 'Headache', 'Muscle cramps'],
          contraindications: ['Asthma monotherapy without concurrent ICS (Black Box Warning: increased asthma-related deaths)'],
          monitoringParameters: ['Symptom control', 'Cardiac rhythm in predisposed individuals'],
        },
      ],
      drugInteractionsWarning: [
        'Non-selective beta-blockers (e.g., Propranolol, Timolol eye drops) can precipitate fatal refractory bronchospasm and are contraindicated',
        'Aspirin and NSAIDs can trigger life-threatening acute bronchospasm in patients with Aspirin-Exacerbated Respiratory Disease (AERD)',
      ],
      treatmentMonitoring: [
        'Review asthma control using validated questionnaires (Asthma Control Test - ACT) at every consultation',
        'Assess inhaler technique physically: up to 80% of patients fail to use their inhalers correctly',
      ],
    },
  },
  {
    id: 'disease-coronary-artery-disease',
    name: 'Coronary Artery Disease',
    medicalName: 'Ischemic Heart Disease (Atherosclerotic CAD)',
    category: 'Cardiovascular',
    summary:
      'A pathological condition characterized by atherosclerotic plaque buildup within epicardial coronary arteries, leading to myocardial ischemia and potential acute coronary syndrome.',
    readTimeMinutes: 7,
    featured: false,
    reviewedBy: 'Dr. Robert Chen, Sp.JP, FIHA (Cardiology)',
    lastUpdated: 'February 2026',

    education: {
      definition:
        'Coronary Artery Disease (CAD) involves progressive narrowing or complete occlusion of the coronary arteries by atherosclerotic plaques consisting of lipids, inflammatory cells, and fibrous tissue, resulting in an imbalance between myocardial oxygen supply and demand.',
      causes: [
        'Endothelial injury initiated by hyperlipidemia, smoking toxins, and mechanical shear stress',
        'Transmigration and oxidation of LDL particles within the arterial intima',
        'Macrophage foam cell formation and recruitment of smooth muscle cells producing a fibrous cap',
        'Plaque rupture or erosion causing acute intraluminal thrombosis and myocardial infarction',
      ],
      riskFactors: [
        'Elevated circulating low-density lipoprotein cholesterol (LDL-C >= 160 mg/dL)',
        'Cigarette smoking and exposure to combustion toxins',
        'Systemic arterial hypertension and diabetes mellitus',
        'Premature family history of myocardial infarction (men < 55 yrs, women < 65 yrs)',
        'Chronic kidney disease and elevated high-sensitivity C-reactive protein (hs-CRP)',
      ],
      symptoms: {
        primary: [
          'Angina pectoris: substernal chest pressure, squeezing, or heaviness',
          'Radiation of discomfort to the left arm, shoulder, jaw, neck, or epigastrium',
          'Symptoms brought on predictably by physical exertion or emotional stress',
        ],
        secondary: [
          'Relief within 5 minutes of rest or sublingual nitroglycerin administration',
          'Diaphoresis (cold clammy sweating)',
          'Nausea, epigastric burning (atypical presentation common in women and diabetics)',
          'Unexplained exertional shortness of breath',
        ],
      },
      complications: [
        'Acute Myocardial Infarction (STEMI and NSTEMI)',
        'Malignant ventricular arrhythmias (Ventricular Tachycardia, Ventricular Fibrillation)',
        'Ischemic cardiomyopathy and chronic heart failure',
        'Sudden cardiac death',
      ],
      whenToSeekMedicalAttention: [
        'Chest pain lasting longer than 10-15 minutes or not relieved by rest and nitroglycerin',
        'Sudden severe crushing chest pain accompanied by lightheadedness and diaphoresis',
        'Syncope (fainting) or near-syncope with chest discomfort',
      ],
    },

    prevention: {
      lifestyleRecommendations: [
        'Strict lifelong tobacco abstinence including electronic nicotine delivery devices',
        'Adhere to a cardioprotective Mediterranean diet rich in extra virgin olive oil and unrefined plant foods',
        'Engage in supervised cardiac rehabilitation or structured aerobic exercise',
        'Achieve waist circumference < 94 cm in men, < 80 cm in women',
      ],
      dietaryGuidance: {
        recommended: [
          'Cold-water oily fish containing EPA and DHA omega-3s twice weekly',
          'High-fiber legumes, oats, and psyllium to lower LDL absorption',
          'Colorful vegetables containing polyphenols and antioxidants',
        ],
        limitOrAvoid: [
          'Processed meats (bacon, sausages, processed deli meats)',
          'Industrial trans-fats and palm oil rich in atherogenic palmitic acid',
          'Refined sugars and sugar-sweetened beverages',
        ],
      },
      physicalActivity: {
        recommendation:
          '30-60 minutes of moderate aerobic exercise (brisk walking, cycling) 5 days per week. Patients with established CAD should undergo a treadmill stress test prior to initiating vigorous regimens.',
        cautions: [
          'Avoid sudden isometric bursts or exercising in extreme cold conditions',
          'Immediately stop activity if chest tightness, palpitations, or lightheadedness occurs',
        ],
      },
      preventiveHealthMeasures: [
        'Annual cardiovascular risk stratification (SCORE2 / ASCVD Risk Estimator)',
        'Maintain strict medication adherence to antiplatelet and lipid-lowering therapies',
      ],
      routineHealthScreening: [
        {
          testName: 'Lipid Profile (Fasting LDL-C, Non-HDL, Triglycerides)',
          frequency: 'Every 3-6 months until at goal, then annually',
          targetRange: 'LDL-C < 55 mg/dL for very high risk secondary prevention',
        },
        {
          testName: 'Resting 12-Lead Electrocardiogram (ECG)',
          frequency: 'Annually or upon symptom changes',
          targetRange: 'No pathological Q-waves, ST-segment deviations, or T-wave inversions',
        },
      ],
    },

    classification: {
      overview:
        'CAD is clinically categorized into Chronic Coronary Syndromes (CCS) and Acute Coronary Syndromes (ACS).',
      types: [
        {
          name: 'Chronic Coronary Syndrome (Stable Angina)',
          description: 'Predictable exertional chest discomfort relieved reliably by rest or nitrates.',
          characteristics: ['Stable atherosclerotic plaque with intact fibrous cap', 'Fixed coronary lumen reduction >= 50-70%'],
          diagnosticCriteria: 'Documented exertional ischemia on stress test or coronary CTA',
        },
        {
          name: 'Unstable Angina (ACS)',
          description: 'Angina occurring at rest, new onset severe angina, or accelerating pattern.',
          characteristics: ['Plaque rupture with non-occlusive microthrombi', 'No cardiac biomarker elevation'],
          diagnosticCriteria: 'Clinical features without elevated Troponin levels',
        },
        {
          name: 'Non-ST-Elevation Myocardial Infarction (NSTEMI)',
          description: 'Myocardial necrosis resulting from prolonged partial coronary occlusion.',
          characteristics: ['Cardiac troponin elevation', 'ST depressions or T-wave inversions on ECG'],
          diagnosticCriteria: 'Positive high-sensitivity cardiac troponin with ischemic symptoms',
        },
        {
          name: 'ST-Elevation Myocardial Infarction (STEMI)',
          description: 'Full-thickness transmural myocardial infarction from acute complete coronary occlusion.',
          characteristics: ['Emergency reperfusion required (Primary PCI within 90 minutes)', 'Convex ST elevations on ECG'],
          diagnosticCriteria: 'New persistent ST elevations in >= 2 contiguous leads',
        },
      ],
      comparisonNotes:
        'ACS represents an acute medical emergency requiring urgent hospitalization and antiplatelet/anticoagulant therapy, while Chronic Coronary Syndrome focuses on medical optimization and risk factor control.',
    },

    pharmacotherapy: {
      treatmentObjectives: [
        'Relieve anginal symptoms and improve exercise tolerance',
        'Prevent major adverse cardiovascular events (MACE): fatal/nonfatal myocardial infarction',
        'Stabilize atherosclerotic plaques through aggressive lipid lowering and anti-inflammatory mechanisms',
      ],
      nonPharmacological: [
        'Cardiac rehabilitation comprehensive programs combining exercise, nutrition, and psychological support',
        'Percutaneous Coronary Intervention (PCI) with drug-eluting stents for refractory angina or ACS',
        'Coronary Artery Bypass Grafting (CABG) for multivessel and left main trunk disease',
      ],
      pharmacologicalOverview:
        'Standard medical therapy combines disease-modifying agents (Statins, Antiplatelets, ACEI/ARBs) with anti-anginal symptom controllers (Beta-blockers, CCBs, Nitrates).',
      drugClasses: [
        {
          className: 'HMG-CoA Reductase Inhibitors (Statins)',
          mechanism: 'Inhibits HMG-CoA reductase, the rate-limiting enzyme in cholesterol synthesis, upregulating hepatic LDL receptors and promoting plaque stabilization.',
          examples: ['Atorvastatin', 'Rosuvastatin', 'Simvastatin'],
          indications: 'Secondary prevention in all CAD patients regardless of baseline cholesterol levels',
          commonSideEffects: ['Myalgia (muscle ache)', 'Elevated transaminases (ALT/AST)', 'Mild elevation in glycemic levels'],
          contraindications: ['Active liver disease', 'Pregnancy and breastfeeding'],
          monitoringParameters: ['Baseline ALT/AST', 'Fasting lipid panel at 4-12 weeks after initiation', 'Creatine kinase (CK) if myositis suspected'],
        },
        {
          className: 'Antiplatelet Agents',
          mechanism: 'Irreversibly inhibits platelet cyclooxygenase-1 (Aspirin) or antagonizes platelet P2Y12 ADP receptors (Clopidogrel, Ticagrelor).',
          examples: ['Aspirin (Acetylsalicylic Acid)', 'Clopidogrel', 'Ticagrelor'],
          indications: 'Secondary prevention of arterial thrombotic events in stable CAD and post-PCI/ACS',
          commonSideEffects: ['Gastrointestinal ulceration/bleeding', 'Easy bruising, epistaxis'],
          contraindications: ['Active pathological gastrointestinal bleeding', 'Severe thrombocytopenia'],
          monitoringParameters: ['Complete blood count (hemoglobin)', 'Signs of occult GI bleeding'],
        },
        {
          className: 'Beta-Adrenergic Blockers',
          mechanism: 'Blocks cardiac beta-1 receptors, reducing heart rate, myocardial contractility, and systemic blood pressure, thereby decreasing myocardial oxygen consumption.',
          examples: ['Bisoprolol', 'Metoprolol Succinate', 'Carvedilol'],
          indications: 'First-line anti-anginal agent; reduces mortality post-myocardial infarction and in heart failure',
          commonSideEffects: ['Bradycardia', 'Fatigue, cold extremities', 'Bronchospasm in susceptible individuals'],
          contraindications: ['Severe sinus bradycardia (< 50 bpm)', 'Second or third-degree heart block without pacemaker', 'Cardiogenic shock'],
          monitoringParameters: ['Resting heart rate (target 55-60 bpm)', 'Blood pressure'],
        },
      ],
      drugInteractionsWarning: [
        'Concurrent use of Phosphodiesterase-5 inhibitors (e.g., Sildenafil, Tadalafil) with Nitrates produces life-threatening catastrophic hypotension',
        'Strong CYP3A4 inhibitors (e.g., Clarithromycin, Itraconazole) drastically increase circulating Statin levels, precipitating rhabdomyolysis',
      ],
      treatmentMonitoring: [
        'Assess compliance with dual antiplatelet therapy (DAPT) duration post-stent implantation',
        'Serial evaluations of functional capacity and anginal burden using Canadian Cardiovascular Society (CCS) grading',
      ],
    },
  },
];
