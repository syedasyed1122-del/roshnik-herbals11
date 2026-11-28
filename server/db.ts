import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

export interface ProductRecord {
  id: string;
  name: string;
  slug: string;
  short_description: string;
  full_description: string;
  image_url: string;
  gallery_images: string[];
  category_id: string;
  ingredients: string;
  intended_use: string;
  directions: string;
  warnings: string;
  storage_instructions: string;
  price: number | null;
  availability_status: 'in_stock' | 'low_stock' | 'out_of_stock' | 'made_to_order';
  is_featured: boolean;
  status: 'published' | 'draft';
  seo_title?: string;
  seo_description?: string;
  created_at: string;
  updated_at: string;
}

export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  created_at: string;
}

export interface AdminUserRecord {
  id: string;
  email: string;
  password_hash: string;
  role: 'admin';
  reset_token?: string | null;
  reset_token_expiry?: number | null;
  created_at: string;
  updated_at: string;
}

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  status: 'new' | 'in_progress' | 'resolved';
  created_at: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  heroHeading: string;
  heroSubtitle: string;
  aboutMission: string;
  aboutStory: string;
  aboutValues: string[];
  contactEmail: string;
  contactPhone: string;
  contactWhatsApp: string;
  businessAddress: string;
  businessHours: string;
  socialInstagram: string;
  socialFacebook: string;
  socialTwitter: string;
  footerDisclaimer: string;
  faqs: FAQItem[];
  updated_at: string;
}

