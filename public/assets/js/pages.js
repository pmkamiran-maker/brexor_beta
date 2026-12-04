const BrexorPages=(()=>{
  const I18N = {
    ru: {
      home:'Главная', company:'Компания', mission:'Миссия', history:'История', production:'Производство', laboratory:'Лаборатория', trusted:'Нам доверяют', vacancies:'Вакансии', reviews:'Отзывы', documents:'Документы', marking:'Маркировка', products:'Продукция', oils:'Масла', greases:'Смазки', coolants:'Охлаждающие жидкости', catalog:'Каталог', analogs:'Аналоги', contract:'Контракт', partners:'Партнёры', advantages:'Наши преимущества', dealer:'Как стать дилером', marketing:'Маркетинговые материалы', press:'Пресс', news:'Новости', factoryPhotos:'Фотографии завода', clientPhotos:'Фотографии клиентов', contacts:'Контакты', warehouse:'Склады', quality:'Качество', downloads:'Загрузки', search:'Поиск', login:'Вход', register:'Регистрация', account:'Кабинет', admin:'Админ', logout:'Выход', switchAccount:'Сменить аккаунт', myAccount:'Мой кабинет', all:'Все', request:'Оставить заявку', order:'Заказать', learnMore:'Подробнее', datasheet:'TDS', download:'Скачать', submit:'Отправить', name:'ФИО', phone:'Телефон', email:'Почта', companyField:'Компания', city:'Адрес доставки / город', message:'Сообщение', consent:'Согласен на обработку данных для ответа на заявку.', submitOk:'Заявка сохранена.', noResults:'Ничего не найдено', results:'результатов', searchPlaceholder:'Поиск по продукту, вязкости, стандарту, применению или документу', category:'Категория', viscosity:'Вязкость', approvals:'Допуски / стандарты', application:'Применение', packaging:'Фасовка', features:'Ключевые свойства', related:'Похожие продукты', cookieText:'Мы используем обязательные cookie для языка, сессии, согласия и корректной работы форм. Аналитика подключается только после отдельной настройки.', accept:'Принять', decline:'Только необходимые', privacy:'Политика конфиденциальности', cookiePolicy:'Cookie-файлы', save:'Сохранить', upload:'Загрузить', edit:'Редактировать', delete:'Удалить', status:'Статус', media:'Медиа', settings:'Настройки', leads:'Заявки', exportCsv:'Выгрузить CSV', password:'Пароль', google:'Войти через Google', adminOnly:'Нужны права администратора.', route404:'Страница не найдена', heroTitle:'BREXOR INDUSTRIAL LUBRICANTS', heroLead:'Промышленные масла, пластичные смазки и технические жидкости для тяжёлой эксплуатации.', heroText:'Каталог для B2B-поставок: редукторы, гидравлика, двигатели, трансмиссии, компрессоры, цепи, судовое оборудование, автопарки и промышленность.', openCatalog:'Открыть каталог', productCount:'позиций', quickRequest:'Быстрая заявка', allDocs:'Все документы', noDocs:'Документы не найдены', accountText:'Личный кабинет клиента: заявки, документы и быстрый доступ к каталогу.', tdsNote:'Перед коммерческой публикацией замените демонстрационные TDS на утвержденные паспорта качества.', formProduct:'Интересующий продукт', owner:'Владелец бренда', technicalSelection:'Технический подбор', adminLoginNote:'', googleNotConfigured:'Google OAuth не настроен. Добавьте GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET и PUBLIC_BASE_URL в .env.', more:'Еще', cart:'Корзина', addToCart:'В корзину', selectedProducts:'Выбранные товары', quantity:'Количество', price:'Цена', total:'Итого', discount:'Скидка', remove:'Убрать', clearCart:'Очистить корзину', sendCart:'Отправить заявку по корзине', cartEmpty:'Корзина пока пустая', priceOnRequest:'Цена по запросу', continueShopping:'Добавить/заменить товар', sending:'Отправка...'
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
      "en": "Company",
      "tr": "Şirket"
    },
    "lead": {
      "ru": "BREXOR — B2B-бренд смазочных материалов для промышленности, транспорта, сервиса и контрактных поставок.",
      "en": "BREXOR is a B2B lubricant brand for industry, transport, service and contract supply.",
      "tr": "BREXOR sanayi, taşımacılık, servis ve sözleşmeli tedarik için B2B yağlayıcı markasıdır."
    },
    "sections": [
      [
        {
          "ru": "Ассортимент",
          "en": "Range",
          "tr": "Ürün gamı"
        },
        {
          "ru": "Каталог включает масла, пластичные смазки и технические жидкости с подбором по категории, вязкости, стандартам и области применения.",
          "en": "The catalog includes oils, greases and technical fluids selected by category, viscosity, standards and application area.",
          "tr": "Katalog; kategori, viskozite, standartlar ve uygulama alanına göre seçilen yağlar, gresler ve teknik sıvıları içerir."
        }
      ],
      [
        {
          "ru": "B2B-поставка",
          "en": "B2B supply",
          "tr": "B2B tedarik"
        },
        {
          "ru": "Формы заявок фиксируются в админ-панели, доступны статусы и CSV-выгрузка для отдела продаж.",
          "en": "Request forms are recorded in the admin panel with statuses and CSV export for the sales team.",
          "tr": "Talep formları admin panelinde kaydedilir; satış ekibi için durumlar ve CSV dışa aktarımı mevcuttur."
        }
      ],
      [
        {
          "ru": "Документы",
          "en": "Documents",
          "tr": "Belgeler"
        },
        {
          "ru": "На сайте есть раздел TDS, SDS, сертификатов, учебных материалов и маркетинговых файлов.",
          "en": "The site includes TDS, SDS, certificates, training materials and marketing files.",
          "tr": "Sitede TDS, SDS, sertifikalar, eğitim materyalleri ve pazarlama dosyaları bölümü bulunur."
        }
      ]
    ]
  },
  "mission": {
    "title": {
      "ru": "Миссия",
      "en": "Mission",
      "tr": "Misyon"
    },
    "lead": {
      "ru": "Повышать надежность техники через правильный подбор смазочных материалов и доступную техническую поддержку.",
      "en": "To improve equipment reliability through proper lubricant selection and accessible technical support.",
      "tr": "Doğru yağlayıcı seçimi ve erişilebilir teknik destekle ekipman güvenilirliğini artırmak."
    },
    "sections": [
      [
        {
          "ru": "Надежность",
          "en": "Reliability",
          "tr": "Güvenilirlik"
        },
        {
          "ru": "Снижение износа, защита от коррозии, стабильная вязкость и контроль чистоты рабочей жидкости.",
          "en": "Reduced wear, corrosion protection, stable viscosity and cleanliness control of the working fluid.",
          "tr": "Aşınmanın azaltılması, korozyon koruması, stabil viskozite ve çalışma sıvısı temizliğinin kontrolü."
        }
      ],
      [
        {
          "ru": "Подбор",
          "en": "Selection",
          "tr": "Seçim"
        },
        {
          "ru": "Подбор по ISO VG, SAE, DIN, API, ACEA, условиям температуры, нагрузки и среды.",
          "en": "Selection by ISO VG, SAE, DIN, API, ACEA, temperature, load and operating environment.",
          "tr": "ISO VG, SAE, DIN, API, ACEA, sıcaklık, yük ve çalışma ortamına göre seçim."
        }
      ],
      [
        {
          "ru": "Документирование",
          "en": "Documentation",
          "tr": "Dokümantasyon"
        },
        {
          "ru": "Каждая карточка продукта содержит область применения, стандарты, свойства и ссылку на TDS.",
          "en": "Each product card contains application area, standards, properties and a link to the TDS.",
          "tr": "Her ürün kartında uygulama alanı, standartlar, özellikler ve TDS bağlantısı bulunur."
        }
      ]
    ]
  },
  "history": {
    "title": {
      "ru": "История",
      "en": "History",
      "tr": "Tarihçe"
    },
    "lead": {
      "ru": "Раздел подготовлен для развития истории бренда, рынков присутствия и продуктовых линеек.",
      "en": "This section is prepared for brand history, markets and product lines.",
      "tr": "Bu bölüm marka geçmişi, pazarlar ve ürün gamları için hazırlanmıştır."
    },
    "sections": [
      [
        {
          "ru": "Старт",
          "en": "Start",
          "tr": "Başlangıç"
        },
        {
          "ru": "Формирование промышленной линейки Brexor.",
          "en": "Formation of the Brexor industrial product line.",
          "tr": "Brexor endüstriyel ürün gamının oluşturulması."
        }
      ],
      [
        {
          "ru": "Каталог",
          "en": "Catalog",
          "tr": "Katalog"
        },
        {
          "ru": "Расширение ассортимента по маслам, смазкам и охлаждающим жидкостям.",
          "en": "Expansion of the range of oils, greases and coolants.",
          "tr": "Yağlar, gresler ve soğutma sıvılarında ürün gamının genişletilmesi."
        }
      ],
      [
        {
          "ru": "Партнеры",
          "en": "Partners",
          "tr": "Partnerler"
        },
        {
          "ru": "Развитие дилерской сети и B2B-каналов продаж.",
          "en": "Development of dealer network and B2B sales channels.",
          "tr": "Bayi ağı ve B2B satış kanallarının geliştirilmesi."
        }
      ]
    ]
  },
  "production": {
    "title": {
      "ru": "Производство",
      "en": "Production",
      "tr": "Üretim"
    },
    "lead": {
      "ru": "Блендинг, фасовка, маркировка, контроль сырья и готовой продукции.",
      "en": "Blending, packaging, labeling, raw material and finished product control.",
      "tr": "Blending, ambalajlama, etiketleme, hammadde ve ürün kontrolü."
    },
    "sections": [
      [
        {
          "ru": "Сырье",
          "en": "Raw materials",
          "tr": "Hammadde"
        },
        {
          "ru": "Базовые масла, загустители и пакеты присадок подбираются под условия применения.",
          "en": "Base oils, thickeners and additive packages are selected according to operating conditions.",
          "tr": "Baz yağlar, kalınlaştırıcılar ve katkı paketleri uygulama koşullarına göre seçilir."
        }
      ],
      [
        {
          "ru": "Блендинг",
          "en": "Blending",
          "tr": "Blending"
        },
        {
          "ru": "Технологический процесс ориентирован на стабильность вязкости, однородность и повторяемость партии.",
          "en": "The process is focused on viscosity stability, homogeneity and batch repeatability.",
          "tr": "Proses; viskozite stabilitesi, homojenlik ve parti tekrarlanabilirliğine odaklanır."
        }
      ],
      [
        {
          "ru": "Фасовка",
          "en": "Packaging",
          "tr": "Ambalaj"
        },
        {
          "ru": "Канистры, ведра, картриджи, бочки и IBC по требованиям клиента.",
          "en": "Canisters, pails, cartridges, drums and IBC according to customer requirements.",
          "tr": "Müşteri taleplerine göre bidon, kova, kartuş, varil ve IBC ambalaj."
        }
      ]
    ]
  },
  "laboratory": {
    "title": {
      "ru": "Лаборатория",
      "en": "Laboratory",
      "tr": "Laboratuvar"
    },
    "lead": {
      "ru": "Контроль вязкости, индекса вязкости, коррозии, деэмульгирующих, антипенных и трибологических свойств.",
      "en": "Control of viscosity, viscosity index, corrosion, demulsibility, anti-foam and tribological properties.",
      "tr": "Viskozite, viskozite indeksi, korozyon, demülsiyon, köpük önleme ve triboloji özelliklerinin kontrolü."
    },
    "sections": [
      [
        {
          "ru": "Вязкость",
          "en": "Viscosity",
          "tr": "Viskozite"
        },
        {
          "ru": "ISO VG, SAE J300/J306, кинематическая и динамическая вязкость.",
          "en": "ISO VG, SAE J300/J306, kinematic and dynamic viscosity.",
          "tr": "ISO VG, SAE J300/J306, kinematik ve dinamik viskozite."
        }
      ],
      [
        {
          "ru": "Чистота",
          "en": "Cleanliness",
          "tr": "Temizlik"
        },
        {
          "ru": "Код ISO 4406 для гидравлических жидкостей и систем высокой чувствительности.",
          "en": "ISO 4406 code for hydraulic fluids and highly sensitive systems.",
          "tr": "Hidrolik sıvılar ve yüksek hassasiyetli sistemler için ISO 4406 kodu."
        }
      ],
      [
        {
          "ru": "Трибология",
          "en": "Tribology",
          "tr": "Triboloji"
        },
        {
          "ru": "FZG, четырехшариковый тест, нагрузка сваривания и диаметр пятна износа.",
          "en": "FZG, four-ball test, weld load and wear scar diameter.",
          "tr": "FZG, dört bilya testi, kaynak yükü ve aşınma izi çapı."
        }
      ]
    ]
  },
  "trusted": {
    "title": {
      "ru": "Нам доверяют",
      "en": "Trusted by",
      "tr": "Referanslar"
    },
    "lead": {
      "ru": "Раздел для отраслей, дилеров, сервисных центров и реализованных поставок.",
      "en": "A section for industries, dealers, service centers and completed supplies.",
      "tr": "Sektörler, bayiler, servisler ve tamamlanan teslimatlar için bölüm."
    },
    "sections": [
      [
        {
          "ru": "Отрасли",
          "en": "Industries",
          "tr": "Sektörler"
        },
        {
          "ru": "Добыча, строительство, транспорт, сельское хозяйство, судовые и промышленные предприятия.",
          "en": "Mining, construction, transport, agriculture, marine and industrial companies.",
          "tr": "Madencilik, inşaat, taşımacılık, tarım, denizcilik ve endüstriyel işletmeler."
        }
      ],
      [
        {
          "ru": "Партнеры",
          "en": "Partners",
          "tr": "Partnerler"
        },
        {
          "ru": "Дилеры, сервисные центры и B2B-дистрибьюторы.",
          "en": "Dealers, service centers and B2B distributors.",
          "tr": "Bayiler, servis merkezleri ve B2B distribütörler."
        }
      ],
      [
        {
          "ru": "Кейсы",
          "en": "Cases",
          "tr": "Vakalar"
        },
        {
          "ru": "Можно добавлять фото клиентов, отзывы и результаты применения через админ-панель.",
          "en": "Client photos, reviews and application results can be added through the admin panel.",
          "tr": "Müşteri fotoğrafları, yorumlar ve kullanım sonuçları admin panelinden eklenebilir."
        }
      ]
    ]
  },
  "vacancies": {
    "title": {
      "ru": "Вакансии",
      "en": "Careers",
      "tr": "Kariyer"
    },
    "lead": {
      "ru": "Раздел для публикации вакансий, требований и контактов HR.",
      "en": "A section for vacancies, requirements and HR contacts.",
      "tr": "Açık pozisyonlar, şartlar ve İK iletişimi için bölüm."
    },
    "sections": [
      [
        {
          "ru": "Продажи",
          "en": "Sales",
          "tr": "Satış"
        },
        {
          "ru": "Менеджеры B2B-продаж и региональные представители.",
          "en": "B2B sales managers and regional representatives.",
          "tr": "B2B satış yöneticileri ve bölge temsilcileri."
        }
      ],
      [
        {
          "ru": "Техника",
          "en": "Technical",
          "tr": "Teknik"
        },
        {
          "ru": "Технические специалисты по подбору смазочных материалов.",
          "en": "Technical specialists for lubricant selection.",
          "tr": "Yağlayıcı seçimi konusunda teknik uzmanlar."
        }
      ],
      [
        {
          "ru": "Маркетинг",
          "en": "Marketing",
          "tr": "Pazarlama"
        },
        {
          "ru": "Контент, каталоги, фото и дилерские материалы.",
          "en": "Content, catalogs, photos and dealer materials.",
          "tr": "İçerik, kataloglar, fotoğraflar ve bayi materyalleri."
        }
      ]
    ]
  },
  "reviews": {
    "title": {
      "ru": "Отзывы",
      "en": "Reviews",
      "tr": "Yorumlar"
    },
    "lead": {
      "ru": "Отзывы клиентов, дилеров и сервисных партнеров.",
      "en": "Customer, dealer and service partner reviews.",
      "tr": "Müşteri, bayi ve servis partneri yorumları."
    },
    "sections": [
      [
        {
          "ru": "Сервис",
          "en": "Service",
          "tr": "Servis"
        },
        {
          "ru": "Публикуйте отзывы после проверки администратором.",
          "en": "Publish reviews after administrator approval.",
          "tr": "Yorumları yönetici onayından sonra yayınlayın."
        }
      ],
      [
        {
          "ru": "Фото",
          "en": "Photos",
          "tr": "Fotoğraf"
        },
        {
          "ru": "Добавляйте фотографии продукции в работе.",
          "en": "Add photos of products in operation.",
          "tr": "Ürünlerin kullanım fotoğraflarını ekleyin."
        }
      ],
      [
        {
          "ru": "Результат",
          "en": "Result",
          "tr": "Sonuç"
        },
        {
          "ru": "Описывайте снижение износа, стабильность работы и интервалы замены.",
          "en": "Describe wear reduction, stable operation and replacement intervals.",
          "tr": "Aşınma azalması, çalışma stabilitesi ve değişim aralıklarını açıklayın."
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
    const image=photo(p);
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
