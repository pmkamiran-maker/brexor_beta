const BrexorPages=(()=>{
  const I18N = {
    ru: {
      home:'Главная', company:'О компании', mission:'Миссия', history:'История', production:'Производство', laboratory:'Лаборатория', trusted:'С кем мы работаем', vacancies:'Вакансии', reviews:'Отзывы', documents:'Документы', marking:'Маркировка', products:'Продукция', oils:'Масла', greases:'Смазки', coolants:'Охлаждающие жидкости', catalog:'Каталог', analogs:'Аналоги', contract:'Контракт', partners:'Партнёры', advantages:'Наши преимущества', dealer:'Как стать дилером', marketing:'Маркетинговые материалы', press:'Пресс', news:'Новости', factoryPhotos:'Фотографии завода', clientPhotos:'Фотографии клиентов', contacts:'Контакты', warehouse:'Склады', quality:'Качество', downloads:'Загрузки', search:'Поиск', login:'Вход', register:'Регистрация', account:'Кабинет', admin:'Админ', logout:'Выход', switchAccount:'Сменить аккаунт', myAccount:'Мой кабинет', all:'Все', request:'Оставить заявку', order:'Заказать', learnMore:'Подробнее', datasheet:'TDS', download:'Скачать', submit:'Отправить', name:'ФИО', phone:'Телефон', email:'Почта', companyField:'Компания', city:'Адрес доставки / город', message:'Сообщение', consent:'Согласен на обработку данных для ответа на заявку.', submitOk:'Заявка сохранена.', noResults:'Ничего не найдено', results:'результатов', searchPlaceholder:'Поиск по продукту, вязкости, стандарту, применению или документу', category:'Категория', viscosity:'Вязкость', approvals:'Допуски / стандарты', application:'Применение', packaging:'Фасовка', features:'Ключевые свойства', related:'Похожие продукты', cookieText:'Мы используем обязательные cookie для языка, сессии, согласия и корректной работы форм. Аналитика подключается только после отдельной настройки.', accept:'Принять', decline:'Только необходимые', privacy:'Политика конфиденциальности', cookiePolicy:'Cookie-файлы', save:'Сохранить', upload:'Загрузить', edit:'Редактировать', delete:'Удалить', status:'Статус', media:'Медиа', settings:'Настройки', leads:'Заявки', exportCsv:'Выгрузить CSV', password:'Пароль', google:'Войти через Google', adminOnly:'Нужны права администратора.', route404:'Страница не найдена', heroTitle:'BREXOR INDUSTRIAL LUBRICANTS', heroLead:'Промышленные масла, пластичные смазки и технические жидкости для тяжёлой эксплуатации.', heroText:'Каталог для B2B-поставок: редукторы, гидравлика, двигатели, трансмиссии, компрессоры, цепи, судовое оборудование, автопарки и промышленность.', openCatalog:'Открыть каталог', productCount:'позиций', quickRequest:'Быстрая заявка', allDocs:'Все документы', noDocs:'Документы не найдены', accountText:'Личный кабинет клиента: заявки, документы и быстрый доступ к каталогу.', tdsNote:'Перед коммерческой публикацией замените демонстрационные TDS на утвержденные паспорта качества.', formProduct:'Интересующий продукт', owner:'Владелец бренда', technicalSelection:'Технический подбор', adminLoginNote:'', googleNotConfigured:'Google OAuth не настроен. Добавьте GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET и PUBLIC_BASE_URL в .env.', more:'Еще', cart:'Корзина', addToCart:'В корзину', selectedProducts:'Выбранные товары', quantity:'Количество', price:'Цена', total:'Итого', discount:'Скидка', remove:'Убрать', clearCart:'Очистить корзину', sendCart:'Отправить заявку по корзине', cartEmpty:'Корзина пока пустая', priceOnRequest:'Цена по запросу', continueShopping:'Добавить/заменить товар', sending:'Отправка...'
    },
    en: {
      home:'Home', company:'Company', mission:'Mission', history:'History', production:'Production', laboratory:'Laboratory', trusted:'Trusted by', vacancies:'Careers', reviews:'Reviews', documents:'Documents', marking:'Traceability', products:'Products', oils:'Oils', greases:'Greases', coolants:'Coolants', catalog:'Catalog', analogs:'Analogs', contract:'Contract', partners:'Partners', advantages:'Advantages', dealer:'Become a dealer', marketing:'Marketing materials', press:'Press', news:'News', factoryPhotos:'Factory photos', clientPhotos:'Client photos', contacts:'Contacts', warehouse:'Warehouses', quality:'Quality', downloads:'Downloads', search:'Search', login:'Login', register:'Register', account:'Account', admin:'Admin', logout:'Logout', switchAccount:'Switch account', myAccount:'My account', all:'All', request:'Send request', order:'Order', learnMore:'Details', datasheet:'TDS', download:'Download', submit:'Send', name:'Full name', phone:'Phone', email:'Email', companyField:'Company', city:'Delivery address / city', message:'Message', consent:'I agree to data processing for responding to this request.', submitOk:'Request saved.', noResults:'No results found', results:'results', searchPlaceholder:'Search product, viscosity, standard, application or document', category:'Category', viscosity:'Viscosity', approvals:'Approvals / standards', application:'Application', packaging:'Packaging', features:'Key features', related:'Related products', cookieText:'We use required cookies for language, session, consent and forms. Analytics is enabled only after configuration.', accept:'Accept', decline:'Required only', privacy:'Privacy policy', cookiePolicy:'Cookies', save:'Save', upload:'Upload', edit:'Edit', delete:'Delete', status:'Status', media:'Media', settings:'Settings', leads:'Leads', exportCsv:'Export CSV', password:'Password', google:'Continue with Google', adminOnly:'Admin rights are required.', route404:'Page not found', heroTitle:'BREXOR INDUSTRIAL LUBRICANTS', heroLead:'Industrial oils, greases and technical fluids for heavy-duty operation.', heroText:'B2B catalog for gear units, hydraulics, engines, transmissions, compressors, chains, marine equipment, fleets and industry.', openCatalog:'Open catalog', productCount:'items', quickRequest:'Quick request', allDocs:'All documents', noDocs:'No documents found', accountText:'Customer account: requests, documents and catalog access.', tdsNote:'Replace demo TDS with approved quality passports before commercial launch.', formProduct:'Product of interest', owner:'Brand owner', technicalSelection:'Technical selection', adminLoginNote:'', googleNotConfigured:'Google OAuth is not configured. Add GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and PUBLIC_BASE_URL to .env.', more:'More', cart:'Cart', addToCart:'Add to cart', selectedProducts:'Selected products', quantity:'Quantity', price:'Price', total:'Total', discount:'Discount', remove:'Remove', clearCart:'Clear cart', sendCart:'Send cart request', cartEmpty:'Cart is empty', priceOnRequest:'Price on request', continueShopping:'Add/replace item', sending:'Sending...'
    },
    tr: {
      home:'Ana sayfa', company:'Şirket', mission:'Misyon', history:'Tarihçe', production:'Üretim', laboratory:'Laboratuvar', trusted:'Referanslar', vacancies:'Kariyer', reviews:'Yorumlar', documents:'Belgeler', marking:'İzleme', products:'Ürünler', oils:'Yağlar', greases:'Gresler', coolants:'Soğutma sıvıları', catalog:'Katalog', analogs:'Muadiller', contract:'Fason', partners:'Partnerler', advantages:'Avantajlar', dealer:'Bayi olmak', marketing:'Pazarlama materyalleri', press:'Basın', news:'Haberler', factoryPhotos:'Fabrika fotoğrafları', clientPhotos:'Müşteri fotoğrafları', contacts:'İletişim', warehouse:'Depolar', quality:'Kalite', downloads:'İndirmeler', search:'Arama', login:'Giriş', register:'Kayıt', account:'Hesabım', admin:'Admin', logout:'Çıkış', switchAccount:'Hesap değiştir', myAccount:'Hesabım', all:'Tümü', request:'Talep gönder', order:'Sipariş', learnMore:'Detaylar', datasheet:'TDS', download:'İndir', submit:'Gönder', name:'Ad Soyad', phone:'Telefon', email:'E-posta', companyField:'Şirket', city:'Teslimat adresi / şehir', message:'Mesaj', consent:'Talebe yanıt için verilerin işlenmesini kabul ediyorum.', submitOk:'Talep kaydedildi.', noResults:'Sonuç bulunamadı', results:'sonuç', searchPlaceholder:'Ürün, viskozite, standart, uygulama veya belge ara', category:'Kategori', viscosity:'Viskozite', approvals:'Onaylar / standartlar', application:'Uygulama', packaging:'Ambalaj', features:'Temel özellikler', related:'Benzer ürünler', cookieText:'Dil, oturum, onay ve formlar için zorunlu çerezler kullanıyoruz. Analitik yalnızca yapılandırmadan sonra açılır.', accept:'Kabul et', decline:'Zorunlu', privacy:'Gizlilik politikası', cookiePolicy:'Çerezler', save:'Kaydet', upload:'Yükle', edit:'Düzenle', delete:'Sil', status:'Durum', media:'Medya', settings:'Ayarlar', leads:'Talepler', exportCsv:'CSV indir', password:'Şifre', google:'Google ile giriş', adminOnly:'Yönetici yetkisi gerekiyor.', route404:'Sayfa bulunamadı', heroTitle:'BREXOR INDUSTRIAL LUBRICANTS', heroLead:'Ağır çalışma koşulları için endüstriyel yağlar, gresler ve teknik sıvılar.', heroText:'Dişli kutuları, hidrolik, motorlar, transmisyon, kompresör, zincir, denizcilik ekipmanı, filolar ve sanayi için B2B katalog.', openCatalog:'Katalog aç', productCount:'ürün', quickRequest:'Hızlı talep', allDocs:'Tüm belgeler', noDocs:'Belge bulunamadı', accountText:'Müşteri hesabı: talepler, belgeler ve katalog erişimi.', tdsNote:'Ticari yayından önce demo TDS dosyalarını onaylı kalite belgeleriyle değiştirin.', formProduct:'İlgilenilen ürün', owner:'Marka sahibi', technicalSelection:'Teknik seçim', adminLoginNote:'', googleNotConfigured:'Google OAuth yapılandırılmadı. .env dosyasına GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET ve PUBLIC_BASE_URL ekleyin.', more:'Daha fazla', cart:'Sepet', addToCart:'Sepete ekle', selectedProducts:'Seçili ürünler', quantity:'Miktar', price:'Fiyat', total:'Toplam', discount:'İndirim', remove:'Kaldır', clearCart:'Sepeti temizle', sendCart:'Sepet talebi gönder', cartEmpty:'Sepet boş', priceOnRequest:'Fiyat için iletişime geçin', continueShopping:'Ürün ekle/değiştir', sending:'Gönderiliyor...'
    }
  };

  const FAMILY_TEXT = {
    oil: {
      ru:'Редукторные, гидравлические, моторные, трансмиссионные, компрессорные, высокотемпературные, цепные и судовые масла для промышленности и транспорта.',
      en:'Gear, hydraulic, engine, transmission, compressor, high-temperature, chain and marine oils for industry and transport.',
      tr:'Sanayi ve taşımacılık için dişli, hidrolik, motor, transmisyon, kompresör, yüksek sıcaklık, zincir ve deniz yağları.'
    },
    grease: {
      ru:'Пластичные смазки для универсальных, автомобильных, индустриальных, железнодорожных, судовых, авиационных и стекольных применений.',
      en:'Greases for universal, automotive, industrial, railway, marine, aviation and glass-industry applications.',
      tr:'Çok amaçlı, otomotiv, endüstriyel, demiryolu, deniz, havacılık ve cam endüstrisi uygulamaları için gresler.'
    },
    coolant: {
      ru:'Антифризы, тосол и защитные жидкости для систем охлаждения, антикоррозионной защиты и технологических контуров.',
      en:'Antifreeze, tosol coolants and protective fluids for cooling systems, corrosion protection and process circuits.',
      tr:'Soğutma sistemleri, korozyon koruması ve proses devreleri için antifriz, tosol ve koruyucu sıvılar.'
    }
  };

  const INFO_PAGES = {
  "about": {
    "title": {
      "ru": "О компании",
      "en": "About BREXOR",
      "tr": "BREXOR hakkında"
    },
    "lead": {
      "ru": "Редуктор в цехе, двигатель грузовика и гидравлика крана работают под разной нагрузкой. В BREXOR мы начинаем подбор масла с вопроса о вашей технике.",
      "en": "A workshop gearbox, a truck engine and a crane’s hydraulics each carry a different load. At BREXOR we start by asking about your equipment.",
      "tr": "Bir atölye redüktörü, kamyon motoru ve vinç hidroliği farklı yükler altında çalışır. BREXOR’da yağ seçimine ekipmanınızı tanıyarak başlarız."
    },
    "image": "/assets/images/company/about.webp",
    "sections": []
  },
  "mission": {
    "title": {
      "ru": "Зачем мы работаем",
      "en": "Why we do this",
      "tr": "Amacımız"
    },
    "lead": {
      "ru": "Механику важно знать, что заливать при следующем обслуживании и почему. Наша задача — сделать выбор понятным.",
      "en": "A mechanic needs to know which lubricant to use at the next service and why. We want that choice to be clear.",
      "tr": "Bir teknisyenin bir sonraki bakımda hangi yağı neden kullanacağını bilmesi gerekir. Amacımız bu seçimi kolaylaştırmak."
    },
    "image": "/assets/images/company/mission.webp",
    "sections": [
      [
        {
          "ru": "С чего начать",
          "en": "Where to start",
          "tr": "İlk adım"
        },
        {
          "ru": "Назовите модель узла и масло, которое используете сейчас. Опишите нагрузку и температуру в работе.",
          "en": "Tell us the component model and the oil you use today, along with its operating load and temperature.",
          "tr": "Parçanın modelini ve kullandığınız yağı belirtin. Çalışma yükünü ve sıcaklığını anlatın."
        }
      ],
      [
        {
          "ru": "Что сверить",
          "en": "What to compare",
          "tr": "Neleri karşılaştırmalı"
        },
        {
          "ru": "Сопоставьте требования руководства с вязкостью и спецификациями в техническом листе продукта.",
          "en": "Compare the manual’s requirements with the viscosity and specifications on the product data sheet.",
          "tr": "Kılavuzdaki gereksinimleri ürünün teknik föyündeki viskozite ve şartnamelerle karşılaştırın."
        }
      ]
    ]
  },
  "history": {
    "title": {
      "ru": "История BREXOR",
      "en": "The BREXOR story",
      "tr": "BREXOR’un hikâyesi"
    },
    "lead": {
      "ru": "В основе линейки BREXOR — промышленные масла. Сегодня в каталоге рядом с ними представлены пластичные смазки и охлаждающие жидкости.",
      "en": "Industrial oils are at the heart of the BREXOR range. Today the catalogue also includes greases and coolants.",
      "tr": "BREXOR ürün gamının temelinde endüstriyel yağlar var. Bugün katalogda gresler ve soğutma sıvıları da yer alıyor."
    },
    "image": "/assets/images/company/history.webp",
    "sections": [
      [
        {
          "ru": "Промышленная линейка",
          "en": "Industrial range",
          "tr": "Endüstriyel ürünler"
        },
        {
          "ru": "По редукторным и гидравлическим маслам хорошо видно, как меняется выбор продукта в зависимости от задачи.",
          "en": "Gear and hydraulic oils illustrate how the application shapes the choice of lubricant.",
          "tr": "Dişli ve hidrolik yağları, kullanım alanına göre ürün seçiminin nasıl değiştiğini gösterir."
        }
      ],
      [
        {
          "ru": "Каталог сегодня",
          "en": "The catalogue today",
          "tr": "Bugünkü katalog"
        },
        {
          "ru": "У каждого продукта есть своя карточка. В ней собраны назначение, варианты фасовки и технический лист.",
          "en": "Each product has its own page with applications, pack sizes and a data sheet.",
          "tr": "Her ürünün kullanım alanını, ambalaj seçeneklerini ve teknik föyünü içeren bir sayfası var."
        }
      ]
    ]
  },
  "production": {
    "title": {
      "ru": "Как производят смазочные материалы",
      "en": "How lubricants are made",
      "tr": "Yağlayıcılar nasıl üretilir?"
    },
    "lead": {
      "ru": "Путь масла от рецептуры до бочки включает подбор компонентов, смешивание и фасовку. У каждого этапа своя задача.",
      "en": "An oil goes through component selection, blending and filling before it reaches a drum. Each step serves a purpose.",
      "tr": "Yağ, varile dolmadan önce bileşen seçimi, harmanlama ve dolum aşamalarından geçer. Her adımın ayrı bir amacı vardır."
    },
    "image": "/assets/images/company/production.webp",
    "sections": [
      [
        {
          "ru": "Почему важна рецептура",
          "en": "Why formulation matters",
          "tr": "Formül neden önemli?"
        },
        {
          "ru": "Базовое масло и пакет присадок подбирают под назначение продукта. Для редуктора и гидравлической системы требования различаются.",
          "en": "The base oil and additives are selected for the application. A gearbox and a hydraulic system have different requirements.",
          "tr": "Baz yağ ve katkılar kullanım alanına göre seçilir. Redüktör ile hidrolik sistemin gereksinimleri farklıdır."
        }
      ],
      [
        {
          "ru": "Что указывает маркировка",
          "en": "Reading the label",
          "tr": "Etikette neler var?"
        },
        {
          "ru": "При приёмке поставки сверьте название продукта, класс вязкости и номер партии с сопроводительными документами.",
          "en": "On delivery, compare the product name, viscosity grade and batch number with the accompanying documents.",
          "tr": "Teslimatta ürün adını, viskozite sınıfını ve parti numarasını sevk belgeleriyle karşılaştırın."
        }
      ]
    ]
  },
  "laboratory": {
    "title": {
      "ru": "Что проверяет лаборатория",
      "en": "What the laboratory measures",
      "tr": "Laboratuvarda ne ölçülür?"
    },
    "lead": {
      "ru": "Два масла могут выглядеть одинаково. Измерения помогают понять, чем они различаются и для какой задачи подходит каждое.",
      "en": "Two oils can look identical. Measurements help explain how they differ and where each belongs.",
      "tr": "İki yağ aynı görünebilir. Ölçümler aralarındaki farkı ve hangi işe uygun olduklarını gösterir."
    },
    "image": "/assets/images/company/laboratory.webp",
    "sections": [
      [
        {
          "ru": "Вязкость при нагреве",
          "en": "Viscosity and temperature",
          "tr": "Sıcaklık ve viskozite"
        },
        {
          "ru": "В техническом листе ищите температуру измерения. Числа вязкости можно сопоставлять, когда условия одинаковы.",
          "en": "Look for the test temperature on the data sheet. Compare viscosity values measured under the same conditions.",
          "tr": "Teknik föyde ölçüm sıcaklığına bakın. Viskozite değerlerini aynı koşullarda ölçüldüklerinde karşılaştırın."
        }
      ],
      [
        {
          "ru": "Чистота гидравлического масла",
          "en": "Hydraulic oil cleanliness",
          "tr": "Hidrolik yağın temizliği"
        },
        {
          "ru": "Код ISO 4406 описывает содержание частиц. Его сопоставляют с требованиями конкретной гидравлической системы.",
          "en": "The ISO 4406 code describes particle contamination. Compare it with the requirements of the hydraulic system.",
          "tr": "ISO 4406 kodu parçacık kirliliğini tanımlar. Kodu ilgili hidrolik sistemin gereksinimleriyle karşılaştırın."
        }
      ]
    ]
  },
  "trusted": {
    "title": {
      "ru": "С кем мы работаем",
      "en": "Who we work with",
      "tr": "Kimlerle çalışıyoruz?"
    },
    "lead": {
      "ru": "У механика, начальника автопарка и дилера разные вопросы к одному продукту. Расскажите, какую задачу решаете вы.",
      "en": "A mechanic, a fleet manager and a distributor ask different questions about the same product. Tell us what matters to you.",
      "tr": "Bir teknisyen, filo yöneticisi ve bayi aynı ürün hakkında farklı sorular sorar. Sizin için neyin önemli olduğunu anlatın."
    },
    "image": "/assets/images/company/trusted.webp",
    "sections": [
      [
        {
          "ru": "Сервис и эксплуатация",
          "en": "Service and maintenance",
          "tr": "Servis ve bakım"
        },
        {
          "ru": "Для подбора укажите узел, режим работы и требования изготовителя техники.",
          "en": "For a selection enquiry, tell us about the component, duty cycle and equipment maker’s requirements.",
          "tr": "Ürün seçimi için parçayı, çalışma düzenini ve ekipman üreticisinin gereksinimlerini belirtin."
        }
      ],
      [
        {
          "ru": "Закупки и дилеры",
          "en": "Purchasing and distribution",
          "tr": "Satın alma ve bayiler"
        },
        {
          "ru": "Для предложения по поставке укажите регион, нужную фасовку и плановый объём.",
          "en": "For a supply quotation, include your region, pack size and expected volume.",
          "tr": "Tedarik teklifi için bölgenizi, ambalajı ve planlanan miktarı paylaşın."
        }
      ]
    ]
  },
  "vacancies": {
    "title": {
      "ru": "Работа в BREXOR",
      "en": "Careers at BREXOR",
      "tr": "BREXOR’da kariyer"
    },
    "lead": {
      "ru": "Если вы знаете промышленную технику или умеете объяснять сложные продукты покупателям, расскажите нам о своём опыте.",
      "en": "If you know industrial equipment or enjoy explaining technical products to buyers, tell us about your experience.",
      "tr": "Endüstriyel ekipmanı tanıyor veya teknik ürünleri müşterilere anlatmayı seviyorsanız deneyiminizi paylaşın."
    },
    "image": "/assets/images/company/vacancies.webp",
    "sections": [
      [
        {
          "ru": "Ваше направление",
          "en": "Your area of interest",
          "tr": "İlgi alanınız"
        },
        {
          "ru": "Укажите, что вам ближе — технический подбор, работа с дилерами или подготовка материалов для каталога.",
          "en": "Tell us whether you prefer technical selection, dealer relations or preparing product information.",
          "tr": "Teknik ürün seçimi, bayi ilişkileri veya katalog içeriğinden hangisiyle ilgilendiğinizi belirtin."
        }
      ],
      [
        {
          "ru": "Как представиться",
          "en": "Introduce yourself",
          "tr": "Kendinizi tanıtın"
        },
        {
          "ru": "Оставьте контакты и опишите один проект, за который отвечали лично. Укажите город и желаемую роль.",
          "en": "Leave your contact details and describe a project you personally handled. Include your city and preferred role.",
          "tr": "İletişim bilgilerinizi, şehrinizi, istediğiniz görevi ve sorumluluğunu üstlendiğiniz bir projeyi yazın."
        }
      ]
    ]
  },
  "reviews": {
    "title": {
      "ru": "Опыт эксплуатации",
      "en": "Experiences from the field",
      "tr": "Sahadan deneyimler"
    },
    "lead": {
      "ru": "Как масло показало себя на вашей технике? Особенно интересны наблюдения, которые помогут другому механику в похожих условиях.",
      "en": "How did the lubricant perform on your equipment? Share an observation that could help another mechanic in similar conditions.",
      "tr": "Yağ ekipmanınızda nasıl performans gösterdi? Benzer koşullarda çalışan bir teknisyene yardımcı olacak gözleminizi paylaşın."
    },
    "image": "/assets/images/company/reviews.webp",
    "sections": [
      [
        {
          "ru": "Опишите условия",
          "en": "Describe the conditions",
          "tr": "Koşulları anlatın"
        },
        {
          "ru": "Назовите продукт, модель оборудования и наработку. Так читателю будет понятен контекст.",
          "en": "Name the product, equipment model and operating hours so the reader can understand the context.",
          "tr": "Okurun koşulları anlaması için ürünü, ekipman modelini ve çalışma saatini yazın."
        }
      ],
      [
        {
          "ru": "Поделитесь наблюдением",
          "en": "Share an observation",
          "tr": "Gözleminizi paylaşın"
        },
        {
          "ru": "Что вы заметили при обслуживании или замене масла? Если делали анализ, укажите, какие показатели сравнивали.",
          "en": "What did you notice during servicing or an oil change? If you tested the oil, tell us which values you compared.",
          "tr": "Bakım veya yağ değişimi sırasında ne fark ettiniz? Yağı analiz ettiyseniz hangi değerleri karşılaştırdığınızı belirtin."
        }
      ]
    ]
  },
  "marking": {
    "title": {
      "ru": "Маркировка и прослеживаемость",
      "en": "Traceability",
      "tr": "İzlenebilirlik"
    },
    "lead": {
      "ru": "Раздел для кодов партии, маркировки упаковки, сертификатов и подтверждения происхождения продукции.",
      "en": "Batch codes, package labeling, certificates and product origin confirmation.",
      "tr": "Parti kodları, ambalaj etiketleri, sertifikalar ve ürün menşe teyidi için bölüm."
    },
    "sections": [
      [
        {
          "ru": "Партия",
          "en": "Batch",
          "tr": "Parti"
        },
        {
          "ru": "Учет номера партии, даты производства и фасовки.",
          "en": "Tracking of batch number, production date and filling date.",
          "tr": "Parti numarası, üretim tarihi ve dolum tarihinin takibi."
        }
      ],
      [
        {
          "ru": "Документы",
          "en": "Documents",
          "tr": "Belgeler"
        },
        {
          "ru": "TDS, SDS, сертификат качества и контрактные реквизиты доступны в разделе загрузок.",
          "en": "TDS, SDS, quality certificate and contractual details are available in downloads.",
          "tr": "TDS, SDS, kalite sertifikası ve sözleşme bilgileri indirmeler bölümünde mevcuttur."
        }
      ],
      [
        {
          "ru": "Проверка",
          "en": "Verification",
          "tr": "Doğrulama"
        },
        {
          "ru": "На публичном сайте можно разместить инструкции по проверке подлинности упаковки.",
          "en": "Instructions for checking package authenticity can be published on the site.",
          "tr": "Ambalaj doğrulama talimatları genel sitede yayınlanabilir."
        }
      ]
    ]
  },
  "contract": {
    "title": {
      "ru": "Контрактное производство",
      "en": "Contract manufacturing",
      "tr": "Fason üretim"
    },
    "lead": {
      "ru": "Производство масел, смазок и технических жидкостей под требования клиента и упаковку заказчика.",
      "en": "Production of oils, greases and technical fluids according to customer specifications and packaging.",
      "tr": "Müşteri şartnamesi ve ambalajına göre yağ, gres ve teknik sıvı üretimi."
    },
    "sections": [
      [
        {
          "ru": "Техническое задание",
          "en": "Specification",
          "tr": "Teknik şartname"
        },
        {
          "ru": "Тип продукта, вязкость, допуски, объем, фасовка и рынок поставки.",
          "en": "Product type, viscosity, approvals, volume, packaging and supply market.",
          "tr": "Ürün tipi, viskozite, onaylar, hacim, ambalaj ve tedarik pazarı."
        }
      ],
      [
        {
          "ru": "Партия",
          "en": "Batch",
          "tr": "Parti"
        },
        {
          "ru": "Расчет минимальной партии, этикетки, документы и сроки.",
          "en": "Minimum batch calculation, labels, documents and lead time.",
          "tr": "Minimum parti hesabı, etiketler, belgeler ve süreler."
        }
      ],
      [
        {
          "ru": "Контроль",
          "en": "Control",
          "tr": "Kontrol"
        },
        {
          "ru": "Паспорт качества, TDS/SDS и архив партии.",
          "en": "Quality passport, TDS/SDS and batch archive.",
          "tr": "Kalite belgesi, TDS/SDS ve parti arşivi."
        }
      ]
    ]
  },
  "partners": {
    "title": {
      "ru": "Партнерам",
      "en": "Partners",
      "tr": "Partnerler"
    },
    "lead": {
      "ru": "Инструменты для дилеров, сервисных компаний и региональных представителей.",
      "en": "Tools for dealers, service companies and regional representatives.",
      "tr": "Bayiler, servis şirketleri ve bölge temsilcileri için araçlar."
    },
    "sections": [
      [
        {
          "ru": "Дилерам",
          "en": "For dealers",
          "tr": "Bayiler için"
        },
        {
          "ru": "Каталог, прайсы, маркетинговые материалы и технические консультации.",
          "en": "Catalog, price lists, marketing materials and technical consultations.",
          "tr": "Katalog, fiyat listeleri, pazarlama materyalleri ve teknik danışmanlık."
        }
      ],
      [
        {
          "ru": "Сервисам",
          "en": "For service centers",
          "tr": "Servisler için"
        },
        {
          "ru": "Подбор продуктов по технике и регламентам обслуживания.",
          "en": "Product selection by equipment and maintenance regulations.",
          "tr": "Ekipmana ve bakım prosedürlerine göre ürün seçimi."
        }
      ],
      [
        {
          "ru": "B2B",
          "en": "B2B",
          "tr": "B2B"
        },
        {
          "ru": "Заявки, документы, выгрузки и учет обращения в админ-панели.",
          "en": "Requests, documents, exports and request tracking in the admin panel.",
          "tr": "Admin panelinde talepler, belgeler, dışa aktarımlar ve başvuru takibi."
        }
      ]
    ]
  },
  "advantages": {
    "title": {
      "ru": "Наши преимущества",
      "en": "Advantages",
      "tr": "Avantajlar"
    },
    "lead": {
      "ru": "Полный каталог, поиск, многоязычность, заявки, документы и админ-панель.",
      "en": "Full catalog, search, multilingual interface, requests, documents and admin panel.",
      "tr": "Tam katalog, arama, çok dilli yapı, talepler, belgeler ve admin paneli."
    },
    "sections": [
      [
        {
          "ru": "Поиск",
          "en": "Search",
          "tr": "Arama"
        },
        {
          "ru": "Поиск по названию, вязкости, стандартам, категории, применению и документам.",
          "en": "Search by name, viscosity, standards, category, application and documents.",
          "tr": "İsim, viskozite, standartlar, kategori, uygulama ve belgelere göre arama."
        }
      ],
      [
        {
          "ru": "Документы",
          "en": "Documents",
          "tr": "Belgeler"
        },
        {
          "ru": "TDS, SDS, сертификаты и каталоги доступны для скачивания.",
          "en": "TDS, SDS, certificates and catalogs are available for download.",
          "tr": "TDS, SDS, sertifikalar ve kataloglar indirilebilir."
        }
      ],
      [
        {
          "ru": "Управление",
          "en": "Management",
          "tr": "Yönetim"
        },
        {
          "ru": "Администратор меняет продукты, изображения, документы и настройки.",
          "en": "The administrator manages products, images, documents and settings.",
          "tr": "Yönetici ürünleri, görselleri, belgeleri ve ayarları düzenler."
        }
      ]
    ]
  },
  "dealer": {
    "title": {
      "ru": "Как стать дилером",
      "en": "Become a dealer",
      "tr": "Bayi olmak"
    },
    "lead": {
      "ru": "Оставьте заявку с регионом, компанией, направлениями продукции и планируемым объемом.",
      "en": "Send a request with region, company, product families and planned volume.",
      "tr": "Bölge, şirket, ürün aileleri ve planlanan hacimle talep gönderin."
    },
    "sections": [
      [
        {
          "ru": "Шаг 1",
          "en": "Step 1",
          "tr": "Adım 1"
        },
        {
          "ru": "Отправьте заявку через форму.",
          "en": "Submit a request through the form.",
          "tr": "Form üzerinden talep gönderin."
        }
      ],
      [
        {
          "ru": "Шаг 2",
          "en": "Step 2",
          "tr": "Adım 2"
        },
        {
          "ru": "Получите каталог, условия, документы и региональную политику.",
          "en": "Receive the catalog, terms, documents and regional policy.",
          "tr": "Katalog, koşullar, belgeler ve bölgesel politikayı alın."
        }
      ],
      [
        {
          "ru": "Шаг 3",
          "en": "Step 3",
          "tr": "Adım 3"
        },
        {
          "ru": "Согласуйте ассортимент, логистику и маркетинговые материалы.",
          "en": "Agree on the product range, logistics and marketing materials.",
          "tr": "Ürün gamı, lojistik ve pazarlama materyallerini netleştirin."
        }
      ]
    ]
  },
  "marketing-materials": {
    "title": {
      "ru": "Маркетинговые материалы",
      "en": "Marketing materials",
      "tr": "Pazarlama materyalleri"
    },
    "lead": {
      "ru": "Каталоги, фото, презентации, карточки продукции и документы для дилеров.",
      "en": "Catalogs, photos, presentations, product cards and documents for dealers.",
      "tr": "Bayiler için kataloglar, fotoğraflar, sunumlar, ürün kartları ve belgeler."
    },
    "sections": [
      [
        {
          "ru": "Каталоги",
          "en": "Catalogs",
          "tr": "Kataloglar"
        },
        {
          "ru": "PDF-каталоги и обучающие материалы доступны в загрузках.",
          "en": "PDF catalogs and training materials are available in downloads.",
          "tr": "PDF kataloglar ve eğitim materyalleri indirmelerde mevcuttur."
        }
      ],
      [
        {
          "ru": "Медиа",
          "en": "Media",
          "tr": "Medya"
        },
        {
          "ru": "Администратор может загружать изображения и документы в разделе Admin → Медиа.",
          "en": "The administrator can upload images and documents in Admin → Media.",
          "tr": "Yönetici Admin → Medya bölümünden görsel ve belge yükleyebilir."
        }
      ],
      [
        {
          "ru": "Дилеры",
          "en": "Dealers",
          "tr": "Bayiler"
        },
        {
          "ru": "Материалы можно выдавать партнерам после регистрации.",
          "en": "Materials can be issued to partners after registration.",
          "tr": "Materyaller kayıt sonrasında partnerlere verilebilir."
        }
      ]
    ]
  },
  "news": {
    "title": {
      "ru": "Новости",
      "en": "News",
      "tr": "Haberler"
    },
    "lead": {
      "ru": "Новости бренда, новые продукты, события и технические публикации.",
      "en": "Brand news, new products, events and technical publications.",
      "tr": "Marka haberleri, yeni ürünler, etkinlikler ve teknik yayınlar."
    },
    "sections": [
      [
        {
          "ru": "Новые продукты",
          "en": "New products",
          "tr": "Yeni ürünler"
        },
        {
          "ru": "Обновления линейки масел, смазок и жидкостей.",
          "en": "Updates to the oil, grease and fluid range.",
          "tr": "Yağ, gres ve sıvı ürün gamındaki güncellemeler."
        }
      ],
      [
        {
          "ru": "Технические статьи",
          "en": "Technical articles",
          "tr": "Teknik yazılar"
        },
        {
          "ru": "Разбор стандартов ISO, DIN, SAE, API и ACEA.",
          "en": "Explanations of ISO, DIN, SAE, API and ACEA standards.",
          "tr": "ISO, DIN, SAE, API ve ACEA standartlarının açıklamaları."
        }
      ],
      [
        {
          "ru": "Партнеры",
          "en": "Partners",
          "tr": "Partnerler"
        },
        {
          "ru": "Новости дилеров и региональных поставок.",
          "en": "Dealer news and regional supplies.",
          "tr": "Bayi haberleri ve bölgesel teslimatlar."
        }
      ]
    ]
  },
  "factory-photos": {
    "title": {
      "ru": "Фотографии завода",
      "en": "Factory photos",
      "tr": "Fabrika fotoğrafları"
    },
    "lead": {
      "ru": "Галерея производства, лаборатории, фасовки и складов.",
      "en": "Gallery of production, laboratory, packaging and warehouses.",
      "tr": "Üretim, laboratuvar, ambalaj ve depo galerisi."
    },
    "sections": [
      [
        {
          "ru": "Производство",
          "en": "Production",
          "tr": "Üretim"
        },
        {
          "ru": "Загружайте реальные фото через админ-панель.",
          "en": "Upload real photos through the admin panel.",
          "tr": "Gerçek fotoğrafları admin panelinden yükleyin."
        }
      ],
      [
        {
          "ru": "Лаборатория",
          "en": "Laboratory",
          "tr": "Laboratuvar"
        },
        {
          "ru": "Фото испытаний и контроля качества.",
          "en": "Photos of testing and quality control.",
          "tr": "Test ve kalite kontrol fotoğrafları."
        }
      ],
      [
        {
          "ru": "Фасовка",
          "en": "Packaging",
          "tr": "Ambalaj"
        },
        {
          "ru": "Канистры, ведра, картриджи, бочки и паллеты.",
          "en": "Canisters, pails, cartridges, drums and pallets.",
          "tr": "Bidonlar, kovalar, kartuşlar, variller ve paletler."
        }
      ]
    ]
  },
  "client-photos": {
    "title": {
      "ru": "Фотографии клиентов",
      "en": "Client photos",
      "tr": "Müşteri fotoğrafları"
    },
    "lead": {
      "ru": "Фотографии продукции на объектах, в сервисах и на производстве клиентов.",
      "en": "Photos of products at client sites, service centers and production.",
      "tr": "Ürünlerin müşteri sahalarında, servislerde ve üretimde fotoğrafları."
    },
    "sections": [
      [
        {
          "ru": "Объекты",
          "en": "Sites",
          "tr": "Sahalar"
        },
        {
          "ru": "Горная, строительная, транспортная и промышленная техника.",
          "en": "Mining, construction, transport and industrial equipment.",
          "tr": "Madencilik, inşaat, taşımacılık ve endüstriyel ekipman."
        }
      ],
      [
        {
          "ru": "Сервис",
          "en": "Service",
          "tr": "Servis"
        },
        {
          "ru": "Фотографии замены масла, шприцевания и обслуживания.",
          "en": "Photos of oil changes, greasing and maintenance.",
          "tr": "Yağ değişimi, gresleme ve bakım fotoğrafları."
        }
      ],
      [
        {
          "ru": "Контроль",
          "en": "Control",
          "tr": "Kontrol"
        },
        {
          "ru": "До/после, результаты эксплуатации и отзывы.",
          "en": "Before/after, operating results and feedback.",
          "tr": "Önce/sonra, kullanım sonuçları ve geri bildirimler."
        }
      ]
    ]
  },
  "production-contact": {
    "title": {
      "ru": "Производство",
      "en": "Production contact",
      "tr": "Üretim iletişimi"
    },
    "lead": {
      "ru": "Контакты производства и контрактных проектов уточняются через форму заявки.",
      "en": "Production and contract project contacts are handled via request form.",
      "tr": "Üretim ve fason proje iletişimi talep formu üzerinden yürütülür."
    },
    "sections": [
      [
        {
          "ru": "Проект",
          "en": "Project",
          "tr": "Proje"
        },
        {
          "ru": "Опишите продукт, объем и фасовку.",
          "en": "Describe the product, volume and packaging.",
          "tr": "Ürünü, hacmi ve ambalajı açıklayın."
        }
      ],
      [
        {
          "ru": "Документы",
          "en": "Documents",
          "tr": "Belgeler"
        },
        {
          "ru": "Укажите требуемые TDS/SDS и сертификаты.",
          "en": "Specify required TDS/SDS and certificates.",
          "tr": "Gerekli TDS/SDS ve sertifikaları belirtin."
        }
      ],
      [
        {
          "ru": "Логистика",
          "en": "Logistics",
          "tr": "Lojistik"
        },
        {
          "ru": "Укажите страну, город и условия поставки.",
          "en": "Specify country, city and delivery terms.",
          "tr": "Ülke, şehir ve teslimat koşullarını belirtin."
        }
      ]
    ]
  },
  "warehouses": {
    "title": {
      "ru": "Склады",
      "en": "Warehouses",
      "tr": "Depolar"
    },
    "lead": {
      "ru": "Складские адреса и график отгрузки добавляются администратором после утверждения логистики.",
      "en": "Warehouse addresses and shipment schedule are added after logistics approval.",
      "tr": "Depo adresleri ve sevkiyat takvimi lojistik onayından sonra eklenir."
    },
    "sections": [
      [
        {
          "ru": "Поставка",
          "en": "Supply",
          "tr": "Teslimat"
        },
        {
          "ru": "Отгрузка по заявке и согласованному графику.",
          "en": "Shipment by request and agreed schedule.",
          "tr": "Talebe ve mutabık kalınan takvime göre sevkiyat."
        }
      ],
      [
        {
          "ru": "Фасовка",
          "en": "Packaging",
          "tr": "Ambalaj"
        },
        {
          "ru": "Канистры, ведра, картриджи, бочки и IBC.",
          "en": "Canisters, pails, cartridges, drums and IBC.",
          "tr": "Bidonlar, kovalar, kartuşlar, variller ve IBC."
        }
      ],
      [
        {
          "ru": "Документы",
          "en": "Documents",
          "tr": "Belgeler"
        },
        {
          "ru": "Паспорта качества и сопроводительные документы.",
          "en": "Quality passports and accompanying documents.",
          "tr": "Kalite belgeleri ve sevk evrakları."
        }
      ]
    ]
  },
  "downloads": {
    "title": {
      "ru": "Документы BREXOR",
      "en": "BREXOR documents",
      "tr": "BREXOR belgeleri"
    },
    "lead": {
      "ru": "Ищете характеристики конкретного масла? Введите название продукта. Для закупки и обучения ниже собраны также каталоги и материалы компании.",
      "en": "Looking for an oil’s specifications? Search by product name. You can also find catalogues and materials for purchasing and training below.",
      "tr": "Bir yağın özelliklerini mi arıyorsunuz? Ürün adıyla arayın. Aşağıda satın alma ve eğitim için kataloglar ve diğer belgeler de yer alıyor."
    },
    "image": "/assets/images/company/downloads.webp",
    "sections": []
  }
};

  const languages=['tr','ru','en'];
  const aliases={'/index.html':'/','/katalog':'/catalog','/oils':'/masla-brexor-oil','/greases':'/smazki-brexor-grease','/documents':'/downloads','/analogi':'/analogs'};
  const sections={'/':'home','/catalog':'catalog','/masla-brexor-oil':'oils','/smazki-brexor-grease':'greases','/coolants':'coolants','/downloads':'documents','/analogs':'analogs','/quality':'quality','/contacts':'contacts','/partners':'partners','/news':'news','/privacy':'privacy','/cookies':'cookies'};
  const privatePages=['/admin','/login','/register','/account','/search'];
  const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const visible=db=>(db.products||[]).filter(p=>p.status!=='draft');
  const categories=db=>db.categories||db.settings?.categories||{};
  const productPath=p=>'/product/'+encodeURIComponent(p.slug||p.id);
  const categoryPath=id=>'/category/'+encodeURIComponent(id);
  function localized(path,lang) {
    return path+(lang==='tr'?'':'?lang='+lang);
  }
  function paths(db) {
    return [...new Set([...Object.keys(sections),...Object.keys(INFO_PAGES).map(k=>'/'+k),...Object.keys(categories(db)).map(categoryPath),...visible(db).map(productPath)])];
  }
  function sitemap(db,origin) {
    const urls=paths(db).flatMap(path=>languages.map(l=>'<url><loc>'+escape(origin+localized(path,l))+'</loc></url>'));
    return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.join('\n')+'\n</urlset>';
  }
  function photo(product) {
    const url=(product?.image||'').trim();
    return url.startsWith('/assets/images/product-labels/') && !url.includes('?') ? url+'?v=20' : url;
  }
  function page(db,pathname,lang,origin) {
    const t=I18N[lang], pick=v=>typeof v==='object'&&v!==null?(v[lang]||v.en||v.tr||v.ru||''):v||'';
    const tr=(ru,en,turkish)=>({ru,en,tr:turkish})[lang];
    let path=pathname.replace(/\/+$/,'')||'/';
    if(Object.hasOwn(aliases,path))path=aliases[path];
    let key='';
    try{key=decodeURIComponent(path.split('/').pop());}catch{}
    const products=visible(db),cats=categories(db);
    const p=/^\/product\/[^/]+$/.test(path)&&products.find(x=>x.slug===key||x.id===key);
    const cat=/^\/category\/[^/]+$/.test(path)&&Object.hasOwn(cats,key);
    const info=Object.hasOwn(INFO_PAGES,path.slice(1))?INFO_PAGES[path.slice(1)]:null;
    const known=!!(p||cat||info||Object.hasOwn(sections,path));
    if(p)path=productPath(p);
    if(cat)path=categoryPath(key);
    const url=origin+localized(path,lang);
    const brand='BREXOR';
    const home=tr('Промышленные масла и смазки','Industrial oils and greases','Endüstriyel yağlar ve gresler');
    const labels={'/':home,'/cookies':tr('Политика использования cookie','Cookie policy','Çerez politikası'),'/production-contact':tr('Контакты производства','Production contacts','Üretim iletişim bilgileri'),'/catalog':tr('Каталог масел и смазок','Oil and grease catalog','Yağ ve gres kataloğu'),'/dealer':tr('Стать дилером BREXOR','Become a BREXOR dealer','BREXOR bayisi olun'),'/analogs':tr('Подбор аналогов масел и смазок','Oil and grease equivalents','Yağ ve gres muadilleri'),'/partners':tr('Партнёрство и дистрибуция','Partnership and distribution','İş ortaklığı ve dağıtım')};
    const heading=p?pick(p.name):cat?pick(cats[key]):labels[path]||pick(info?.title)||t[sections[path]]||t[key]||t.route404;
    const title=p?heading+' | '+pick(cats[p.category]):heading+' | '+(path==='/dealer'?'MILA TRANSIT':brand);
    const desc=(p?[heading,pick(p.short)||pick(p.application)||pick(p.description),(p.viscosity||[]).join(', ')].filter(Boolean).join(' — '):pick(info?.lead)||heading+'. '+home+' BREXOR. '+tr('Подбор продукции, технические документы и запрос условий поставки.','Find products, technical documents and request supply terms.','Ürünleri ve teknik belgeleri inceleyin, tedarik koşullarını öğrenin.')).replace(/\s+/g,' ').trim();
    const description=desc.length>175?desc.slice(0,171).replace(/\s+\S*$/,'')+'…':desc;
    const image=info?.image || photo(p);
    let imageUrl='';
    try{if(image){const u=new URL(image,origin);if(/^https?:$/.test(u.protocol))imageUrl=u.href;}}catch{}
    const schema={'@context':'https://schema.org','@type':p?'Product':path==='/'?'Organization':cat||path==='/catalog'?'CollectionPage':'WebPage',name:path==='/'?'MILA TRANSIT':heading,url,description};
    if(p)Object.assign(schema,{brand:{'@type':'Brand',name:brand},category:pick(cats[p.category]),additionalProperty:[[t.viscosity,p.viscosity],[t.packaging,p.packageOptions],[t.approvals,p.approvals]].filter(([,v])=>v?.length).map(([name,v])=>({'@type':'PropertyValue',name,value:v.join(', ')}))});
    if(imageUrl)schema.image=imageUrl;
    if(path==='/')Object.assign(schema,{brand:{'@type':'Brand',name:brand},telephone:db.settings?.contact?.phone,legalName:db.settings?.contact?.company});
    const alt=languages.concat('x-default').map(l=>`<link rel="alternate" hreflang="${l}" href="${escape(origin+localized(path,l==='x-default'?'tr':l))}">`).join('');
    const meta=`<title>${escape(title)}</title>
      <meta name="description" content="${escape(description)}">
      <meta name="robots" content="${known?'index, follow, max-image-preview:large':'noindex, follow'}">
      ${known?`<link rel="canonical" href="${escape(url)}">${alt}`:''}
      <meta property="og:type" content="${p?'product':'website'}">
      <meta property="og:title" content="${escape(title)}">
      <meta property="og:description" content="${escape(description)}">
      <meta property="og:url" content="${escape(url)}">
      ${imageUrl?`<meta property="og:image" content="${escape(imageUrl)}">`:''}
      <meta name="twitter:card" content="summary">
      ${known?`<script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>`:''}`;
    const link=(href,label)=>`<a href="${escape(localized(href,lang))}">${escape(label)}</a>`;
    const list=cat?products.filter(x=>x.category===key):path==='/catalog'?products:[];
    const links=list.map(x=>link(productPath(x),pick(x.name)));
    if(path==='/'||path==='/catalog')links.push(...Object.keys(cats).map(id=>link(categoryPath(id),pick(cats[id]))));
    if(p)links.push(link(categoryPath(p.category),pick(cats[p.category])));
    const body=known?`<section class="wrap"><h1>${escape(heading)}</h1><p>${escape(desc)}</p>${p?`<p>${escape(pick(p.application))}</p><p>${escape((p.approvals||[]).join(' · '))}</p><p>${escape((p.packageOptions||[]).join(' · '))}</p>`:''}<nav>${[link('/catalog',t.catalog),link('/analogs',t.analogs),link('/dealer',t.dealer),...links].join(' · ')}</nav></section>`:'';
    return {meta,body,status:known||privatePages.includes(path)?200:404};
  }
  return {I18N,FAMILY_TEXT,INFO_PAGES,languages,page,sitemap,photo};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=BrexorPages;
