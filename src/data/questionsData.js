export const questionsData = {
  // قدم صفر: سوال علائم
  "1": {
    id: 1,
    step: 0,
    type: 'multiple_choice',
    stepDescription: 'با سلام به سایت غربالگری سرطان روده بزرگ خوش آمدید ،\nغربالگری مخصوص افرادی است که اکنون علامت خاصی ندارند\nبرای شروع، لطفا ابتدا به سوال زیر پاسخ دهید ...',
    text: 'اخیرا کدام یک از علائم زیر را داشته‌اید ؟',
    description: 'حداقل یک گزینه را انتخاب کنید',
    options: [
      {
        id: 1,
        text: 'مشاهده خون در مدفوع یا خونریزی مقعدی',
        nextQuestion: null,
        result: 'emergency_visit'
      },
      {
        id: 2,
        text: 'مدفوع سیاه و چسبناک ، بدبو و یا قیری مانند',
        nextQuestion: null,
        result: 'emergency_visit'
      },
      {
        id: 3,
        text: 'عدم دفع گاز و مدفوع یا استفراغ مکرر',
        nextQuestion: null,
        result: 'emergency_visit'
      },
      {
        id: 4,
        text: 'تغییر در نوع و شکل و شلی یا سفتی مدفوع',
        nextQuestion: null,
        result: 'gastro_specialist'
      },
      {
        id: 5,
        text: 'احساس دفع ناکامل یا باریک شدن غیرمعمول مدفوع',
        nextQuestion: null,
        result: 'gastro_specialist'
      },
      {
        id: 6,
        text: 'کاهش وزن بی دلیل',
        nextQuestion: null,
        result: 'general_doctor'
      },
      {
        id: 7,
        text: 'تب یا تعریق شبانه بی دلیل',
        nextQuestion: null,
        result: 'general_doctor'
      },
      {
        id: 8,
        text: 'نفخ یا دردهای شکمی مکرر و غیرعادی',
        nextQuestion: null,
        result: 'general_doctor'
      },
      {
        id: 9,
        text: 'کم خونی فقر آهن',
        nextQuestion: null,
        result: 'general_doctor'
      },
      {
        id: 10,
        text: 'نمی‌دانم ؟!',
        description: 'ورود به آموزش علائم خطر',
        nextQuestion: null,
        result: 'symptoms_education'
      },
      {
        id: 11,
        text: 'هیچ کدام',
        description: 'شروع تست غربالگری',
        nextQuestion: 11
      }
    ]
  },

  // قدم اول: سوال سن
  "11": {
    id: 11,
    step: 1,
    type: 'multiple_choice',
    text: 'سن شما چند سال است؟',
    options: [
      {
        id: 1,
        text: 'زیر 18 سال',
        nextQuestion: 31
      },
      {
        id: 2,
        text: 'بین 18 تا 44 سال',
        nextQuestion: 21
      },
      {
        id: 3,
        text: 'بین 45 تا 75 سال',
        nextQuestion: 21
      },
      {
        id: 4,
        text: 'بالای 75 سال',
        nextQuestion: null,
        result: 'over_75'
      }
    ]
  },

  // قدم دوم: سوالات غربالگری
  "21": {
    id: 21,
    step: 2,
    type: 'multiple_choice',
    text: 'آیا تاکنون آزمایش خون مخفی در مدفوع از جمله: FIT یا OB انجام داده‌اید؟',
    options: [
      {
        id: 1,
        text: 'بله',
        nextQuestion: 22
      },
      {
        id: 2,
        text: 'خیر',
        nextQuestion: 23
      }
    ]
  },

  "22": {
    id: 22,
    step: 2,
    type: 'multiple_choice',
    text: 'آیا این تست آزمایشگاهی شما مثبت گزارش شده است؟',
    options: [
      {
        id: 1,
        text: 'بله',
        nextQuestion: null,
        result: 'positive_test'
      },
      {
        id: 2,
        text: 'خیر',
        nextQuestion: 23
      }
    ]
  },

  "23": {
    id: 23,
    step: 2,
    type: 'multiple_choice',
    text: 'تاکنون کولونوسکوپی انجام داده‌اید؟',
    options: [
      {
        id: 1,
        text: 'بله',
        nextQuestion: 24
      },
      {
        id: 2,
        text: 'خیر',
        nextQuestion: 31
      }
    ]
  },

  "24": {
    id: 24,
    step: 2,
    type: 'multiple_choice',
    text: 'آیا پاسخ کولونوسکوپی از لحاظ وجود پولیپ یا بدخیمی، نرمال و طبیعی بوده است؟',
    options: [
      {
        id: 1,
        text: 'بله',
        nextQuestion: 31
      },
      {
        id: 2,
        text: 'خیر',
        nextQuestion: 25
      }
    ]
  },

  "25": {
    id: 25,
    step: 2,
    type: 'multiple_choice',
    text: 'نتیجه گزارش یا Report آخرین کولونوسکوپی چه بوده است؟',
    description: '(برای پاسخ دقیق، هم به آخر گزارش کولونوسکوپی (بخش‌های Findings و Impression/Diagnosis) و یا به گزارش پاتولوژی (بخش Final diagnosis/Pathology report) نگاه کنید)',
    options: [
      {
        id: 1,
        text: 'فقط پولیپ هایپرپلاستیک کوچک',
        description: 'Small hyperplastic polyp(s) <10 mm; no dysplasia',
        nextQuestion: 31
      },
      {
        id: 2,
        text: 'پولیپ آدنوماتوز کوچک به سایز زیر 10 میلیمتر (1تا 2 عدد)',
        description: '1-2 small tubular adenomas <10 mm; low-grade dysplasia',
        nextQuestion: 31
      },
      {
        id: 3,
        text: 'بیشتر از 3 تا پولیپ آدنوماتوز',
        description: 'Three or more adenomas (≥3 TAs) or Multiple tubular adenomas',
        nextQuestion: 26
      },
      {
        id: 4,
        text: 'پولیپ بالای 10 میلیمتر (حتی یک عدد)',
        description: 'Adenoma ≥10 mm (≥1 cm); large polyp',
        nextQuestion: 26
      },
      {
        id: 5,
        text: 'اجزای ویلوس یا دیسپلازی درجه بالا',
        description: 'Villous/tubulovillous adenoma or high-grade dysplasia; (also: SSL/SSP with dysplasia)',
        nextQuestion: 26
      },
      {
        id: 6,
        text: 'فقط پولیپ هایپرپلاستیک کوچک بیش از 10 میلی متر',
        description: 'Small hyperplastic polyp(s) >10 mm; no dysplasia',
        nextQuestion: 26
      }
    ]
  },

  "26": {
    id: 26,
    step: 2,
    type: 'multiple_choice',
    text: 'آخرین نوبت کولونوسکوپی کی بوده است؟',
    options: [
      {
        id: 1,
        text: 'کمتر از یک سال پیش',
        nextQuestion: 31
      },
      {
        id: 2,
        text: 'یک تا دو سال پیش',
        nextQuestion: 31
      },
      {
        id: 3,
        text: 'بیشتر از 3 سال پیش',
        nextQuestion: 31
      }
    ]
  },

  // قدم سوم: سندرم‌های ژنتیکی و شرایط ویژه
  "31": {
    id: 31,
    step: 3,
    type: 'multiple_choice',
    text: 'برای شما و یا بستگان درجه اول ( پدر،مادر، برادر، خواهر و یا فرزند) کدام یک از بیماری های ژنتیکی یا سندرم های خانوادگی تشخیص داده شده است؟',
    options: [
      {
        id: 1,
        text: 'سندروم لینچ',
        description: 'Lynch syndrome (HNPCC)',
        nextQuestion: 32
      },
      {
        id: 2,
        text: 'پولیپ آدنوماتوز خانوادگی (FAP)',
        description: 'Familial Adenomatous Polyposis (FAP)',
        nextQuestion: 32
      },
      {
        id: 3,
        text: 'پولیپوز وابسته به MUTYH (MAP)',
        description: 'MUTYH-Associated Polyposis (MAP)',
        nextQuestion: 32
      },
      {
        id: 4,
        text: 'هیچ کدام (یا نمی‌دانم)',
        nextQuestion: 34 }
      ]
    },

    "32": {
      id: 32,
      step: 3,
      type: 'age_input',
      text: 'سن خود را دقیق وارد کنید :',
      options: []
    },

    "33": {
      id: 33,
      step: 3,
      type: 'age_input',
      text: 'سن خود را دقیق وارد کنید :',
      options: []
    },

    "34": {
      id: 34,
      step: 3,
      type: 'multiple_choice',
      text: 'سابقه کدام یک از موارد زیر را دارید؟',
      options: [
        {
          id: 1,
          text: 'سیستیک فیبروزیس (CF)',
          nextQuestion: null
        },
        {
          id: 2,
          text: 'آکرومگالی',
          nextQuestion: null
        },
        {
          id: 3,
          text: 'سابقه پیوند کلیه',
          nextQuestion: null
        },
        {
          id: 4,
          text: 'هیچ کدام',
          nextQuestion: 41
        }
      ]
    },

    // قدم چهارم: IBD و پرتودرمانی
    "41": {
      id: 41,
      step: 4,
      type: 'multiple_choice',
      text: 'آیا پزشک برای شما بیماری التهابی روده (IBD) تشخیص داده است؟',
      description: 'IBDها شامل کولیت اولسراتیو (UC) یا بیماری کرون (Crohn’s) میباشد.',
      options: [
        {
          id: 1,
          text: 'بله',
          nextQuestion: 42
        },
        {
          id: 2,
          text: 'خیر',
          nextQuestion: 46
        }
      ]
    },

    "42": {
      id: 42,
      step: 4,
      type: 'multiple_choice',
      text: 'کدام موارد درباره IBD شما درست است؟',
      options: [
        {
          id: 1,
          text: 'فقط پروکتیت محدود به راست‌روده (رکتوم و سیگموئید)',
          description: 'Ulcerative proctitis (rectosigmoiditis)',
          nextQuestion: 46
        },
        {
          id: 2,
          text: 'کولیت اولسراتیو با درگیری فراتر از راست‌روده',
          description: 'Ulcerative colitis beyond rectum (left-sided or extensive/pancolitis)',
          nextQuestion: 43
        },
        {
          id: 3,
          text: 'کرون با درگیری کولون (روده بزرگ)',
          description: 'Crohn’s disease with colonic involvement',
          nextQuestion: 43
        },
        {
          id: 4,
          text: 'کرون بدون درگیری کولون (فقط ایلئوم یا روده باریک)',
          description: 'Crohn’s disease without colonic involvement',
          nextQuestion: 46
        },
        {
          id: 5,
          text: 'هیچ کدام (یا نمی‌دانم)',
          nextQuestion: 43
        }
      ]
    },

    "43": {
      id: 43,
      step: 4,
      type: 'multiple_choice',
      text: 'آیا پزشک برای شما تشخیص PSC گذاشته است؟',
      description: 'Primary Sclerosing Cholangitis: کلانژیت اسکروزان اولیه',
      options: [
        {
          id: 1,
          text: 'بله',
          nextQuestion: null
        },
        {
          id: 2,
          text: 'خیر (یا نمی‌دانم)',
          nextQuestion: 44
        }
      ]
    },

    "44": {
      id: 44,
      step: 4,
      type: 'multiple_choice',
      text: 'از چه سالی علائم کولیتی یا تشخیص IBD داشته اید؟',
      options: [
        {
          id: 1,
          text: 'کمتر از 8 سال پیش',
          nextQuestion: 45
        },
        {
          id: 2,
          text: 'بیشتر از 8 سال پیش',
          nextQuestion: null
        },
        {
          id: 3,
          text: 'نمی‌دانم',
          nextQuestion: null
        }
      ]
    },

    "45": {
      id: 45,
      step: 4,
      type: 'multiple_choice',
      text: 'دقیقا چند سال پیش تشخیص داده شده است؟',
      description: 'یا علائم از چند سال پیش شروع شده است',
      options: [
        { id: 1, text: 'یک سال پیش', nextQuestion: 46 },
        { id: 2, text: 'دوسال پیش', nextQuestion: 46 },
        { id: 3, text: 'سه سال پیش', nextQuestion: 46 },
        { id: 4, text: 'چهار سال پیش', nextQuestion: 46 },
        { id: 5, text: 'پنج سال پیش', nextQuestion: 46 },
        { id: 6, text: 'شش سال پیش', nextQuestion: 46 },
        { id: 7, text: 'هفت سال پیش', nextQuestion: 46 }
      ]
    },

    "46": {
      id: 46,
      step: 4,
      type: 'multiple_choice',
      text: 'آیا قبل از 18 سالگی، سابقه پرتو درمانی یا تصویربرداری در ناحیه شکم و لگن داشته‌اید؟',
      options: [
        {
          id: 1,
          text: 'بله',
          nextQuestion: 47
        },
        {
          id: 2,
          text: 'خیر (یا نمی‌دانم)',
          nextQuestion: 51
        }
      ]
    },

    "47": {
      id: 47,
      step: 4,
      type: 'age_input',
      text: 'سن دقیق خود را وارد کنید:',
      options: []
    },

    // قدم پنجم: سابقه خانوادگی
  "51": {
    id: 51,
    step: 5,
    type: 'multiple_choice',
    text: 'در خانواده درجه یک (پدر، مادر، خواهر، برادر) کسی تاکنون پولیپ پیشرفته یا سرطان روده بزرگ داشته است؟',
    options: [
      {
        id: 1,
        text: 'بله',
        nextQuestion: 53
      },
      {
        id: 2,
        text: 'خیر',
        nextQuestion: 61
      }
    ]
  },

  "53": {
      id: 53,
      step: 5,
      type: 'age_input',
      text: 'سن دقیق خود را وارد کنید:',
      options: []
    },

    "54": {
      id: 54,
      step: 5,
      type: 'age_input',
      text: 'سن دقیق ابتلای فرد بیمار در خانواده را وارد کنید:',
      options: []
    },

    // قدم ششم: سن نهایی
    "61": {
      id: 61,
      step: 6,
      type: 'age_input',
      text: 'سن دقیق خود را اعلام کنید:',
      options: []
    }
};

export default questionsData;