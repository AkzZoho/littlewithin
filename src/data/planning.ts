import type { SourceId } from './sources'

// Planning templates. Weeks are gestational weeks counted from the last period.
// Schedules are those the NHS describes; care elsewhere may differ, and every item
// can be ignored, edited or supplemented by the user.

export type ChecklistItem = { id: string; week: number; title: string; detail: string; source: SourceId }

export const checklist: ChecklistItem[] = [
  { id: 'folic-acid', week: 4, title: 'Take folic acid every day', detail: '400 micrograms a day until 12 weeks. Some people are advised a higher 5 mg dose by their doctor.', source: 'vitamins' },
  { id: 'vitamin-d', week: 4, title: 'Take vitamin D', detail: '10 micrograms a day. Ask whether to take it all year.', source: 'vitamins' },
  { id: 'refer', week: 5, title: 'Contact a midwife or doctor for pregnancy care', detail: 'Do this as soon as you know you are pregnant.', source: 'findingOut' },
  { id: 'medicines', week: 5, title: 'Review long-term conditions and medicines', detail: 'See your doctor soon. Don’t stop a prescribed medicine without advice.', source: 'findingOut' },
  { id: 'alcohol-smoking', week: 5, title: 'Stop alcohol and smoking', detail: 'It is safest not to drink alcohol in pregnancy, and not to smoke.', source: 'findingOut' },
  { id: 'food-safety', week: 5, title: 'Check which foods to avoid', detail: 'Includes limiting caffeine to 200 mg a day.', source: 'foods' },
  { id: 'booking', week: 8, title: 'Go to your booking appointment', detail: 'Usually between 8 and 12 weeks.', source: 'appointments' },
  { id: 'early-bloods', week: 8, title: 'Have the early blood tests offered to you', detail: 'Sickle cell and thalassaemia screening is best before 10 weeks.', source: 'screening' },
  { id: 'dating-scan', week: 10, title: 'Have your dating scan', detail: 'Usually between 10 and 14 weeks.', source: 'scan12' },
  { id: 'activity', week: 14, title: 'Plan regular gentle activity', detail: 'Aim for 150 minutes of moderate activity a week, if your midwife agrees.', source: 'exercise' },
  { id: 'check-16', week: 16, title: 'Attend your 16-week check', detail: 'Your screening results and next scan are discussed.', source: 'appointments' },
  { id: 'whooping-cough', week: 16, title: 'Ask about the whooping cough vaccine', detail: 'Can be given from 16 weeks, usually around 20 weeks.', source: 'vaccines' },
  { id: 'movements', week: 16, title: 'Get to know your baby’s movements', detail: 'Movements are usually first felt between 16 and 24 weeks.', source: 'movements' },
  { id: 'anomaly-scan', week: 18, title: 'Have your 20-week scan', detail: 'Usually between 18 and 21 weeks.', source: 'scan20' },
  { id: 'classes', week: 20, title: 'Look into antenatal classes', detail: 'Classes can help you prepare and meet other parents.', source: 'mentalHealth' },
  { id: 'birth-place', week: 24, title: 'Think about where to give birth', detail: 'Home, a midwifery unit, or a hospital. You can change your mind later.', source: 'whereToGiveBirth' },
  { id: 'check-28', week: 28, title: 'Attend your 28-week appointment', detail: 'Includes a blood test, and anti-D if you need it.', source: 'appointments' },
  { id: 'rsv', week: 28, title: 'Ask about the RSV vaccine', detail: 'Offered from 28 weeks.', source: 'vaccines' },
  { id: 'birth-plan', week: 30, title: 'Write your birth plan', detail: 'Talk your choices through with your midwife.', source: 'birthPlan' },
  { id: 'car-seat', week: 32, title: 'Get a car seat for the journey home', detail: 'Needed if you travel home by car.', source: 'bag' },
  { id: 'pack-bag', week: 35, title: 'Pack your hospital bag', detail: 'At least 3 weeks before your due date.', source: 'bag' },
  { id: 'labour-signs', week: 35, title: 'Learn the signs of labour', detail: 'And when to call your midwife or maternity unit.', source: 'labourSigns' },
  { id: 'phone-numbers', week: 35, title: 'Save your maternity unit’s phone number', detail: 'Keep it on your phone and in your bag.', source: 'labourSigns' },
  { id: 'after-40', week: 38, title: 'Ask about your choices if you go past 40 weeks', detail: 'This is discussed at your 38 and 40-week appointments.', source: 'appointments' },
]

