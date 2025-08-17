import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main(){
  const survey = await prisma.survey.create({
    data: {
      title: 'Waterlily Intake Survey',
      description: 'Collect demographic, health, and financial information for LTC prediction.'
    }
  });

  let order = 1;
  const q = (data: any) => prisma.question.create({ data: { ...data, surveyId: survey.id, order: order++ }});

  // Demographic
  await q({ type: 'TEXT', title: 'First Name', description: 'Your given name', required: true });
  await q({ type: 'TEXT', title: 'Last Name', description: 'Your family name', required: true });
  await q({ type: 'NUMBER', title: 'Age', description: 'Your age in years', required: true });
  await q({ type: 'SELECT', title: 'Gender', description: 'Select your gender', options: ['Female','Male','Non-binary','Prefer not to say'], required: false });
  await q({ type: 'TEXT', title: 'ZIP Code', description: 'US postal code', required: true });

  // Health
  await q({ type: 'RADIO', title: 'Do you smoke?', description: 'Current smoking status', options: ['Yes','No'], required: true });
  await q({ type: 'CHECKBOXES', title: 'Chronic Conditions', description: 'Select any that apply', options: ['Diabetes','Hypertension','Heart Disease','COPD','Arthritis','None'], required: false });
  await q({ type: 'NUMBER', title: 'Height (cm)', description: 'Enter your height in centimeters', required: false });
  await q({ type: 'NUMBER', title: 'Weight (kg)', description: 'Enter your weight in kilograms', required: false });

  // Financial
  await q({ type: 'NUMBER', title: 'Annual Household Income (USD)', description: 'Approximate', required: false });
  await q({ type: 'SELECT', title: 'Primary Insurance', description: 'Select one', options: ['Private','Medicare','Medicaid','Uninsured'], required: true });
  await q({ type: 'RADIO', title: 'Do you have long-term care insurance?', options: ['Yes','No','Unsure'], required: false });
  await q({ type: 'DATE', title: 'Date of Survey', description: 'Today’s date', required: true });

  console.log(`Seeded survey with id ${survey.id}`);
}

main()
  .catch((e)=>{ console.error(e); process.exit(1); })
  .finally(()=> prisma.$disconnect());