export interface DatabaseSchema {
  products: ProductRecord[];
  categories: CategoryRecord[];
  admin_users: AdminUserRecord[];
  inquiries: InquiryRecord[];
  settings: SiteSettings;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
export const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');

// Ensure directories exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

let dbCache: DatabaseSchema | null = null;

function getInitialData(): DatabaseSchema {
  const salt = bcrypt.genSaltSync(10);
  const defaultAdminHash = bcrypt.hashSync('samanhasni123', salt);

  const categories: CategoryRecord[] = [
    {
      id: 'cat-vitality',
      name: 'Vitality & Restorative Tonics',
      slug: 'vitality-tonics',
      description: 'Adaptogenic roots and invigorating herbal extracts to promote stamina and balance.',
      created_at: '2026-01-01T08:00:00Z',
    },
    {
      id: 'cat-joints',
      name: 'Joint & Mobility Support',
      slug: 'joint-mobility',
      description: 'Traditional rhizomes and comforting herbal oils designed for bodily flexibility.',
      created_at: '2026-01-01T08:00:00Z',
    },
    {
      id: 'cat-digestive',
      name: 'Digestive Health & Metabolism',
      slug: 'digestive-health',
      description: 'Gentle fruit myrobalans and soothing seeds to support gut harmony.',
      created_at: '2026-01-01T08:00:00Z',
    },
    {
      id: 'cat-respiratory',
      name: 'Respiratory & Seasonal Wellness',
      slug: 'respiratory-wellness',
      description: 'Botanical syrups and warming herbs traditionally used for soothing airways.',
      created_at: '2026-01-01T08:00:00Z',
    },
    {
      id: 'cat-infusions',
      name: 'Daily Herbal Infusions',
      slug: 'herbal-infusions',
      description: 'Hand-picked floral and leaf tisanes for mindful daily hydration.',
      created_at: '2026-01-01T08:00:00Z',
    },
  ];

  const products: ProductRecord[] = [
    {
      id: 'prod-ashwagandha',
      name: 'Ashwagandha Restorative Elixir',
      slug: 'ashwagandha-restorative-elixir',
      short_description: 'Pure organic root extract handcrafted to support calm focus and restorative resilience.',
      full_description: 'Roshnik Herbals Ashwagandha Restorative Elixir is slow-extracted from sustainably harvested organic Withania somnifera roots. In traditional herbal systems, Ashwagandha is celebrated as an adaptogen that assists the body in managing environmental and mental stress. Each batch is cold-macerated in vegetable glycerin and filtered mountain spring water to preserve bioactive withanolides without harsh alcohol solvents.',
      image_url: '/src/assets/images/product_ashwagandha_tonic_1792313568375.jpg',
      gallery_images: [
        '/src/assets/images/hero_herbal_wellness_1792313567935.jpg',
        '/src/assets/images/about_botanical_craft_1792313570115.jpg',
      ],
      category_id: 'cat-vitality',
      ingredients: 'Organic Ashwagandha (Withania somnifera) root extract (1:3 ratio, 500mg equivalent per serving), Holy Basil (Ocimum tenuiflorum) leaf, German Chamomile flower, Organic Vegetable Glycerin, Purified Spring Water.',
      intended_use: 'Traditionally used in herbal wellness to nurture nervous system relaxation, reduce occasional fatigue, and promote restful evening recovery.',
      directions: 'Shake well before use. Take 15–20 drops (approximately 1 ml) diluted in warm water or herbal tea twice daily, or as advised by a qualified herbal practitioner.',
      warnings: 'Keep out of reach of children. Consult a qualified healthcare professional prior to use if pregnant, nursing, taking thyroid medications, or have an autoimmune condition. Do not substitute for professional medical care.',
      storage_instructions: 'Store upright in a cool, dry place away from direct sunlight and heat. Re-tighten dropper seal securely after each use.',
      price: 9450, // PKR
      availability_status: 'in_stock',
      is_featured: true,
      status: 'published',
      seo_title: 'Ashwagandha Restorative Elixir — Pure Herbal Extract',
      seo_description: 'Traditional adaptogenic botanical elixir handcrafted with organic ashwagandha root extract for natural balance and calm.',
      created_at: '2026-01-10T10:00:00Z',
      updated_at: '2026-01-10T10:00:00Z',
    },
    {
      id: 'prod-curcumax',
      name: 'Curcumax Turmeric & Piperine Boost',
      slug: 'curcumax-turmeric-boost',
      short_description: 'Standardized golden turmeric rhizome paired with black pepper extract for enhanced bioavailability.',
      full_description: 'Formulated with high-grade organic Curcuma longa and standardized to 95% total curcuminoids, Curcumax delivers targeted botanical support for joint comfort and mobility. Black pepper piperine is blended at optimal clinical ratios to dramatically enhance intestinal absorption and bioavailability.',
      image_url: '/src/assets/images/product_turmeric_capsules_1792313568951.jpg',
      gallery_images: [
        '/src/assets/images/hero_herbal_wellness_1792313567935.jpg',
      ],
      category_id: 'cat-joints',
      ingredients: 'Curcuma longa (Turmeric rhizome extract, 95% Curcuminoids 500mg), Organic Raw Turmeric Root Powder (100mg), Piper nigrum (BioPerine® Black Pepper Extract 5mg), Plant-derived hypromellose capsule.',
      intended_use: 'Traditionally valued for maintaining physical ease, soothing joint tissues after physical exertion, and delivering potent antioxidant plant compounds.',
      directions: 'Take 1 to 2 vegetarian capsules daily with a meal containing healthy fats for optimal assimilation, or as directed by your healthcare specialist.',
      warnings: 'Not recommended for individuals with gallstones or biliary tract obstructions. If taking anti-coagulant or anti-platelet therapies, consult your physician before taking turmeric extracts.',
      storage_instructions: 'Keep container tightly closed in a cool, dark pantry. Protect from moisture and excessive warmth.',
      price: 8200, // PKR
      availability_status: 'in_stock',
      is_featured: true,
      status: 'published',
      seo_title: 'Curcumax Turmeric & Piperine Extract — Roshnik Herbals',
      seo_description: 'Standardized turmeric rhizome capsules with BioPerine for optimal joint mobility and antioxidant wellness.',
      created_at: '2026-01-12T11:00:00Z',
      updated_at: '2026-01-12T11:00:00Z',
    },
    {
      id: 'prod-moringa',
      name: 'Pure Organic Moringa Vitality Powder',
      slug: 'organic-moringa-powder',
      short_description: 'Raw shade-dried green moringa leaf powder rich in chlorophyll, minerals, and phytonutrients.',
      full_description: 'Revered across centuries as the "Miracle Tree", Moringa oleifera leaves provide an abundant concentration of naturally occurring iron, calcium, vitamin A, and essential amino acids. Our leaves are cultivated on pesticide-free family orchards, harvested at dawn, and air-dried below 38°C to retain vibrant green chlorophyll and live botanical enzymes.',
      image_url: '/src/assets/images/product_moringa_powder_1792313569382.jpg',
      gallery_images: [
        '/src/assets/images/about_botanical_craft_1792313570115.jpg',
      ],
      category_id: 'cat-vitality',
      ingredients: '100% Certified Organic Moringa (Moringa oleifera) leaf powder. No fillers, binders, anti-caking agents, or preservatives.',
      intended_use: 'Nutrient-dense herbal food supplement for daily vitality, cellular antioxidant protection, and balanced plant-based nourishment.',
      directions: 'Blend 1 teaspoon (approx 3g) into morning smoothies, fresh pressed juices, warm water with lemon, or sprinkle over plant-based meals.',
      warnings: 'If you are pregnant, consult your midwife or physician before consuming moringa leaf products. Do not exceed suggested daily intake.',
      storage_instructions: 'Keep sealed in its airtight ceramic container or reseal pouch. Keep in a dry, cool cabinet.',
      price: 6650, // PKR
      availability_status: 'in_stock',
      is_featured: true,
      status: 'published',
      seo_title: 'Organic Moringa Vitality Powder — Roshnik Herbals',
      seo_description: 'Raw shade-dried organic moringa oleifera leaf powder for holistic daily plant-based vitality and nourishment.',
      created_at: '2026-01-15T09:00:00Z',
      updated_at: '2026-01-15T09:00:00Z',
    },
    {
      id: 'prod-triphala',
      name: 'Triphala Digestive Balance Infusion',
      slug: 'triphala-digestive-balance',
      short_description: 'Classic three-fruit botanical synergy for gentle evening digestive cleansing and gut flora support.',
      full_description: 'Triphala is one of the oldest formulations in traditional botanical lore, composed of three sacred wild fruits: Amalaki (Indian Gooseberry), Bibhitaki, and Haritaki. Working in concert, these fruits gently tone the intestinal lining, support natural elimination without cramping, and offer broad-spectrum polyphenols.',
      image_url: '/src/assets/images/hero_herbal_wellness_1792313567935.jpg',
      gallery_images: [],
      category_id: 'cat-digestive',
      ingredients: 'Equal parts wildcrafted Emblica officinalis (Amalaki), Terminalia bellirica (Bibhitaki), Terminalia chebula (Haritaki).',
      intended_use: 'Traditional evening tea or powder to encourage regular bowel regularity, digestive ease, and gentle systemic cleansing.',
      directions: 'Stir 1/2 teaspoon into a cup of warm water 30 minutes before bedtime. Allow to steep for 5 minutes, stir, and sip warm.',
      warnings: 'Not intended for use during acute diarrhea or by pregnant women without clinical supervision. Keep away from small children.',
      storage_instructions: 'Keep container airtight away from steam and humidity.',
      price: 6100, // PKR
      availability_status: 'in_stock',
      is_featured: false,
      status: 'published',
      seo_title: 'Triphala Digestive Balance Infusion — Roshnik Herbals',
      seo_description: 'Traditional 3-fruit herbal blend for gut equilibrium and gentle evening digestive harmony.',
      created_at: '2026-01-18T14:00:00Z',
      updated_at: '2026-01-18T14:00:00Z',
    },
    {
      id: 'prod-adhatoda',
      name: 'Adhatoda & Tulsi Respiratory Nectar',
      slug: 'adhatoda-tulsi-respiratory',
      short_description: 'Soothing herbal botanical syrup with Vasaka leaf and Holy Basil for bronchial comfort.',
      full_description: 'Crafted to soothe sensitive airways during seasonal transitions, this botanical nectar blends Adhatoda vasica (Vasaka) leaves with aromatic Krishna Tulsi and fresh ginger rhizome steeped in raw wildflower honey. Vasaka has a centuries-long history of supporting clear, open breathing.',
      image_url: '/src/assets/images/product_ashwagandha_tonic_1792313568375.jpg',
      gallery_images: [],
      category_id: 'cat-respiratory',
      ingredients: 'Adhatoda vasica (Vasaka leaf extract), Ocimum sanctum (Holy Basil leaf), Zingiber officinale (Ginger root), Glycyrrhiza glabra (Licorice root), Raw Unfiltered Forest Honey, Organic Lemon Juice.',
      intended_use: 'Soothes throat irritation, supports mucosal moisture, and helps clear seasonal respiratory heaviness.',
      directions: 'Adults: Take 1 teaspoon (5 ml) 2–3 times daily as needed. Can be mixed into warm water or taken directly.',
      warnings: 'Contains raw honey; not suitable for infants under 12 months. Consult your doctor if a cough persists for more than 7 days.',
      storage_instructions: 'Refrigerate after opening or keep in a cool pantry below 22°C.',
      price: 7200, // PKR
      availability_status: 'in_stock',
      is_featured: false,
      status: 'published',
      seo_title: 'Adhatoda & Tulsi Respiratory Nectar — Roshnik Herbals',
      seo_description: 'Traditional bronchial soothing herbal syrup with Vasaka, Holy Basil, and raw mountain honey.',
      created_at: '2026-01-20T16:00:00Z',
      updated_at: '2026-01-20T16:00:00Z',
    },
    {
      id: 'prod-calm-flora',
      name: 'Calm Flora Nighttime Tisane (Draft Formulation)',
      slug: 'calm-flora-nighttime-tisane',
      short_description: 'Artisanal bedtime herbal infusion with chamomile blossom, lavender, and passionflower.',
      full_description: 'A delicate floral tea formulated for quiet evening hours. Currently undergoing final batch organoleptic testing before commercial release.',
      image_url: '/src/assets/images/hero_herbal_wellness_1792313567935.jpg',
      gallery_images: [],
      category_id: 'cat-infusions',
      ingredients: 'Organic Chamomile florets, French Lavender buds, Passiflora incarnata leaf, Spearmint, Valerian root.',
      intended_use: 'A bedtime relaxation ritual to ease the mind into restful sleep.',
      directions: 'Steep 1 tablespoon in 250ml boiling water for 7 minutes covered.',
      warnings: 'Valerian may cause mild drowsiness; avoid operating heavy equipment after consumption.',
      storage_instructions: 'Keep in an opaque tin in a dark cupboard.',
      price: 5150, // PKR
      availability_status: 'made_to_order',
      is_featured: false,
      status: 'draft',
      seo_title: 'Calm Flora Tisane — Roshnik Herbals',
      seo_description: 'Herbal bedtime infusion for restorative sleep.',
      created_at: '2026-01-25T12:00:00Z',
      updated_at: '2026-01-25T12:00:00Z',
    },
  ];

  const adminUsers: AdminUserRecord[] = [
    {
      id: 'admin-owner',
      email: 'samanhasni5@gmail.com',
      password_hash: defaultAdminHash,
      role: 'admin',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    },
  ];

  const inquiries: InquiryRecord[] = [
    {
      id: 'inq-1',
      name: 'Dr. Tariq Mahmood',
      email: 'tariq.mahmood@example.com',
      phone: '+1 555-019-2834',
      message: 'Greetings. I am interested in understanding the standardized withanolide percentages for the Ashwagandha Restorative Elixir for our holistic wellness practice.',
      status: 'new',
      created_at: '2026-02-14T09:30:00Z',
    },
    {
      id: 'inq-2',
      name: 'Amina Vance',
      email: 'amina.vance@wellnessblog.org',
      phone: '+1 555-014-9981',
      message: 'Hello Roshnik Herbals team. Do you provide wholesale certificate of analysis sheets for your shade-dried Moringa powder?',
      status: 'in_progress',
      created_at: '2026-02-10T14:15:00Z',
    },
  ];

  const settings: SiteSettings = {
    brandName: 'Roshnik Herbals',
    tagline: 'Nature’s Wisdom, Your Wellness.',
    heroHeading: 'Nature’s Wisdom, Your Wellness.',
    heroSubtitle: 'Handcrafted botanical remedies, standardized traditional extracts, and transparent herbal wellness. Rooted in generation-tested knowledge and pure organic sourcing.',
    aboutMission: 'To restore trust and transparency in traditional herbal medicines by providing meticulously tested, single-origin botanical formulations with full disclosure of ingredients and intended purpose.',
    aboutStory: 'Roshnik Herbals was founded on the conviction that nature offers profound nourishment when approached with reverence, scientific discipline, and uncompromising purity. Working alongside generational organic growers, we hand-select potent medicinal plants at their peak vitality.',
    aboutValues: [
      'Ethical Wildcrafting & Organic Sourcing',
      'Zero Hidden Fillers or Artificial Preservatives',
      'Clinical Transparency & Clear Herbal Disclaimers',
      'Respect for Traditional Botanical Lineage',
    ],
    contactEmail: 'samanhasni5@gmail.com',
    contactPhone: '(+92) 345 096-2848',
    contactWhatsApp: '(+92) 345 096-2848',
    businessAddress: 'Chock #02, Street #7, 200RB Lathianwala, Sub-district, Faisalabad',
    businessHours: 'Monday – Friday: 9:00 AM – 6:00 PM EST',
    socialInstagram: 'https://instagram.com/RoshnikHerbal',
    socialFacebook: 'https://facebook.com/RoshnikHerbal',
    socialTwitter: 'https://twitter.com/RoshnikHerbal',
    footerDisclaimer: 'The statements and herbal descriptions on this website are for educational and traditional-use informational purposes. They have not been evaluated by regulatory food and drug administrations and are not intended to diagnose, cure, treat, or prevent any medical condition. Please seek advice from a licensed medical physician prior to beginning any herbal regimen.',
    faqs: [
      {
        id: 'faq-1',
        question: 'How do you verify the quality and purity of your botanical ingredients?',
        answer: 'Every harvest batch undergoes rigorous organoleptic inspection, botanical species authentication, and microbiological screening. We source strictly from organic and chemical-free farms.',
      },
      {
        id: 'faq-2',
        question: 'Are Roshnik Herbals medicines safe to take alongside prescription drugs?',
        answer: 'Certain herbs can interact with medications (e.g., blood thinners, immunosuppressants, thyroid hormones). We strongly advise consulting your primary physician before starting any herbal supplement.',
      },
      {
        id: 'faq-3',
        question: 'How should I store liquid herbal extracts and powders?',
        answer: 'Store in an upright position in a cool, dry area away from direct sunlight, dampness, and heat. Liquid elixirs do not require refrigeration unless explicitly indicated on the label.',
      },
      {
        id: 'faq-4',
        question: 'Can I purchase these products directly or inquire for custom batches?',
        answer: 'You can explore our product specifications online and submit an inquiry through our Contact page or WhatsApp button for personalized wellness inquiries and batch orders.',
      },
    ],
    updated_at: new Date().toISOString(),
  };

  return {
    products,
    categories,
    admin_users: adminUsers,
    inquiries,
    settings,
  };
}

export function loadDatabase(): DatabaseSchema {
  if (dbCache) return dbCache;

  if (!fs.existsSync(DB_FILE)) {
    const initial = getInitialData();
    saveDatabase(initial);
    dbCache = initial;
    return initial;
  }

  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    dbCache = JSON.parse(raw);
    return dbCache!;
  } catch (err) {
    console.error('Error reading db.json, re-initializing database:', err);
    const initial = getInitialData();
    saveDatabase(initial);
    dbCache = initial;
    return initial;
  }
}

export function saveDatabase(data: DatabaseSchema): void {
  dbCache = data;
  const tempPath = `${DB_FILE}.tmp.${Date.now()}`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tempPath, DB_FILE);
}

export const formatPrice = (price: number | null) => {
  if (price === null) return 'N/A';
  return `Rs. ${price.toLocaleString('en-PK')}`;
};