// Персональні дані та контент сайту Людмили (Міли) Дзядик
const DEFAULT_SITE_DATA = {
  profile: {
    name: "Людмила (Міла) Дзядик",
    subtitle: "Художниця, викладачка, берегиня",
    bio: "Мистецтво — це мова душі, яка дарує світло навіть у найскладніші часи. Я продовжую відкривати красу світу через пензель та фарби. Як мама, бабуся та дружина військового, я знаю, наскільки важливо зберігати внутрішнє тепло, надію та силу духу. Моя творчість — це відображення нашої рідної землі, сили українського серця та ніжності природи. Я запрошую вас поринути у світ живопису разом зі мною на моїх майстер-класах.",
    quote: "У кожному мазку пензля — краплина віри, любові та непереможного українського тепла.",
    phone: "+380 67 440 22 43",
    telegram: "mazda8292",
    location: "Київ, Київська область & Онлайн",
    avatar: "assets/images/avatar.png"
  },
  gallery: [
    {
      id: "painting1",
      title: "Ніжність квітів",
      category: "Акварель",
      year: "2025",
      size: "30х40 см",
      image: "assets/images/painting1.jpg",
      description: "Акварельний етюд, наповнений легкістю весняного ранку."
    },
    {
      id: "painting2",
      title: "Золотава осінь",
      category: "Олія",
      year: "2025",
      size: "40х50 см",
      image: "assets/images/painting2.jpg",
      description: "Яскраві барви українського лісу в золоту пору року."
    },
    {
      id: "painting3",
      title: "Тиша над ставком",
      category: "Олія",
      year: "2025",
      size: "50х60 см",
      image: "assets/images/painting3.jpg",
      description: "Пейзаж, що випромінює спокій та гармонію природи."
    },
    {
      id: "painting4",
      title: "Весняний подих",
      category: "Акварель",
      year: "2026",
      size: "30х40 см",
      image: "assets/images/painting4.jpg",
      description: "Ніжні бутони первоцвітів, як символ відродження життя."
    },
    {
      id: "painting5",
      title: "Простір свободи",
      category: "Акрил",
      year: "2025",
      size: "40х50 см",
      image: "assets/images/painting5.jpg",
      description: "Експресивне відображення безкрайніх українських полів."
    },
    {
      id: "painting6",
      title: "Натюрморт із яблуками",
      category: "Олія",
      year: "2025",
      size: "35х45 см",
      image: "assets/images/painting6.jpg",
      description: "Теплі відтінки стиглих плодів у м'якому сонячному світлі."
    },
    {
      id: "painting7",
      title: "Велич гір",
      category: "Олія",
      year: "2026",
      size: "50х70 см",
      image: "assets/images/painting7.jpg",
      description: "Карпатські вершини в імлі, що символізують силу та непохитність."
    }
  ],
  exhibitions: [
    {
      id: "exh2025",
      title: "Персональна виставка картин Людмили Дзядик",
      year: "2025",
      image: "assets/images/exhibition_brochure.jpg",
      description: "Минулорічна персональна виставка, яка об'єднала найкращі роботи художниці, створені за останні роки. Виставка стала символом стійкості, краси та любові до життя."
    }
  ],
  masterclasses: [
    {
      id: "mc_watercolor",
      title: "Чарівна акварель: від основ до шедевру",
      description: "Вчимося працювати з водою та пігментом, створювати легкі прозорі заливки, передавати об'єм та текстуру квітів і пейзажів.",
      duration: "3 години",
      price: "600 грн (матеріали включено)",
      format: "Офлайн (Київ) & Онлайн"
    },
    {
      id: "mc_oil",
      title: "Олійний живопис мастихіном",
      description: "Ознайомлення з олійними фарбами, робота з мастихіном для створення текстурних, об'ємних картин. Кожен учасник створює готовий пейзаж за одне заняття.",
      duration: "4 години",
      price: "900 грн (матеріали включено)",
      format: "Офлайн (Київська область)"
    },
    {
      id: "mc_individual",
      title: "Індивідуальні творчі зустрічі",
      description: "Особисті заняття для дорослих та дітей, підбір індивідуальної програми, допомога у розкритті власного художнього стилю.",
      duration: "2-3 години",
      price: "За домовленістю",
      format: "Онлайн & Офлайн"
    }
  ]
};

// Функція для отримання актуальних даних (з localStorage або дефолтних)
function getSiteData() {
  const stored = localStorage.getItem("mila_dziadyk_site_data");
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error("Помилка парсингу локальних даних, завантажуємо стандартні", e);
    }
  }
  return DEFAULT_SITE_DATA;
}

// Функція для збереження даних в localStorage
function saveSiteData(data) {
  localStorage.setItem("mila_dziadyk_site_data", JSON.stringify(data));
}
