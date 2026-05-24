import { defineEventHandler, readBody } from 'h3';
import { eq, inArray } from 'drizzle-orm';
import { useDb } from '../utils/db';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const symptom = body?.symptom?.trim() || '';

  if (!symptom) {
    return {
      success: false,
      message: 'Please provide a symptom description.'
    };
  }

  const { db, schema } = useDb();

  // 1. Retrieve active customer profile from Supabase (defaulting to C001)
  const customerId = body?.customerId || 'C001';
  const customerRecord = await db.select()
    .from(schema.customers)
    .where(eq(schema.customers.id, customerId))
    .limit(1);
  const activeCustomer = customerRecord[0] || null;

  // 2. Retrieve all products from Supabase to recommend
  const dbProducts = await db.select().from(schema.products);
  const catalogList = dbProducts.map((p: any) => ({
    id: p.id,
    name: p.name,
    brand: p.brand,
    description: p.description,
    category: p.category,
    price: p.price,
    stock: p.stock
  }));

  // 3. Retrieve all symptoms FAQ from Supabase as knowledge reference
  const dbFaqs = await db.select().from(schema.symptomsFaq);
  const faqsList = dbFaqs.map((f: any) => ({
    symptom: f.symptom,
    keywords: f.keywords,
    description: f.description,
    advice: f.advice,
    relatedProducts: f.relatedProducts
  }));

  const apiKey = process.env.GEMINI_API_KEY || '';

  if (apiKey) {
    try {
      console.log(`Calling Gemini API to analyze symptom: "${symptom}"`);
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

      const prompt = `
You are a highly qualified medical AI assistant at PharmaHub 360.
Analyze the following patient's symptom query and provide a structured diagnosis and product recommendation.

Symptom query: "${symptom}"

Patient Profile (personalize your explanation and check warnings for this profile):
- Age Group: ${activeCustomer?.ageGroup || 'Unknown'}
- Gender: ${activeCustomer?.gender || 'Unknown'}
- Existing Health Conditions: ${JSON.stringify(activeCustomer?.healthConditions || [])}

Available products in our catalog (recommend ONLY from this list using their exact ID):
${JSON.stringify(catalogList, null, 2)}

Existing Symptoms FAQ reference (use this as guidance if relevant):
${JSON.stringify(faqsList, null, 2)}

Provide your response in JSON format matching the following schema:
{
  "title": "Symptom Title (in Thai, e.g., อาการ: ท้องเสีย)",
  "description": "Short explanation of the symptom, causes, and mechanisms, tailored to the patient's profile if relevant (in Thai)",
  "icon": "Material symbol icon name that represents the symptom (e.g. coronavirus, sick, water_drop, gastroenterology, local_pharmacy)",
  "advice": [
    { "text": "First aid advice 1 (in Thai)", "type": "info" },
    { "text": "First aid advice 2 (in Thai)", "type": "check" },
    { "text": "Warning sign or personalized caution based on profile (in Thai)", "type": "warning" }
  ],
  "recommendedProductIds": ["P001", "P013"]
}

Output ONLY the JSON object. Do not include markdown code block formatting (such as \`\`\`json) in your raw response text.
`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt
                }
              ]
            }
          ],
          generationConfig: {
            responseMimeType: 'application/json'
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Gemini API returned status: ${response.status}`);
      }

      const jsonResult = await response.json();
      const rawText = jsonResult.candidates?.[0]?.content?.parts?.[0]?.text || '';
      
      console.log('Gemini raw text:', rawText);
      const parsedData = JSON.parse(rawText.trim());

      // Fetch recommended products details
      let recommendedProducts: any[] = [];
      const productIds = (parsedData.recommendedProductIds || []).filter((id: string) => 
        catalogList.some((item: any) => item.id === id)
      );

      if (productIds.length > 0) {
        recommendedProducts = await db.select()
          .from(schema.products)
          .where(inArray(schema.products.id, productIds));
      }

      const iconMap: Record<string, string> = {
        'info': 'check_circle',
        'check': 'check_circle',
        'warning': 'warning'
      };

      return {
        success: true,
        source: 'gemini-ai',
        title: parsedData.title || `อาการ: ${symptom}`,
        description: parsedData.description || 'ไม่ระบุคำอธิบาย',
        icon: parsedData.icon || 'sick',
        advice: (parsedData.advice || []).map((a: any) => ({
          icon: iconMap[a.type] || 'check_circle',
          text: a.text,
          iconColorClass: a.type === 'warning' ? 'text-error' : (a.type === 'check' ? 'text-secondary' : 'text-primary')
        })),
        products: recommendedProducts
      };

    } catch (err) {
      console.error('Error calling Gemini API, falling back to database query...', err);
    }
  }

  // Fallback to database FAQs
  console.log('Using database fallback for symptom matching...');
  
  const matchedFaq = dbFaqs.find((f: any) => {
    const symLower = symptom.toLowerCase();
    const matchesSymptomName = f.symptom.toLowerCase().includes(symLower) || symLower.includes(f.symptom.toLowerCase());
    const matchesKeywords = f.keywords && f.keywords.some((k: string) => 
      symLower.includes(k.toLowerCase()) || k.toLowerCase().includes(symLower)
    );
    return matchesSymptomName || matchesKeywords;
  });

  if (matchedFaq) {
    let matchedProducts: any[] = [];
    const relatedProducts = matchedFaq.relatedProducts || [];
    
    if (relatedProducts.length > 0) {
      matchedProducts = await db.select()
        .from(schema.products)
        .where(inArray(schema.products.id, relatedProducts));
    }

    return {
      success: true,
      source: 'database-faq',
      title: `อาการ: ${matchedFaq.symptom}`,
      description: matchedFaq.description,
      icon: 'coronavirus',
      advice: [
        { icon: 'check_circle', text: matchedFaq.advice, iconColorClass: 'text-secondary' },
        { icon: 'warning', text: 'คำแนะนำนี้เป็นข้อมูลเบื้องต้นเท่านั้น ไม่ใช่การวินิจฉัยโรค', iconColorClass: 'text-error' }
      ],
      products: matchedProducts
    };
  }

  // Final catch-all default response
  return {
    success: true,
    source: 'mock-fallback',
    title: `อาการ: ${symptom}`,
    description: `ตรวจไม่พบข้อมูลอาการ "${symptom}" ในคลังข้อมูลหลัก แนะนำให้พักผ่อนให้เพียงพอ ดื่มน้ำสะอาด และสังเกตอาการอย่างใกล้ชิด`,
    icon: 'help',
    advice: [
      { icon: 'check_circle', text: 'โปรดตั้งค่า GEMINI_API_KEY ในไฟล์ .env เพื่อเปิดใช้งานระบบการวิเคราะห์และแนะนำยาด้วย AI อย่างสมบูรณ์', iconColorClass: 'text-secondary' },
      { icon: 'warning', text: 'หากอาการแย่ลงหรือทวีความรุนแรง โปรดพบแพทย์ทันที', iconColorClass: 'text-error' }
    ],
    products: []
  };
});
