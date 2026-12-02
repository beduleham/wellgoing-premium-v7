/*
 * WELLGOING / editable site copy
 * 텍스트를 수정할 때 이 파일의 값만 수정하면 메인 주요 문구와 제품정보가 반영됩니다.
 * 현재는 백엔드가 없는 1차 반응형 시안입니다. CMS 연동은 후속 단계입니다.
 */
window.WELLGOING_CONTENT = {
  heroLead: 'Care, connected by AI.\nFor better everyday living.',
  productsLead: 'The WELLGOING premium care collection, for skin and oral care at home and in care settings.',
  bodyLead: 'Premium cleansing and moisturizing body care in one sheet, without water.',
  dentLead: 'We are developing an oral hygiene care product with a reusable handle and replaceable heads.',
  brand: {headline:'Better care begins\nwith understanding people.',description:'We turn the questions of caregiving into thoughtful products and technology, for dignity and comfort in everyday life.',origin:'How can we help people in hospice wards and care settings stay clean when bathing is difficult? Bichae Body Shield began with this question.'},
  ai: {headline:'Care continues,\nwherever life takes you.',description:'AI organizes and summarizes spoken care records, passing essential information on to the next caregiver.'},
  partnership: {description:'From hospitals and care facilities to distribution partners in Korea and abroad, we welcome partners to help bring WELLGOING care solutions to more people.'},
  heroDesc: 'Premium care products that respect human dignity,\nand AI technology that supports continuity of care.',
  products: {
    body: {
      kicker: '01 / PREMIUM BODY CARE',
      title: 'Bichae Body Shield',
      description: 'A premium waterless body sheet for cleansing and moisture, developed for comfort in everyday life and care settings.',
      image: '/assets/collection/body-product-1122.webp',
      imageAlt: 'Bichae Body Shield pouch on beige stone',
      specs: [['Pack','One individually wrapped sheet'], ['Sheet size','30 × 30 cm'], ['Essence','45 mL'], ['Key ingredients','Hinoki water · Panthenol · 5 ceramides'],['Country of origin','Republic of Korea']],
      note: 'Please check the actual product packaging for full ingredients, precautions and current labeling information.',
      action: 'Visit Naver Smart Store ↗',
      href: 'https://smartstore.naver.com/wellgoing'
    },
    dent: {
      kicker: '02 / ORAL CARE · COMING SOON',
      title: 'Bichae Dent Shield',
      description: 'An oral hygiene care concept with a reusable handle and replaceable head. This product is not yet available; the image illustrates the proposed structure.',
      image: '/assets/dent-shield-concept.jpg',
      imageAlt: 'Concept illustration of the upcoming Bichae Dent Shield',
      specs: [['Status','Coming soon'], ['Product structure','Reusable handle + replaceable head'], ['Details','Specifications and availability to be announced']],
      note: 'This information is based on the supplied product materials.',
      action: 'Product development inquiries ↗',
      href: 'mailto:wellgoing@wellgoing.kr?subject=%5BWELLGOING%5D+Dent+Shield+inquiry'
    }
  },
  aiSteps: [
    {title:'Care on site',description:'Prepare to record care activities and changes in condition in the care setting.'},
    {title:'Voice records',description:'Record symptoms, changes in condition and observations by voice.'},
    {title:'AI summaries',description:'Extract relevant information from the record, then organize and summarize the key points.'},
    {title:'Information sharing',description:'Share key information for the next caregiver to review.'},
    {title:'Follow-up',description:'Review recommendations, schedules and follow-up actions.'}
  ]
};
