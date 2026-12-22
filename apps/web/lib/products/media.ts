import type { Language } from "@/lib/i18n/translations";

export type GallerySlide = {
  kind: "image" | "advantages";
  src: string;
  labelKey: "slideFresh" | "slideQuality" | "slideLot" | "slideAdvantages";
  caption: string;
};

type LocalizedProductEntry = {
  primaryImage: string;
  secondaryImage: string;
  captions: {
    fresh: Record<Language, string>;
    quality: Record<Language, string>;
    lot: Record<Language, string>;
    advantages: Record<Language, string>;
  };
  names: Record<Language, string>;
  descriptions: Record<Language, string>;
  advantages: Record<Language, string[]>;
};

const PRODUCT_MEDIA: Record<string, LocalizedProductEntry> = {
  "button-mushroom": {
    primaryImage: "/images/products/button-1.jpg",
    secondaryImage: "/images/products/button-2.jpg",
    captions: {
      fresh: {
        en: "Whole, snowy-white button mushrooms — fresh studio view",
        hi: "ताज़ी सफेद बटन मशरूम — मुख्य दृश्य",
        mr: "ताजे पांढरे बटन मशरूम — मुख्य दृश्य",
        ta: "புதிய வெள்ளை பட்டன் காளான்கள் — முதன்மைக் காட்சி",
        te: "తాజా తెల్ల బటన్ పుట్టగొడుగులు — ప్రధాన దృశ్యం",
        gu: "તાજા સફેદ બટન મશરૂમ — મુખ્ય દૃશ્ય",
        kn: "ತಾಜಾ ಬಿಳಿ ಬಟನ್ ಅಣಬೆಗಳು — ಮುಖ್ಯ ನೋಟ",
      },
      quality: {
        en: "Firm, dense creamy flesh with clean uniform caps",
        hi: "सख्त, गाढ़ा टेक्सचर और समान आकार की साफ कैप्स",
        mr: "घट्ट, मलाईदार पोत आणि समान आकाराच्या स्वच्छ कॅप्स",
        ta: "உறுதியான, அடர்த்தியான தசையும் சீரான வடிவமும்",
        te: "గట్టి, దట్టమైన ఆకృతి మరియు సమాన ఆకారపు క్యాప్స్",
        gu: "મજબૂત, ઘટ્ટ ટેક્સચર અને એકસમાન સ્વચ્છ કેપ્સ",
        kn: "ಗಟ್ಟಿಯಾದ, ದಟ್ಟವಾದ ವಿನ್ಯಾಸ ಮತ್ತು ಸಮಾನ ಕ್ಯಾಪ್‌ಗಳು",
      },
      lot: {
        en: "Actual wholesale supply lot reference",
        hi: "वास्तविक थोक सप्लाई लॉट की तस्वीर",
        mr: "प्रत्यक्ष घाऊक पुरवठा लॉटचा फोटो",
        ta: "உண்மையான மொத்த விநியோகத் தொகுப்புப் படம்",
        te: "వాస్తవ టోకు సరఫరా లాట్ చిత్రం",
        gu: "વાસ્તવિક જથ્થાબંધ સપ્લાય લોટનો ફોટો",
        kn: "ನೈಜ ಸಗಟು ಪೂರೈಕೆ ಲಾಟ್ ಚಿತ್ರ",
      },
      advantages: {
        en: "Key wholesale & kitchen advantages at a glance",
        hi: "मुख्य थोक और किचन फायदे एक नज़र में",
        mr: "मुख्य घाऊक व किचन फायदे एका नजरेत",
        ta: "முக்கிய மொத்த மற்றும் சமையலறை நன்மைகள்",
        te: "ప్రధాన టోకు మరియు వంటగది ప్రయోజనాలు",
        gu: "મુખ્ય જથ્થાબંધ અને રસોડાના ફાયદા",
        kn: "ಪ್ರಮುಖ ಸಗಟು ಮತ್ತು ಅಡುಗೆಮನೆ ಪ್ರಯೋಜನಗಳು",
      },
    },
    names: {
      en: "Button Mushroom",
      hi: "बटन मशरूम",
      mr: "बटन मशरूम",
      ta: "பட்டன் காளான்",
      te: "బటన్ పుట్టగొడుగు",
      gu: "બટન મશરૂમ",
      kn: "ಬಟನ್ ಅಣಬೆ",
    },
    descriptions: {
      en: "Fresh white button mushrooms with a mild earthy flavor and firm, meaty bite. Sorted daily for uniform wholesale quality across restaurants, hotels, and catering kitchens.",
      hi: "हल्के स्वादिष्ट फ्लेवर और सख्त टेक्सचर वाली ताज़ी सफेद बटन मशरूम। रेस्टोरेंट, होटल और कैटरिंग किचन के लिए प्रतिदिन ग्रेड की हुई थोक सप्लाई।",
      mr: "हलक्या चवीचे आणि घट्ट पोताचे ताजे पांढरे बटन मशरूम. हॉटेल्स, रेस्टॉरंट्स आणि केटरिंग किचनसाठी दररोज ग्रेड केलेला घाऊक पुरवठा.",
      ta: "மென்மையான சுவையும் உறுதியான அமைப்பும் கொண்ட புதிய வெள்ளை பட்டன் காளான்கள். உணவகங்கள் மற்றும் கேட்டரிங்கிற்கான தினசரி மொத்த விநியோகம்.",
      te: "తెలికపాటి రుచి మరియు గట్టి ఆకృతి గల తాజా తెల్ల బటన్ పుట్టగొడుగులు. రెస్టారెంట్లు మరియు క్యాటరింగ్ కోసం రోజూ గ్రేడ్ చేసిన టోకు సరఫరా.",
      gu: "હળવા સ્વાદ અને મજબૂત ટેક્સચરવાળા તાજા સફેદ બટન મશરૂમ. રેસ્ટોરન્ટ, હોટલ અને કેટરિંગ માટે દરરોજ ગ્રેડ કરેલો જથ્થાબંધ પુરવઠો.",
      kn: "ಸೌಮ್ಯ ರುಚಿ ಮತ್ತು ಗಟ್ಟಿಯಾದ ವಿನ್ಯಾಸವುಳ್ಳ ತಾಜಾ ಬಿಳಿ ಬಟನ್ ಅಣಬೆಗಳು. ಹೋಟೆಲ್ ಮತ್ತು ಕ್ಯಾಟರಿಂಗ್‌ಗಾಗಿ ಪ್ರತಿದಿನ ಗ್ರೇಡ್ ಮಾಡಿದ ಸಗಟು ಪೂರೈಕೆ.",
    },
    advantages: {
      en: [
        "Rich in plant protein, B vitamins, and essential minerals",
        "Low in calories and fat — ideal for modern menus",
        "Firm uniform caps hold shape in curries, grills & pasta",
        "Consistent grading saves kitchen prep time and waste",
        "100 kg MOQ bulk dispatch across 6 serviceable cities",
      ],
      hi: [
        "प्रोटीन, विटामिन B और आवश्यक खनिजों से भरपूर",
        "कम कैलोरी और कम फैट — हेल्दी मेन्यू के लिए बेहतरीन",
        "सख्त और समान आकार की कैप्स, करी व ग्रिल में आकार बनाए रखती हैं",
        "किचन की तैयारी का समय और बर्बादी कम करती है",
        "6 शहरों में 100 kg MOQ के साथ थोक डिलीवरी",
      ],
      mr: [
        "नैसर्गिकरीत्या प्रथिने, व्हिटॅमिन B आणि खनिजांनी समृद्ध",
        "कमी कॅलरी आणि कमी फॅट — हेल्दी मेनूसाठी योग्य",
        "घट्ट व समान आकाराच्या कॅप्स, करी व ग्रिलमध्ये आकार टिकवतात",
        "किचनमधील तयारीचा वेळ व नासाडी कमी करते",
        "6 शहरांमध्ये 100 kg MOQ सह घाऊक वितरण",
      ],
      ta: [
        "புரதம், வைட்டமின் B மற்றும் தாதுக்கள் நிறைந்தது",
        "குறைந்த கலோரி மற்றும் குறைந்த கொழுப்பு கொண்டது",
        "கறி மற்றும் கிரில்லில் வடிவம் மாறாத உறுதியான காளான்",
        "சமையலறை தயாரிப்பு நேரத்தையும் வீணாவதையும் குறைக்கும்",
        "6 நகரங்களில் 100 kg MOQ மொத்த விநியோகம்",
      ],
      te: [
        "ప్రోటీన్, విటమిన్ B మరియు ఖనిజాలతో సమృద్ధిగా ఉంటుంది",
        "తక్కువ క్యాలరీలు మరియు తక్కువ కొవ్వు గల ఆహారం",
        "కూరలు మరియు గ్రిల్‌లో ఆకారం చెడిపోని గట్టి క్యాప్స్",
        "వంటగది తయారీ సమయం మరియు వృథాను తగ్గిస్తుంది",
        "6 నగరాలలో 100 kg MOQ టోకు డెలివరీ",
      ],
      gu: [
        "પ્રોટીન, વિટામિન B અને આવશ્યક ખનિજોથી ભરપૂર",
        "ઓછી કેલરી અને ઓછી ચરબી — હેલ્ધી મેનૂ માટે શ્રેષ્ઠ",
        "કરી અને ગ્રિલમાં આકાર જાળવી રાખતી મજબૂત કેપ્સ",
        "રસોડાનો તૈયારી સમય અને બગાડ ઘટાડે છે",
        "6 શહેરોમાં 100 kg MOQ સાથે જથ્થાબંધ ડિલિવરી",
      ],
      kn: [
        "ಪ್ರೋಟೀನ್, ವಿಟಮಿನ್ B ಮತ್ತು ಖನಿಜಗಳಿಂದ ಸಮೃದ್ಧವಾಗಿದೆ",
        "ಕಡಿಮೆ ಕ್ಯಾಲೋರಿ ಮತ್ತು ಕಡಿಮೆ ಕೊಬ್ಬು ಹೊಂದಿದೆ",
        "ಕರಿ ಮತ್ತು ಗ್ರಿಲ್‌ನಲ್ಲಿ ಆಕಾರ ಉಳಿಸಿಕೊಳ್ಳುವ ಗಟ್ಟಿ ಕ್ಯಾಪ್‌ಗಳು",
        "ಅಡುಗೆಮನೆ ಸಿದ್ಧತೆ ಸಮಯ ಮತ್ತು ವ್ಯರ್ಥವನ್ನು ಕಡಿಮೆ ಮಾಡುತ್ತದೆ",
        "6 ನಗರಗಳಲ್ಲಿ 100 kg MOQ ಸಗಟು ಪೂರೈಕೆ",
      ],
    },
  },
  "oyster-mushroom": {
    primaryImage: "/images/products/oyster-1.jpg",
    secondaryImage: "/images/products/oyster-2.jpg",
    captions: {
      fresh: {
        en: "Fresh pearl-grey oyster mushroom clusters — studio view",
        hi: "ताज़ी ऑयस्टर मशरूम क्लस्टर — मुख्य दृश्य",
        mr: "ताजे ऑयस्टर मशरूम गुच्छे — मुख्य दृश्य",
        ta: "புதிய சிப்பி காளான் கொத்துகள் — முதன்மைக் காட்சி",
        te: "తాజా ఆయిస్టర్ పుట్టగొడుగు గుత్తులు — ప్రధాన దృశ్యం",
        gu: "તાજા ઓઇસ્ટર મશરૂમ ગુચ્છા — મુખ્ય દૃશ્ય",
        kn: "ತಾಜಾ ಆಯ್ಸ್ಟರ್ ಅಣಬೆ ಗುಚ್ಛಗಳು — ಮುಖ್ಯ ನೋಟ",
      },
      quality: {
        en: "Delicate wavy edges and clean silky gills",
        hi: "नाज़ुक लहराते किनारे और साफ मखमली परतें",
        mr: "नाजूक कडा आणि स्वच्छ मखमली पाकळ्या",
        ta: "மென்மையான இதழ்கள் மற்றும் சுத்தமான மெல்லிய செவுள்கள்",
        te: "మృదువైన అంచులు మరియు శుభ్రమైన పట్టు పొరలు",
        gu: "મુલાયમ કિનારીઓ અને સ્વચ્છ રેશમી પરત",
        kn: "ಮೃದುವಾದ ಅಂಚುಗಳು ಮತ್ತು ಸ್ವಚ್ಛ ಪದರಗಳು",
      },
      lot: {
        en: "Actual wholesale supply lot reference",
        hi: "वास्तविक थोक सप्लाई लॉट की तस्वीर",
        mr: "प्रत्यक्ष घाऊक पुरवठा लॉटचा फोटो",
        ta: "உண்மையான மொத்த விநியோகத் தொகுப்புப் படம்",
        te: "వాస్తవ టోకు సరఫరా లాట్ చిత్రం",
        gu: "વાસ્તવિક જથ્થાબંધ સપ્લાય લોટનો ફોટો",
        kn: "ನೈಜ ಸಗಟು ಪೂರೈಕೆ ಲಾಟ್ ಚಿತ್ರ",
      },
      advantages: {
        en: "Key wholesale & kitchen advantages at a glance",
        hi: "मुख्य थोक और किचन फायदे एक नज़र में",
        mr: "मुख्य घाऊक व किचन फायदे एका नजरेत",
        ta: "முக்கிய மொத்த மற்றும் சமையலறை நன்மைகள்",
        te: "ప్రధాన టోకు మరియు వంటగది ప్రయోజనాలు",
        gu: "મુખ્ય જથ્થાબંધ અને રસોડાના ફાયદા",
        kn: "ಪ್ರಮುಖ ಸಗಟು ಮತ್ತು ಅಡುಗೆಮನೆ ಪ್ರಯೋಜನಗಳು",
      },
    },
    names: {
      en: "Oyster Mushroom",
      hi: "ऑयस्टर मशरूम",
      mr: "ऑयस्टर मशरूम",
      ta: "சிப்பி காளான்",
      te: "ఆయిస్టర్ పుట్టగొడుగు",
      gu: "ઓઇસ્ટર મશરૂમ",
      kn: "ಆಯ್ಸ್ಟರ್ ಅಣಬೆ",
    },
    descriptions: {
      en: "Velvety, fan-shaped oyster mushrooms known for their delicate texture and mild sweet flavor. They cook fast and absorb sauces cleanly for stir-fries and continental dishes.",
      hi: "मखमली टेक्सचर और हल्की मीठी सुगंध वाली ऑयस्टर मशरूम। ये बहुत जल्दी पकती हैं और स्टिर-फ्राई व कॉन्टिनेंटल डिशेज़ में शानदार स्वाद देती हैं।",
      mr: "मऊ मखमली पोत आणि हलकी गोड चव असलेले ऑयस्टर मशरूम. झटपट शिजतात आणि स्टर-फ्राई व कॉन्टिनेंटल डिशमध्ये उत्कृष्ट लागतात.",
      ta: "மென்மையான அமைப்பும் இலேசான இனிப்புச் சுவையும் கொண்ட சிப்பி காளான்கள். ஸ்டிர்-ஃப்ரை மற்றும் கான்டினென்டல் உணவுகளுக்கு சிறந்தது.",
      te: "మృదువైన ఆకృతి మరియు తేలికపాటి తీపి రుచి గల ఆయిస్టర్ పుట్టగొడుగులు. స్టిర్-ఫ్రై మరియు కాంటినెంటల్ వంటకాలకు అద్భుతం.",
      gu: "મુલાયમ ટેક્સચર અને હળવા મીઠા સ્વાદવાળા ઓઇસ્ટર મશરૂમ. ઝડપથી રંધાય છે અને સ્ટિર-ફ્રાય વાનગીઓમાં ઉત્તમ છે.",
      kn: "ಮೃದುವಾದ ವಿನ್ಯಾಸ ಮತ್ತು ಸೌಮ್ಯ ಸಿಹಿ ರುಚಿಯ ಆಯ್ಸ್ಟರ್ ಅಣಬೆಗಳು. ಸ್ಟಿರ್-ಫ್ರೈ ಮತ್ತು ಕಾಂಟಿನೆಂಟಲ್ ಖಾದ್ಯಗಳಿಗೆ ಸೂಕ್ತ.",
    },
    advantages: {
      en: [
        "Fast cooking time speeds up busy kitchen service",
        "Velvety texture absorbs butter, herbs, and sauces easily",
        "Good natural source of dietary fiber and antioxidants",
        "High usable yield per kg with minimal trimming",
        "Careful wholesale packing keeps fan clusters intact",
      ],
      hi: [
        "तेज़ कुकिंग टाइम — व्यस्त किचन सर्विस को तेज़ बनाए",
        "मखमली टेक्सचर बटर, हर्ब्स और सॉस को आसानी से सोखता है",
        "फाइबर और एंटीऑक्सीडेंट का अच्छा प्राकृतिक स्रोत",
        "कम कटाई के कारण प्रति किलो ज्यादा उपयोग योग्य उपज",
        "सावधानीपूर्ण थोक पैकिंग से क्लस्टर अखंड रहते हैं",
      ],
      mr: [
        "झटपट शिजतात — व्यस्त किचन सर्व्हिस वेग वाढवतात",
        "मखमली पोतामुळे बटर, हर्ब्स आणि सॉसची चव उत्तम उतरते",
        "फायबर आणि अँटिऑक्सिडंट्सचा चांगला नैसर्गिक स्रोत",
        "कमी ट्रिमिंगमुळे प्रति किलो जास्त उपयुक्त प्रमाण",
        "काळजीपूर्वक पॅकिंगमुळे गुच्छे अखंड राहतात",
      ],
      ta: [
        "வேகமாக சமைக்கலாம் — சமையலறை வேகத்தை அதிகரிக்கும்",
        "மென்மையான அமைப்பு சாஸ் மற்றும் மசாலாவை நன்கு உறிஞ்சும்",
        "நார்ச்சத்து மற்றும் ஆன்டிஆக்ஸிடன்ட்கள் நிறைந்தது",
        "குறைந்த வீணடிப்புடன் அதிகப் பயனுள்ள எடை",
        "இதழ்கள் சேதமடையாமல் பாதுகாப்பான பேக்கிங்",
      ],
      te: [
        "త్వరగా ఉడుకుతుంది — వంటగది సర్వీస్ వేగాన్ని పెంచుతుంది",
        "మృదువైన ఆకృతి సాస్‌లను మరియు మసాలాలను సులభంగా పీల్చుకుంటుంది",
        "ఫైబర్ మరియు యాంటీఆక్సిడెంట్ల సహజ మూలం",
        "తక్కువ వృథాతో కిలోకు ఎక్కువ ఉపయోగపడే దిగుబడి",
        "గుత్తులు దెబ్బతినకుండా జాగ్రత్తగా ప్యాకింగ్",
      ],
      gu: [
        "ઝડપી રસોઈ — વ્યસ્ત રસોડાની સર્વિસ ઝડપી બનાવે",
        "મુલાયમ ટેક્સચર બટર અને સોસને સરળતાથી શોષે છે",
        "ફાઇબર અને એન્ટીઑકિસડન્ટનો કુદરતી સ્ત્રોત",
        "ઓછી ટ્રિમિંગ સાથે વધુ ઉપયોગી ઉપજ",
        "કાળજીપૂર્વક પેકિંગથી ગુચ્છા અખંડ રહે છે",
      ],
      kn: [
        "ವೇಗವಾದ ಅಡುಗೆ — ವಾಣಿಜ್ಯ ಅಡುಗೆಮನೆಯ ವೇಗ ಹೆಚ್ಚಿಸುತ್ತದೆ",
        "ಮೃದುವಾದ ವಿನ್ಯಾಸ ಸಾಸ್ ಮತ್ತು ಬೆಣ್ಣೆಯನ್ನು ಚೆನ್ನಾಗಿ ಹೀರಿಕೊಳ್ಳುತ್ತದೆ",
        "ನಾರಿನಂಶ ಮತ್ತು ಆಂಟಿಆಕ್ಸಿಡೆಂಟ್‌ಗಳ ನೈಸರ್ಗಿಕ ಮೂಲ",
        "ಕಡಿಮೆ ವ್ಯರ್ಥದೊಂದಿಗೆ ಹೆಚ್ಚು ಉಪಯೋಗಿ ಇಳುವರಿ",
        "ಗುಚ್ಛಗಳು ಹಾನಿಯಾಗದಂತೆ ಸುರಕ್ಷಿತ ಪ್ಯಾಕಿಂಗ್",
      ],
    },
  },
  "dry-mushroom": {
    primaryImage: "/images/products/dry-1.jpg",
    secondaryImage: "/images/products/dry-2.jpg",
    captions: {
      fresh: {
        en: "Golden dehydrated mushrooms — rich earthy flavor",
        hi: "सुनहरी सूखी मशरूम — गाढ़ा स्वाद और सुगंध",
        mr: "सोनेरी सुके मशरूम — सखोल चव आणि सुगंध",
        ta: "பொன்னிற உலர் காளான்கள் — ஆழமான சுவை",
        te: "బంగారు ఎండిన పుట్టగొడుగులు — గాఢమైన రుచి",
        gu: "સોનેરી સૂકા મશરૂમ — ગાઢ સ્વાદ અને સુગંધ",
        kn: "ಚಿನ್ನದ ಒಣ ಅಣಬೆಗಳು — ಆಳವಾದ ರುಚಿ",
      },
      quality: {
        en: "Uniform low-moisture slices for consistent rehydration",
        hi: "समान स्लाइस और कम नमी — पानी में भिगोने पर बढ़िया आकार",
        mr: "एकसमान काप आणि कमी आर्द्रता — भिजवल्यावर उत्तम ताजेपणा",
        ta: "சீரான வெட்டு மற்றும் குறைந்த ஈரப்பதம்",
        te: "సమాన స్లైసులు మరియు తక్కువ తేమ",
        gu: "એકસમાન સ્લાઇસ અને ઓછી ભેજ",
        kn: "ಸಮಾನ ಸ್ಲೈಸ್ ಮತ್ತು ಕಡಿಮೆ ತೇವಾಂಶ",
      },
      lot: {
        en: "Actual wholesale supply lot reference",
        hi: "वास्तविक थोक सप्लाई लॉट की तस्वीर",
        mr: "प्रत्यक्ष घाऊक पुरवठा लॉटचा फोटो",
        ta: "உண்மையான மொத்த விநியோகத் தொகுப்புப் படம்",
        te: "వాస్తవ టోకు సరఫరా లాట్ చిత్రం",
        gu: "વાસ્તવિક જથ્થાબંધ સપ્લાય લોટનો ફોટો",
        kn: "ನೈಜ ಸಗಟು ಪೂರೈಕೆ ಲಾಟ್ ಚಿತ್ರ",
      },
      advantages: {
        en: "Key wholesale & kitchen advantages at a glance",
        hi: "मुख्य थोक और किचन फायदे एक नज़र में",
        mr: "मुख्य घाऊक व किचन फायदे एका नजरेत",
        ta: "முக்கிய மொத்த மற்றும் சமையலறை நன்மைகள்",
        te: "ప్రధాన టోకు మరియు వంటగది ప్రయోజనాలు",
        gu: "મુખ્ય જથ્થાબંધ અને રસોડાના ફાયદા",
        kn: "ಪ್ರಮುಖ ಸಗಟು ಮತ್ತು ಅಡುಗೆಮನೆ ಪ್ರಯೋಜನಗಳು",
      },
    },
    names: {
      en: "Dry Mushroom",
      hi: "ड्राई मशरूम (सूखी)",
      mr: "ड्राय मशरूम (सुके)",
      ta: "உலர் காளான்",
      te: "ఎండిన పుట్టగొడుగు",
      gu: "ડ્રાય મશરૂમ (સૂકા)",
      kn: "ಒಣ ಅಣಬೆ",
    },
    descriptions: {
      en: "Carefully dehydrated mushrooms with rich umami flavor and extended shelf life. Ideal for wholesale distributors, soups, gravies, and food processing kitchens.",
      hi: "सावधानी से सुखाई गई प्रीमियम मशरूम — गाढ़े स्वाद और लंबी शेल्फ लाइफ के साथ। थोक वितरकों, सूप, ग्रेवी और फूड प्रोसेसिंग के लिए उपयुक्त।",
      mr: "काळजीपूर्वक सुकवलेले प्रीमियम मशरूम — सखोल चव आणि दीर्घ शेल्फ लाइफसह. घाऊक वितरक, सूप व ग्रेव्हीसाठी आदर्श.",
      ta: "ஆழமான சுவையும் நீண்ட சேமிப்பு காலமும் கொண்ட உலர் காளான்கள். மொத்த விநியோகஸ்தர்கள் மற்றும் சூப்/கிரேவி சமையலுக்கு சிறந்தது.",
      te: "గాఢమైన రుచి మరియు దీర్ఘకాల నిల్వ కలిగిన ఎండిన పుట్టగొడుగులు. టోకు పంపిణీ మరియు సూప్/గ్రేవీలకు ఉత్తమం.",
      gu: "ગાઢ સ્વાદ અને લાંબી શેલ્ફ લાઇફવાળા સૂકા મશરૂમ. જથ્થાબંધ વેપારીઓ, સૂપ અને ગ્રેવી માટે આદર્શ.",
      kn: "ಆಳವಾದ ರುಚಿ ಮತ್ತು ದೀರ್ಘ ಶೆಲ್ಫ್ ಲೈಫ್ ಹೊಂದಿರುವ ಒಣ ಅಣಬೆಗಳು. ಸಗಟು ವಿತರಕರು, ಸೂಪ್ ಮತ್ತು ಗ್ರೇವಿಗಳಿಗೆ ಆದರ್ಶ.",
    },
    advantages: {
      en: [
        "Long shelf life — stock year-round without cold storage",
        "Rich concentrated flavor elevates soups, gravies & broths",
        "Compact & lightweight for economical bulk transport",
        "Near-zero spoilage wastage compared to fresh produce",
        "Rehydrates fast in warm water or grinds into seasoning",
      ],
      hi: [
        "लंबी शेल्फ लाइफ — बिना कोल्ड स्टोरेज पूरे साल स्टोर करें",
        "सूप, ग्रेवी और ब्रॉथ में गहरा और समृद्ध स्वाद दे",
        "हल्का और कॉम्पैक्ट — थोक परिवहन खर्च बचाए",
        "ताज़ी उपज की तुलना में खराब होने की समस्या नहीं",
        "गर्म पानी में जल्दी फूलता है या पाउडर बनाना आसान",
      ],
      mr: [
        "दीर्घ शेल्फ लाइफ — कोल्ड स्टोरेजशिवाय वर्षभर साठवा",
        "सूप, ग्रेव्ही आणि रश्शाला सखोल चव देते",
        "कमी वजनामुळे घाऊक वाहतूक खर्च वाचतो",
        "नाशवंत ताज्या मालापेक्षा नासाडी जवळपास शून्य",
        "कोमट पाण्यात झटपट भिजतात किंवा पावडर करता येते",
      ],
      ta: [
        "நீண்ட சேமிப்பு காலம் — குளிர்பதனம் இன்றி சேமிக்கலாம்",
        "சூப் மற்றும் கிரேவிக்கு ஆழமான சுவையைக் கொடுக்கும்",
        "எடை குறைவானதால் மொத்த போக்குவரத்து செலவு குறையும்",
        "விரைவில் அழுகும் நஷ்டம் இல்லை",
        "வெந்நீரில் விரைவாக ஊறும் அல்லது பொடியாக அரைக்கலாம்",
      ],
      te: [
        "దీర్ఘకాలం నిల్వ — కోల్డ్ స్టోరేజ్ లేకుండానే ఏడాది పొడవునా ఉంచవచ్చు",
        "సూప్‌లు మరియు గ్రేవీలకు గాఢమైన రుచిని ఇస్తుంది",
        "తేలికైన బరువుతో టోకు రవాణా ఖర్చు తగ్గుతుంది",
        "పాడయ్యే వృథా లేకుండా డబ్బు ఆదా",
        "గోరువెచ్చని నీటిలో త్వరగా నానుతుంది",
      ],
      gu: [
        "લાંબી શેલ્ફ લાઇફ — કોલ્ડ સ્ટોરેજ વગર આખું વર્ષ સ્ટોર કરો",
        "સૂપ અને ગ્રેવીમાં ગાઢ અને સમૃદ્ધ સ્વાદ",
        "ઓછા વજનથી જથ્થાબંધ પરિવહન ખર્ચ બચે",
        "બગાડનું નુકસાન નથી",
        "ગરમ પાણીમાં ઝડપથી ફૂલે અથવા પાવડર બનાવવા સરળ",
      ],
      kn: [
        "ದೀರ್ಘ ಶೆಲ್ಫ್ ಲೈಫ್ — ಕೋಲ್ಡ್ ಸ್ಟೋರೇಜ್ ಇಲ್ಲದೆ ಸಂಗ್ರಹಿಸಿ",
        "ಸೂಪ್ ಮತ್ತು ಗ್ರೇವಿಗಳಿಗೆ ಆಳವಾದ ರುಚಿ ನೀಡುತ್ತದೆ",
        "ಕಡಿಮೆ ತೂಕದಿಂದ ಸಗಟು ಸಾಗಣೆ ವೆಚ್ಚ ಉಳಿಯುತ್ತದೆ",
        "ಹಾಳಾಗುವ ನಷ್ಟ ತುಂಬಾ ಕಡಿಮೆ",
        "ಬಿಸಿ ನೀರಿನಲ್ಲಿ ಬೇಗನೆ ನೆನೆಯುತ್ತದೆ",
      ],
    },
  },
};

