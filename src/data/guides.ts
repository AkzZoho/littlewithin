import type { SourceId } from './sources'

// Short educational guides, paraphrased from the NHS pages in ./sources.
// `weeks` is the range in which a guide is suggested for the selected week.

export type Guide = {
  id: string
  title: string
  summary: string
  weeks: [number, number]
  topic: 'Health' | 'Care' | 'Wellbeing' | 'Birth'
  points: string[]
  sources: SourceId[]
}

export const guides: Guide[] = [
  { id: 'first-steps', title: 'First steps after a positive test', topic: 'Care', weeks: [3, 10],
    summary: 'Who to contact, and what to start and stop.',
    points: [
      'Contact a midwife or doctor for pregnancy care as soon as you know you are pregnant.',
      'If you have a long-term condition or take regular medicine, see your doctor soon. Don’t stop a prescribed medicine without talking to them first.',
      'Start folic acid and vitamin D if you haven’t already.',
      'It is safest not to drink alcohol. Stop smoking, and avoid recreational drugs.',
    ],
    sources: ['findingOut'] },
  { id: 'vitamins', title: 'Vitamins and supplements', topic: 'Health', weeks: [1, 14],
    summary: 'Folic acid, vitamin D, and what to avoid.',
    points: [
      'Folic acid: 400 micrograms every day, ideally from 3 months before conceiving, until 12 weeks.',
      'A doctor may prescribe a higher 5 mg dose, for example if you have diabetes, take epilepsy medicine, or you or a close relative has had a neural tube defect.',
      'Vitamin D: 10 micrograms a day. Take it all year if you spend little time outdoors, usually cover your skin, or have darker skin.',
      'Avoid supplements containing vitamin A (retinol), including cod liver oil, and avoid liver.',
      'Iron levels are checked at your booking appointment and around 28 weeks. Take iron only if your midwife or doctor recommends it.',
    ],
    sources: ['vitamins'] },
  { id: 'food', title: 'Food and drink safety', topic: 'Health', weeks: [1, 42],
    summary: 'Foods to avoid, and limits on caffeine and fish.',
    points: [
      'Avoid unpasteurised milk and dairy, raw or undercooked meat, liver, game, and raw fish or shellfish.',
      'Soft mould-ripened cheeses (like brie) and soft blue cheeses are fine only if cooked until steaming hot.',
      'Cook cold cured meats and cold-smoked fish until steaming. Avoid shark, swordfish and marlin.',
      'Eat no more than two portions of oily fish a week, and no more than four cans of tuna or two tuna steaks.',
      'Limit caffeine to 200 mg a day. A mug of instant coffee has about 100 mg and a mug of tea about 75 mg.',
      'It is safest not to drink any alcohol.',
    ],
    sources: ['foods'] },
  { id: 'activity', title: 'Staying active', topic: 'Health', weeks: [1, 42],
    summary: 'How much, what’s safe, and what to avoid.',
    points: [
      'Aim for 150 minutes of moderate activity a week, plus strengthening exercises twice a week. Moderate means you can talk but not sing.',
      'Walking, swimming, yoga and gentle strength training are good choices. If you’re new to exercise, start with 10 minutes a day.',
      'Don’t take up a strenuous new sport. Avoid contact sports, activities where you could fall, and scuba diving.',
      'Later in pregnancy, avoid lying flat on your back for long.',
      'Stop if you feel uncomfortable, too hot or unwell.',
    ],
    sources: ['exercise'] },
  { id: 'screening', title: 'Scans and screening tests', topic: 'Care', weeks: [6, 22],
    summary: 'The early blood tests and your two routine scans.',
    points: [
      'Blood tests for infections are usually offered between 8 and 12 weeks. Sickle cell and thalassaemia screening is best before 10 weeks.',
      'The dating scan is usually between 10 and 14 weeks. It checks how far along you are and how many babies there are.',
      'Screening for Down’s, Edwards’ and Patau’s syndromes can be done at the same time. Every screening test is your choice.',
      'The 20-week scan is usually between 18 and 21 weeks and looks closely at how the baby is developing.',
      'Tell your midwife if you’re 18 to 23 weeks and haven’t been offered the 20-week scan.',
    ],
    sources: ['screening', 'scan12', 'scan20'] },
  { id: 'vaccines', title: 'Vaccines in pregnancy', topic: 'Care', weeks: [14, 40],
    summary: 'Whooping cough, RSV and flu.',
    points: [
      'Whooping cough: from 16 weeks, usually around 20 weeks. Best before 32 weeks, but it can be given later.',
      'RSV: offered from 28 weeks. It can still be given later, up until you go into labour.',
      'Flu: the flu vaccine is recommended in pregnancy. Ask your midwife or GP when it’s available.',
      'Ask your midwife or GP surgery if you haven’t been offered these by 20 weeks (whooping cough) or 28 weeks (RSV).',
    ],
    sources: ['vaccines'] },
  { id: 'movements', title: 'Your baby’s movements', topic: 'Health', weeks: [16, 42],
    summary: 'When you’ll feel them, and when to call.',
    points: [
      'Most people first feel movements between 16 and 24 weeks, often later in a first pregnancy. Tell your midwife if you haven’t felt any by 24 weeks.',
      'There is no set number of kicks to count. Get to know your baby’s usual pattern.',
      'Babies keep moving right up to and during labour.',
      'If movements slow down, stop or change, call your midwife or maternity unit straight away, even at night. Don’t wait until the next day.',
      'Don’t use a home heartbeat monitor to reassure yourself.',
    ],
    sources: ['movements'] },
  { id: 'weight', title: 'Weight gain', topic: 'Health', weeks: [12, 42],
    summary: 'What’s typical and why it matters.',
    points: [
      'Most people gain between 10 and 12.5 kg (22 to 28 lb) in pregnancy, mostly after 20 weeks.',
      'Pregnancy isn’t the time to diet. Eat a balanced diet and keep active.',
      'Your midwife may give you extra advice if your BMI is above 30 or below 18.5.',
    ],
    sources: ['weightGain'] },
  { id: 'mental-health', title: 'Looking after your mental health', topic: 'Wellbeing', weeks: [1, 42],
    summary: 'Common feelings, and where to get support.',
    points: [
      'Pregnancy can be stressful. Depression and anxiety can start in pregnancy, or come back if you’ve had them before.',
      'Talk to someone you trust, keep active, eat well, and make time for things you enjoy.',
      'Be open with your midwife or GP about how you feel. Talking therapies and, sometimes, medicine can help.',
      'Don’t stop a prescribed mental health medicine without talking to your doctor.',
    ],
    sources: ['mentalHealth'] },
  { id: 'where-to-give-birth', title: 'Where to give birth', topic: 'Birth', weeks: [20, 36],
    summary: 'Home, a midwifery unit, or a hospital.',
    points: [
      'Home: usually suggested for a straightforward pregnancy. A midwife comes to you, and you’ll transfer to hospital if needed.',
      'Midwifery unit or birth centre: a more homely setting run by midwives. A unit away from a hospital has no doctors or epidurals on site.',
      'Hospital: doctors, anaesthetists and neonatal care are available. It’s the safest place if your pregnancy is higher risk.',
      'You can change your mind at any time.',
    ],
    sources: ['whereToGiveBirth'] },
  { id: 'birth-plan', title: 'Making a birth plan', topic: 'Birth', weeks: [26, 38],
    summary: 'What to include, and why to stay flexible.',
    points: [
      'A birth plan tells your midwives and doctors what you’d like during labour and birth.',
      'It can cover your birth partner, where you give birth, pain relief, positions, skin-to-skin contact, feeding and vitamin K.',
      'Talk your choices through with your midwife.',
      'Births don’t always go to plan. Your midwife will help you decide what’s safest if things change.',
    ],
    sources: ['birthPlan'] },
  { id: 'pain-relief', title: 'Pain relief in labour', topic: 'Birth', weeks: [26, 42],
    summary: 'The options, from breathing to an epidural.',
    points: [
      'Self-help: learning about labour, breathing, moving around, massage and a warm bath can all help.',
      'Gas and air is breathed in through a mouthpiece; you control how much you use.',
      'Pethidine or diamorphine is an injection that eases pain and can help you relax.',
      'An epidural numbs the pain and is given by an anaesthetist. It isn’t available at home or in a midwifery unit away from a hospital.',
      'TENS sends small electrical pulses through pads on your back. It hasn’t been shown to help much in active labour.',
    ],
    sources: ['painRelief'] },
  { id: 'labour-signs', title: 'Signs that labour has started', topic: 'Birth', weeks: [32, 42],
    summary: 'What to look for, and when to call.',
    points: [
      'Signs include contractions or tightenings, a “show” of mucus, backache, needing the toilet, and your waters breaking.',
      'Call your midwife or maternity unit if you think you’re in labour, or your contractions come every 5 minutes or more often.',
      'If your waters break, use a pad (not a tampon) and call your midwife. Tell them straight away if the fluid is coloured, smells, or has blood in it.',
      'Call straight away if you bleed, your baby moves less, you’re under 37 weeks, or a contraction lasts longer than 2 minutes.',
    ],
    sources: ['labourSigns'] },
]

/** Symptoms the NHS says need checking straight away. Shown with every guide list. */
export const urgentSigns = {
  points: [
    'Bleeding from the vagina, or fluid leaking',
    'Your baby moving less, or a change in their pattern of movements',
    'A severe headache that doesn’t go away with simple painkillers',
    'Problems with your vision, such as blurring or flashing lights',
    'Pain just below your ribs, or other pain that worries you',
    'Sudden swelling of your face, hands or feet',
    'Sudden shortness of breath, or chest pain',
    'A high temperature (38°C or above), or very severe vomiting',
  ],
  sources: ['getHelp', 'preEclampsia', 'movements'] as SourceId[],
}
