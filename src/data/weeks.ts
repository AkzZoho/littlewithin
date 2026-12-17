// Educational summaries with broad developmental wording. See the content
// policy for references, the review status, and measurement conventions.
const development = [
  ['The calendar begins', 'Gestational dating starts on the first day of the last menstrual period. An embryo is not yet present.'],
  ['Preparing for ovulation', 'Ovulation often occurs near the end of this week in a 28-day cycle. Timing varies, and an embryo may not yet be present.'],
  ['The earliest cells', 'If fertilization occurs, the first cells divide as they travel toward the uterus.'],
  ['Finding a place to grow', 'Around this stage, the early embryo may implant in the lining of the uterus.'],
  ['A tiny beginning', 'Early structures that will become the brain, spinal cord, and other organs begin to develop.'],
  ['The body takes shape', 'The head region begins to take shape, and early structures for the limbs start to appear.'],
  ['Buds become limbs', 'Arm and leg buds lengthen, and the developing brain continues to change quickly.'],
  ['Small features emerge', 'Early features of the face become more defined, and the structures that become fingers and toes develop.'],
  ['A growing little outline', 'The head is large relative to the body, and early joints and limbs continue developing.'],
  ['A new stage', 'The embryonic period is ending around this point. Major body structures are present and will continue developing.'],
  ['More defined limbs', 'Fingers and toes become more distinct as the hands and feet continue developing.'],
  ['Early movements', 'The fetus can make small movements, which are typically too subtle to feel at this point.'],
  ['Small structures, steady growth', 'The skeleton and muscles continue to develop, and the body gradually grows in proportion to the head.'],
  ['Into the second trimester', 'The neck becomes more defined as the head and body continue to grow.'],
  ['Bones continue developing', 'The skeleton is developing, and the limbs can make small movements.'],
  ['A little more coordination', 'As muscles and joints develop, limb movements become more coordinated.'],
  ['The skin is still thin', 'Skin layers are developing, and the body will gradually build up fat over the coming weeks.'],
  ['First flutters may be near', 'Some people start noticing movement in the second trimester. The timing varies between pregnancies.'],
  ['A protective layer', 'A protective coating called vernix begins to cover the skin around this stage.'],
  ['Little movements', 'Kicks, stretches, and turns continue to develop. You might begin to notice small flutters around this stage.'],
  ['Practicing swallowing', 'The fetus can swallow small amounts of amniotic fluid as the digestive system continues to develop.'],
  ['Fine new details', 'Fine hair called lanugo may cover parts of the body as the skin continues developing.'],
  ['Getting familiar with sound', 'The structures involved in hearing continue developing through the second trimester.'],
  ['Lungs still developing', 'Structures in the lungs continue to develop. They still have considerable growing to do before birth.'],
  ['Growing and changing', 'Movements can become more noticeable as the fetus grows and the muscles develop.'],
  ['The eyes keep developing', 'Eye structures continue maturing through this stage, even before the eyelids begin opening.'],
  ['More time awake and asleep', 'Periods of movement and rest may become easier to notice as the nervous system develops.'],
  ['Into the third trimester', 'The brain continues to develop, and the fetus gradually adds body fat.'],
  ['Steady growth', 'Muscles, bones, and other tissues continue maturing as the fetus grows.'],
  ['A rapidly developing brain', 'The brain continues growing and forming connections as the nervous system matures.'],
  ['More padding beneath the skin', 'Body fat builds up during the third trimester and will help with temperature regulation after birth.'],
  ['Practicing breathing movements', 'The fetus makes breathing-like movements while the lungs continue maturing.'],
  ['Developing sleep patterns', 'Periods of rest and activity continue as the brain and nervous system develop.'],
  ['More time to mature', 'The lungs and brain continue developing during these final weeks.'],
  ['Growing in a smaller space', 'The type of movement you notice can change as space becomes tighter. Movement should continue through late pregnancy.'],
  ['Preparing for birth', 'Many fetuses are head down by this stage, though position varies.'],
  ['The final stretch', 'The brain, lungs, and other systems continue developing in the weeks before birth.'],
  ['Adding the finishing layers', 'Body fat continues to accumulate as the fetus prepares for life outside the uterus.'],
  ['Full term begins', 'From 39 weeks through 40 weeks and 6 days is considered full term. The timing of birth varies.'],
  ['The estimated due week', 'An estimated due date corresponds to 40 weeks. Birth can occur before or after that date.'],
] as const

const referenceSizes: Record<number, { length: string; weight?: string }> = {
  12: { length: '5.4 cm' },
  16: { length: '11.6 cm' },
  20: { length: '25.6 cm' },
  24: { length: '30 cm', weight: '600 g' },
  28: { length: '37.6 cm' },
  32: { length: '42.4 cm' },
  36: { length: '47.4 cm' },
  40: { length: '51.2 cm' },
}

export const developmentReferences = {
  nhs: 'https://www.nhs.uk/start-for-life/pregnancy/week-by-week-guide-to-pregnancy/',
  acog: 'https://www.acog.org/womens-health/faqs/how-your-fetus-grows-during-pregnancy',
}

export const weeks = development.map(([title, description], index) => {
  const week = index + 1
  return { week, title, description, size: referenceSizes[week], hasModel: week === 20 }
})