export type Appointment = { id: string; from: number; to: number; title: string; detail: string; source: SourceId; note?: string }

export const appointments: Appointment[] = [
  { id: 'booking', from: 8, to: 12, title: 'Booking appointment', detail: 'About an hour with your midwife: your health and history, blood pressure, urine and blood tests.', source: 'appointments' },
  { id: 'early-bloods', from: 8, to: 12, title: 'Early blood tests', detail: 'Infection screening, and sickle cell and thalassaemia screening (best before 10 weeks).', source: 'screening' },
  { id: 'dating-scan', from: 10, to: 14, title: 'Dating scan', detail: 'Checks how many weeks pregnant you are and how the baby is developing. Combined screening can be done at the same time.', source: 'scan12' },
  { id: 'check-16', from: 16, to: 16, title: '16-week check', detail: 'Screening results, blood pressure and urine.', source: 'appointments' },
  { id: 'whooping-cough', from: 16, to: 32, title: 'Whooping cough vaccine', detail: 'Usually around 20 weeks; best before 32 weeks.', source: 'vaccines' },
  { id: 'anomaly-scan', from: 18, to: 21, title: '20-week scan', detail: 'Looks at how the baby is developing.', source: 'scan20' },
  { id: 'gdm', from: 24, to: 28, title: 'Gestational diabetes test', detail: 'Offered if you have a higher chance of gestational diabetes.', source: 'appointments', note: 'If offered' },
  { id: 'check-25', from: 25, to: 25, title: '25-week check', detail: 'Blood pressure, urine, measuring your bump, and your wellbeing.', source: 'appointments', note: 'First pregnancy' },
  { id: 'check-28', from: 28, to: 28, title: '28-week appointment', detail: 'Blood tests, and anti-D if your baby could be at risk of rhesus disease.', source: 'appointments' },
  { id: 'rsv', from: 28, to: 36, title: 'RSV vaccine', detail: 'Best from 28 weeks; it can still be given later.', source: 'vaccines' },
  { id: 'check-31', from: 31, to: 31, title: '31-week check', detail: 'Preparing for the birth, and routine checks.', source: 'appointments', note: 'First pregnancy' },
  { id: 'check-34', from: 34, to: 34, title: '34-week check', detail: 'Preparing for labour and birth, and routine checks.', source: 'appointments' },
  { id: 'check-36', from: 36, to: 36, title: '36-week check', detail: 'Your midwife checks the baby’s position.', source: 'appointments' },
  { id: 'check-38', from: 38, to: 38, title: '38-week check', detail: 'Routine checks and your options if you go past your due date.', source: 'appointments' },
  { id: 'check-40', from: 40, to: 40, title: '40-week check', detail: 'Routine checks and your options if you go past your due date.', source: 'appointments' },
  { id: 'check-41', from: 41, to: 41, title: '41-week check', detail: 'Your choices if you are still pregnant after 41 weeks.', source: 'appointments' },
]

export type BirthPlanQuestion = {
  id: string
  title: string
  hint?: string
  kind: 'text' | 'choice' | 'multiple'
  options?: { id: string; label: string; detail?: string }[]
}