const DEFAULT_FALLBACK_IMAGE = "/images/products/button-1.jpg";

function resolveKey(product: any): string | null {
  const slug = String(product?.slug || "").toLowerCase();
  const name = String(product?.name || "").toLowerCase();
  if (PRODUCT_MEDIA[slug]) return slug;
  if (slug.includes("button") || name.includes("button")) return "button-mushroom";
  if (slug.includes("oyster") || name.includes("oyster")) return "oyster-mushroom";
  if (slug.includes("dry") || name.includes("dry")) return "dry-mushroom";
  return null;
}

export function getProductPrimaryImage(product: any): string {
  const key = resolveKey(product);
  if (key) return PRODUCT_MEDIA[key].primaryImage;
  return product?.image_url || DEFAULT_FALLBACK_IMAGE;
}

export function getProductGallerySlides(product: any, lang: Language): GallerySlide[] {
  const key = resolveKey(product);
  if (key) {
    const entry = PRODUCT_MEDIA[key];
    const slides: GallerySlide[] = [
      {
        kind: "image",
        src: entry.primaryImage,
        labelKey: "slideFresh",
        caption: entry.captions.fresh[lang] || entry.captions.fresh.en,
      },
      {
        kind: "image",
        src: entry.secondaryImage,
        labelKey: "slideQuality",
        caption: entry.captions.quality[lang] || entry.captions.quality.en,
      },
    ];

    // Include real uploaded Supabase wholesale lot photo as Slide 3 when available
    if (product?.image_url && typeof product.image_url === "string") {
      slides.push({
        kind: "image",
        src: product.image_url,
        labelKey: "slideLot",
        caption: entry.captions.lot[lang] || entry.captions.lot.en,
      });
    }

    // Flipkart-style visual Advantages slide
    slides.push({
      kind: "advantages",
      src: entry.primaryImage,
      labelKey: "slideAdvantages",
      caption: entry.captions.advantages[lang] || entry.captions.advantages.en,
    });

    return slides;
  }

  return [
    {
      kind: "image",
      src: product?.image_url || DEFAULT_FALLBACK_IMAGE,
      labelKey: "slideFresh",
      caption: product?.description || "",
    },
  ];
}

export function getLocalizedProductCopy(product: any, lang: Language) {
  const key = resolveKey(product);
  if (key) {
    const entry = PRODUCT_MEDIA[key];
    return {
      name: entry.names[lang] || product?.name || "",
      description: entry.descriptions[lang] || product?.description || "",
      advantages: entry.advantages[lang] || entry.advantages.en,
    };
  }
  return {
    name: product?.name || "",
    description: product?.description || "",
    advantages: [] as string[],
  };
}
