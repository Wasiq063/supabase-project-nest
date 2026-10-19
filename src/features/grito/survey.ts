import { z } from 'zod';
export const questions = [
{key:'participant_type', label:'Which best describes you?', options:['Habib University student','Habib University faculty or staff','Student at another university','Working professional','Other'], step:0},
{key:'workout_frequency', label:'How often do you currently work out?', options:['4–6 times per week','2–3 times per week','Once per week','Less than once per week',"I don’t currently work out"], step:0},
{key:'current_protein_method', label:'How do you currently manage your protein intake?', options:['I prepare shakes using a tub of protein powder','I carry individual servings of powder','I purchase single servings from a shop or other seller','I use ready-to-drink protein products','I rely primarily on regular food or protein snacks',"I don’t currently use protein supplements",'Other'], multi:true, step:0},
{key:'main_barriers', label:'What is the biggest inconvenience, if any?', options:['The upfront cost of buying protein in bulk','Carrying powder and equipment through the day','Preparing and mixing a shake','Cleaning a shaker bottle','Finding a convenient place or time to obtain a shake','Concerns about ingredient quality or product authenticity',"I don’t face these problems",'Other'], multi:true, max:2, step:0},
{key:'preferred_product', label:'Which option would you be most interested in trying?', options:['Chocolate Whey Shake','Vanilla Whey Shake','Whey + Creatine Option','None of these','Not sure'], step:1},
{key:'purchase_likelihood_650', label:'If a single-serving chocolate or vanilla whey shake were available on campus at PKR 650, how likely would you be to buy one?', options:['Definitely would buy','Probably would buy','Not sure','Probably would not buy','Definitely would not buy'], step:1},
{key:'acceptable_price_band', label:'What price would you personally consider acceptable for one serving?', options:['PKR 400 or less','PKR 401–500','PKR 501–600','PKR 601–649','PKR 650','More than PKR 650','I would not buy one at any of these prices','Not sure'], step:1},
{key:'intended_purchase_frequency', label:'How frequently might you purchase a shake if the service met your expectations?', options:['Less than once per week','Once per week','2–3 times per week','4–5 times per week','6 or more times per week',"I don’t know yet",'I would not purchase one'], step:1},
{key:'preferred_purchase_model', label:'Which purchasing arrangement would you prefer?', options:['Individual purchases, whenever I need one','A possible 3-serving weekly plan','A possible 5-serving weekly plan','No subscription','Not sure'], step:1},
{key:'pickup_preference', label:'How would you prefer to collect a shake?', options:['Near the university gym','At a designated campus pickup point','Through a pre-arranged collection time','Another arrangement','I would not use the service'], step:1},
{key:'trust_requirements', label:'What would you need to trust the product?', options:['A clear ingredient list','Accurate nutritional information','A recognizable and verifiable ingredient supplier','A clear, credible cleaning and sanitation process','Appropriate handling and storage information','A chance to try a sample before deciding','Other'], multi:true, step:2},
{key:'reusable_shaker_interest', label:'Would you be comfortable using a reusable shaker with a refundable security deposit?', options:['Yes','Maybe, depending on the deposit','Maybe, depending on the cleaning process','No','Not sure'], step:2},
{key:'acceptable_deposit_preference', label:'What refundable deposit would you consider acceptable?', options:['I would only use a shaker without a deposit','PKR 100','PKR 200','PKR 300','PKR 500 or more','It depends on the arrangement','Not sure'], step:2},
{key:'research_source', label:'Where are you viewing this prototype?', options:['A validation workshop','A link shared directly with me','WhatsApp or a student group','Instagram or another social platform','Other'], step:2},
{key:'pilot_contact_interest', label:'Would you like to be contacted if we organize a possible future product trial?', options:['Yes, contact me about a future trial','No, I only want to submit feedback'], step:2},
] as const;
export type Answers = Record<string,string|string[]>;
const fields: Record<string,z.ZodTypeAny> = {};
for (const q of questions) {
 const choice = z.string().refine(v => (q.options as readonly string[]).includes(v),'Choose one of the available answers.');
 fields[q.key] = 'multi' in q ? z.array(choice).min(1,'Choose at least one answer.').max('max' in q ? q.max : q.options.length) : q.key === 'acceptable_deposit_preference' ? choice.nullable().optional() : choice;
}
fields['main_reason']=z.string().max(800).optional();
fields['website']=z.string().max(0).optional();
export const surveySchema=z.object(fields).superRefine((v,ctx)=>{if(v['reusable_shaker_interest']==='Maybe, depending on the deposit' && !v['acceptable_deposit_preference']) ctx.addIssue({code:'custom',path:['acceptable_deposit_preference'],message:'Please select a deposit preference.'});});
export const contactSchema=z.object({email:z.string().trim().max(254).email().or(z.literal('')),whatsapp_number:z.string().trim().regex(/^\+?[0-9]{7,15}$/).or(z.literal('')),contact_consent:z.literal(true),website:z.string().max(0).optional()}).refine(v=>!!v.email||!!v.whatsapp_number,'Provide a valid email or WhatsApp number.');
export const eventNames=['landing_view','product_selected','feedback_cta_clicked','feedback_form_started','feedback_form_submitted','pilot_contact_form_started','pilot_contact_submitted'] as const;
export function visibleQuestions(step:number,answers:Answers){return questions.filter(q=>q.step===step && (q.key!=='acceptable_deposit_preference'||answers['reusable_shaker_interest']==='Maybe, depending on the deposit'));}
export function missingAnswers(step:number,answers:Answers){return visibleQuestions(step,answers).filter(q=>!answers[q.key] || answers[q.key]?.length===0).map(q=>q.key);}