export const birthPlanQuestions: BirthPlanQuestion[] = [
  { id: 'partner', kind: 'text', title: 'Who would you like with you?', hint: 'Your birth partner or partners.' },
  { id: 'place', kind: 'choice', title: 'Where would you like to give birth?', options: [
    { id: 'home', label: 'At home', detail: 'A midwife comes to you. Epidurals aren’t available.' },
    { id: 'midwifery-unit', label: 'Midwifery unit or birth centre', detail: 'A more homely setting run by midwives.' },
    { id: 'hospital', label: 'Hospital', detail: 'Doctors, anaesthetists and neonatal care are on site.' },
    { id: 'undecided', label: 'Not sure yet' },
  ] },
  { id: 'setting', kind: 'text', title: 'Equipment and surroundings', hint: 'For example a birth pool, mats or a beanbag, lighting, music.' },
  { id: 'moving', kind: 'text', title: 'Moving around and positions', hint: 'Whether you want to stay active, and positions you’d like to try.' },
  { id: 'pain-relief', kind: 'multiple', title: 'Pain relief you’d like to consider', hint: 'You may want more or less than you planned. Keep an open mind.', options: [
    { id: 'self-help', label: 'Breathing, relaxation and massage' },
    { id: 'water', label: 'Water or a birth pool' },
    { id: 'tens', label: 'TENS machine', detail: 'Small electrical pulses through pads on your back.' },
    { id: 'gas-and-air', label: 'Gas and air', detail: 'Breathed through a mouthpiece; you control it.' },
    { id: 'pethidine', label: 'Pethidine or diamorphine injection' },
    { id: 'remifentanil', label: 'Remifentanil', detail: 'Given into a vein; you press a button for each dose.' },
    { id: 'epidural', label: 'Epidural', detail: 'Numbs the pain; not available at home.' },
  ] },
  { id: 'assisted', kind: 'text', title: 'If you need help with the birth', hint: 'Who you’d like with you for a forceps or ventouse birth, or a caesarean.' },
  { id: 'skin-to-skin', kind: 'choice', title: 'Skin-to-skin contact straight after the birth', options: [
    { id: 'yes', label: 'Yes, please' }, { id: 'partner', label: 'With my birth partner' }, { id: 'discuss', label: 'I’d like to discuss it' },
  ] },
  { id: 'students', kind: 'choice', title: 'Trainee midwives and doctors', options: [
    { id: 'yes', label: 'They’re welcome' }, { id: 'ask', label: 'Please ask me first' }, { id: 'no', label: 'I’d prefer not' },
  ] },
  { id: 'feeding', kind: 'choice', title: 'How you plan to feed your baby', options: [
    { id: 'breast', label: 'Breastfeeding' }, { id: 'formula', label: 'Formula' }, { id: 'both', label: 'Both' }, { id: 'undecided', label: 'Not sure yet' },
  ] },
  { id: 'vitamin-k', kind: 'choice', title: 'Vitamin K for your baby', options: [
    { id: 'yes', label: 'Yes' }, { id: 'discuss', label: 'I’d like to discuss it' },
  ] },
  { id: 'other', kind: 'text', title: 'Anything else your team should know', hint: 'For example language, access needs, or cultural or religious wishes.' },
]

export type BagGroup = { id: string; title: string; items: { id: string; title: string }[] }

export const hospitalBag: BagGroup[] = [
  { id: 'parent', title: 'For you', items: [
    { id: 'notes', title: 'Birth plan and pregnancy notes' },
    { id: 'labour-clothes', title: 'Loose, comfortable clothes for labour' },
    { id: 'gown-slippers', title: 'Dressing gown and slippers' },
    { id: 'nightwear', title: 'Nightwear (front-opening if breastfeeding)' },
    { id: 'changes', title: 'Three changes of comfortable clothes' },
    { id: 'socks', title: 'Socks' },
    { id: 'underwear', title: 'Five or six pairs of knickers' },
    { id: 'bras', title: 'Two or three comfortable or nursing bras' },
    { id: 'breast-pads', title: 'Breast pads' },
    { id: 'maternity-pads', title: 'Two packs of super-absorbent pads' },
    { id: 'wash-bag', title: 'Wash bag: toothbrush, toothpaste, hairbrush, lip balm, deodorant, hair bands' },
    { id: 'towels', title: 'Towels' },
    { id: 'pillow', title: 'Your own pillow' },
    { id: 'snacks', title: 'Snacks, drinks and a water bottle' },
    { id: 'medicines', title: 'Any medicines you take' },
    { id: 'tens', title: 'TENS machine and spare batteries, if using one' },
    { id: 'pastimes', title: 'Books, music or podcasts' },
    { id: 'phone', title: 'Phone, charger and a long cable' },
    { id: 'glasses', title: 'Glasses or spare contact lenses' },
    { id: 'laundry-bag', title: 'A bag for dirty clothes' },
  ] },
  { id: 'baby', title: 'For your baby', items: [
    { id: 'vests', title: 'Bodysuits, vests and sleepsuits' },
    { id: 'going-home', title: 'An outfit for going home' },
    { id: 'hat', title: 'Hat, scratch mittens and socks' },
    { id: 'nappies', title: 'Nappies' },
    { id: 'wipes', title: 'Cotton wool or wipes' },
    { id: 'muslins', title: 'Muslin squares' },
    { id: 'blanket', title: 'Blanket or shawl' },
    { id: 'car-seat', title: 'Car seat for the journey home' },
  ] },
  { id: 'partner', title: 'For your birth partner', items: [
    { id: 'clothes', title: 'A change of clothes' },
    { id: 'toiletries', title: 'Toothbrush, toothpaste and deodorant' },
    { id: 'phone', title: 'Phone and charger' },
    { id: 'snacks', title: 'Snacks and drinks' },
    { id: 'swimwear', title: 'Swimwear, if you’re using a birth pool' },
    { id: 'change', title: 'Change for parking and vending machines' },
  ] },
]
