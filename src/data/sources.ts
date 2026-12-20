// NHS pages the planning and guide content is drawn from. All were read on
// 21 December 2026. Clinical review of the wording is pending (see the medical
// content policy).
export const sources = {
  appointments: { label: 'NHS: Your antenatal appointments', url: 'https://www.nhs.uk/pregnancy/your-pregnancy-care/your-antenatal-appointments/' },
  screening: { label: 'NHS: Screening tests in pregnancy', url: 'https://www.nhs.uk/pregnancy/your-pregnancy-care/screening-tests/' },
  scan12: { label: 'NHS: 12-week scan', url: 'https://www.nhs.uk/pregnancy/your-pregnancy-care/12-week-scan/' },
  scan20: { label: 'NHS: 20-week scan', url: 'https://www.nhs.uk/pregnancy/your-pregnancy-care/20-week-scan/' },
  vaccines: { label: 'NHS: Vaccinations in pregnancy', url: 'https://www.nhs.uk/pregnancy/keeping-well/vaccinations/' },
  vitamins: { label: 'NHS: Vitamins and supplements in pregnancy', url: 'https://www.nhs.uk/pregnancy/keeping-well/pregnancy-vitamins-and-supplements/' },
  foods: { label: 'NHS: Foods to avoid in pregnancy', url: 'https://www.nhs.uk/pregnancy/keeping-well/foods-to-avoid/' },
  exercise: { label: 'NHS: Exercise in pregnancy', url: 'https://www.nhs.uk/pregnancy/keeping-well/exercise/' },
  movements: { label: 'NHS: Your baby’s movements', url: 'https://www.nhs.uk/pregnancy/keeping-well/your-babys-movements/' },
  mentalHealth: { label: 'NHS: Mental health in pregnancy', url: 'https://www.nhs.uk/pregnancy/keeping-well/mental-health/' },
  weightGain: { label: 'NHS: Weight gain in pregnancy', url: 'https://www.nhs.uk/pregnancy/keeping-well/weight-gain/' },
  findingOut: { label: 'NHS: Finding out you’re pregnant', url: 'https://www.nhs.uk/pregnancy/finding-out/finding-out-you-are-pregnant/' },
  getHelp: { label: 'NHS: Pregnancy symptoms you need to get help for', url: 'https://www.nhs.uk/pregnancy/common-symptoms/pregnancy-symptoms-you-need-to-get-help-for/' },
  preEclampsia: { label: 'NHS: Pre-eclampsia', url: 'https://www.nhs.uk/conditions/pre-eclampsia/' },
  bag: { label: 'NHS: Pack your bag for labour', url: 'https://www.nhs.uk/pregnancy/labour-and-birth/preparing-for-the-birth/pack-your-bag-for-labour/' },
  birthPlan: { label: 'NHS: How to make a birth plan', url: 'https://www.nhs.uk/pregnancy/labour-and-birth/preparing-for-the-birth/how-to-make-a-birth-plan/' },
  whereToGiveBirth: { label: 'NHS: Where to give birth', url: 'https://www.nhs.uk/pregnancy/labour-and-birth/preparing-for-the-birth/where-to-give-birth-the-options/' },
  labourSigns: { label: 'NHS: Signs that labour has begun', url: 'https://www.nhs.uk/pregnancy/labour-and-birth/signs-of-labour/signs-that-labour-has-begun/' },
  painRelief: { label: 'NHS: Pain relief in labour', url: 'https://www.nhs.uk/pregnancy/labour-and-birth/what-happens/pain-relief-in-labour/' },
} as const

export type SourceId = keyof typeof sources
