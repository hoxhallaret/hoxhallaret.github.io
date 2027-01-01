/* Gjuha / Јазик: shqip (sq) ose maqedonisht (mk).
   Në maqedonisht përkthehen menytë, kohët e namazit, kibla dhe Kur'ani (përkthimi "Превод на значењето на благородниот Куран", 2024).
   Hadithet mbeten në shqip derisa të kemi burim të saktë në maqedonisht (vendim i pronarit, 29 Nëntor 2026).
   Dhikri dhe lutjet (8 Dhjetor 2026): nga libri i pronarit "Секојдневен зикр и дови" (data/mk_dua.js). */
(() => {
const { store } = window.HX;
const LANG = store.get('lang', 'sq') === 'mk' ? 'mk' : 'sq';
document.documentElement.lang = LANG;
window.HX.lang = LANG;
window.HX.setLang = l => { store.set('lang', l); location.reload(); };

const D = {
  // cilësimet + numëruesi 23 Dec 2026 (kishin mbetur shqip)
  'Pas Sabahut dhe 30 minuta para Akshamit': 'По Сабах и 30 минути пред Акшам', 'Çdo ditë një ajet ose hadith tjetër': 'Секој ден друг ајет или хадис',
  'Madhësia e tekstit': 'Големина на текстот', 'Për lutjet dhe dhikrin. Ekrani nuk zmadhohet me prekje.': 'За довите и зикрот. Екранот не се зголемува со допир.',
  'A−  Më i vogël': 'A−  Помал', 'Normal': 'Нормален', 'A+  Më i madh': 'A+  Поголем', 'Kujtesa u ndez': 'Потсетникот е вклучен', 'Kujtesa u fik': 'Потсетникот е исклучен',
  'Numëruesi i dhikrit': 'Бројач на зикр', 'Sot:': 'Денес:', 'herë': 'пати', 'Shtyp': 'Притисни', 'për të numëruar': 'за броење', 'Pa kufi': 'Без граница', 'Zero sot': 'Нула за денес',
  'Zgjidh fjalën lart, pastaj shtyp butonin e madh sa herë që e thua. Numri ruhet në telefon.': 'Избери ги зборовите горе, па притисни го големото копче секој пат кога ќе ги кажеш. Бројот се чува во телефонот.',
  'Elhamdulilah': 'Елхамдулиллах', 'Subhanallah': 'Субханаллах', 'Allahu ekber': 'Аллаху екбер', 'La ilahe il-lallah': 'Ла илахе иллаллах', 'Estagfirullah': 'Естагфируллах',
  'Subhanallahi ue bihamdihi': 'Субханаллахи ве бихамдихи', 'Salavat': 'Салават', 'Hiq një': 'Одземи еден', 'Synimi': 'Цел', 'Zgjidh fjalën': 'Избери зборови',
  // Kreu 12 Dec 2026
  'Esselamu alejkum.': 'Есселаму алејкум.', 'Lexo': 'Читај', 'çdo ditë': 'секој ден', 'Gjumë': 'Сон', 'Pejgamberi': 'Пратеникот', 'ka thënë': 'рекол',
  'Hadithi': 'Хадис', 'Ajeti': 'Ајет', 'i ditës': 'на денот', "Kur'ani": 'Куран', 'Njihu me': 'Запознај ги', 'hoxhallarët': 'оџите', 'Hoxhallarët': 'Оџите',
  'Sipas': 'По', 'temave': 'теми', 'Zgjidh një temë': 'Избери тема', 'Bëje foto me thënie →': 'Направи слика со изрека →',
  // menyja
  'Kalendari islam': 'Исламски календар', 'Kalendari hixhri': 'Хиџретски календар', 'Ramazani': 'Рамазан', 'Ditët që vijnë': 'Наредни важни денови',
  'Kujtesë për dhikër në ora 16:00': 'Потсетник за зикр во 16:00', 'Salavat natën e xhuma': 'Салават ноќта на џума', 'Sureja El-Kehf ditën e xhuma': 'Сурата Ел-Кехф на џума',
  'Dhikri i mëngjesit dhe i mbrëmjes': 'Утрински и вечерен зикр', 'Të premten në ora 09:00': 'Петок во 09:00', 'Të enjten, 20 minuta pas Akshamit': 'Четврток, 20 минути по Акшам',
  'Kreu': 'Почетна', 'Kreu.': 'Почетна.', 'Namazi': 'Намаз', 'Hadithe': 'Хадиси', "Kur'an": 'Куран', 'Kur’an': 'Куран', 'Dhikri': 'Зикр', 'Video': 'Видео',
  'Kibla': 'Кибла', 'Thënie': 'Изреки', 'Numëruesi': 'Бројач', 'Foto': 'Слика', 'Ligjërata': 'Предавања', 'Ligjëratat': 'Предавања', 'Lutjet': 'Дови',
  'Cilësimet': 'Поставки', '← Kreu': '← Почетна', 'Kërko': 'Барај', 'Menyja': 'Мени', 'Mbyll': 'Затвори', 'Kryesore': 'Главно', 'Pamja': 'Изглед', 'Hoxhallarët Tanë, kreu': 'Хоџалар Тане, почетна',
  'Dhikri i mëngjesit': 'Утрински зикр', 'Dhikri i mbrëmjes': 'Вечерен зикр', 'Mëngjes': 'Утро', 'Mbrëmje': 'Вечер', 'Natë': 'Ноќ', 'Agim': 'Зора', 'Mesditë': 'Пладне', 'Pasdite': 'Попладне',
  'hadithe': 'хадиси', 'lutje': 'дови', 'video': 'видеа', 'hoxhallarë': 'оџи', 'Profili': 'Профил', 'Profili →': 'Профил →',
  'Falas për të gjithë. Pa reklama, pa muzikë.': 'Бесплатно за сите. Без реклами, без музика.', 'Privatësia': 'Приватност',
  // namazi
  'Kohët e namazit': 'Времиња за намаз', 'Imsaku': 'Имсак', 'Sabahu': 'Сабах', 'Lindja': 'Изгрејсонце', 'Lindja e diellit': 'Изгрејсонце', 'Dreka': 'Пладне',
  'Ikindia': 'Икиндија', 'Akshami': 'Акшам', 'Jacia': 'Јација', 'Xhumaja': 'Џума',
  'Të gjitha →': 'Сите →', 'Të gjitha': 'Сите', 'Lokacioni im': 'Мојата локација', 'Gjej lokacionin tim': 'Најди ја мојата локација', 'Qyteti': 'Град',
  'Dita e kaluar': 'Претходен ден', 'Dita tjetër': 'Следен ден', 'Kthehu te sot': 'Назад на денес', 'Tani': 'Сега', 'Koha': 'Време',
  'Maqedonia e Veriut': 'Северна Македонија', 'Shqipëria': 'Албанија', 'Kosova': 'Косово', 'Maqedonia e Veriut · 2026–2027': 'Северна Македонија · 2026–2027',
  'Më njofto kur hyn koha e namazit': 'Извести ме кога ќе влезе времето за намаз', 'Pa zë, pa vibrim': 'Без звук, без вибрација', 'Me zë dhe vibrim': 'Со звук и вибрација', 'Me ezan dhe vibrim': 'Со езан и вибрација', 'Kur hyn koha e namazit thirret ezani. Për ta ndalur: «Ndal ezanin» te njoftimi.': 'Кога ќе влезе времето за намаз, се повикува езан. За да го запреш: „Запри го езанот“ на известувањето.', 'Thirre ezanin kur hyn koha e namazit': 'Повикај езан кога ќе влезе времето за намаз', '▶ Dëgjo ezanin': '▶ Слушни го езанот', '⏹ Ndal ezanin': '⏹ Запри го езанот', 'Ezani po thërret': 'Езанот повикува',
  'Njoftimet punojnë në aplikacion (iPhone dhe Android).': 'Известувањата работат во апликацијата (iPhone и Android).',
  'Njoftimet për kohën e namazit punojnë në aplikacion (iPhone dhe Android).': 'Известувањата за намаз работат во апликацијата (iPhone и Android).',
  'Drejtimi i kiblës': 'Правец на киблата', 'Drejtimi drejt Qabes': 'Правец кон Кабе', 'Busulla dhe çdo qytet e fshat': 'Компас и секој град и село',
  'Aktivizo busullën e telefonit': 'Вклучи го компасот на телефонот', 'nga veriu, drejt': 'од север, кон', ', kibla është': ', киблата е',
  '. Mbaje telefonin rrafsh dhe ktheje derisa shigjeta të tregojë lart.': '. Држи го телефонот рамно и сврти го додека стрелката не покаже нагоре.',
  'Shkruaj fshatin ose qytetin, p.sh. Zajaz, Vrapçisht, Shkup': 'Напиши село или град, на пр. Зајас, Врапчиште, Скопје',
  'Zgjidh vendin tënd ose shtyp «Gjej lokacionin tim»': 'Избери го твоето место или притисни «Најди ја мојата локација»',
  'veriut': 'север', 'jugut': 'југ', 'lindjes': 'исток', 'perëndimit': 'запад', 'juglindjes': 'југоисток', 'jugperëndimit': 'југозапад', 'verilindjes': 'североисток', 'veriperëndimit': 'северозапад',
  // Kur'ani
  "Kur'ani i plotë": 'Целиот Куран', 'Suret': 'Сури', 'Lista e sureve': 'Листа на сури', 'Përkthim': 'Превод', 'Mushaf': 'Мусхаф',
  '114 sure · 604 faqe': '114 сури · 604 страници', 'Shko te faqja': 'Оди на страница',
  'Teksti arabisht si në Mushafin e Medinës, me përkthimin e Hasan Efendi Nahit.': 'Арапскиот текст како во Мединскиот Мусхаф, со превод на македонски јазик.',
  'Teksti arabisht në shkrimin e Mushafit të Medinës, me përkthimin e Hasan Efendi Nahit.': 'Арапскиот текст како во Мединскиот Мусхаф, со превод на македонски јазик.',
  '114 sure · 604 faqe si në Mushaf · me përkthim shqip': '114 сури · 604 страници како во Мусхафот · со превод на македонски',
  'Kërko suren me emër ose numër, p.sh. Jasin, 18': 'Барај сура по име или број, на пр. Јасин, 18', 'Teksti arabisht': 'Арапски текст',
  'Fshihe tekstin arabisht': 'Скриј го арапскиот текст', 'Shfaqe tekstin arabisht': 'Прикажи го арапскиот текст', 'Duke u hapur…': 'Се отвора…',
  'Ajete kur\'anore': 'Кур’ански ајети', 'Më shumë ajete →': 'Повеќе ајети →', 'Kërko në ajete': 'Барај во ајетите',
  'Komplet Kur’ani me titra shqip ↗': 'Целиот Куран со превод ↗', 'Recitime kur’anore ↗': 'Учење Куран ↗', 'Dua me titra shqip ↗': 'Дови со превод ↗',
  'Nga Kur\'ani': 'Од Куранот',
  // butona
  'Kopjo': 'Копирај', 'Shpërndaj': 'Сподели', 'Bëje foto': 'Направи слика', 'Shkarko': 'Преземи', 'Shiko videon': 'Гледај видео', 'Shfaq më shumë': 'Прикажи повеќе',
  'Vazhdo': 'Продолжи', 'Fillo': 'Почни', 'Fillo tani →': 'Почни сега →', '‹ Kthehu': '‹ Назад', 'Gati!': 'Готово!', 'Lista ↗': 'Листа ↗',
  'Të gjitha videot →': 'Сите видеа →', 'Të gjitha temat': 'Сите теми', 'Të gjithë hoxhallarët': 'Сите оџи', 'Kërko një ligjëratë': 'Барај предавање',
  // cilësimet
  'Vendi': 'Место', 'Për kohët e namazit.': 'За времињата за намаз.', 'Njoftimet e namazit': 'Известувања за намаз', 'Pa zë': 'Без звук', 'Me zë e vibrim': 'Со звук и вибрација', 'Me ezan e vibrim': 'Со езан и вибрација',
  'Fikur': 'Исклучено', 'E errët': 'Темно', 'E çelët': 'Светло', 'Si telefoni': 'Како телефонот', 'Rreth aplikacionit': 'За апликацијата', 'Shiko hapat e parë': 'Види ги првите чекори',
  'Ngjyra e aplikacionit': 'Боја на апликацијата', 'E zezë tamam': 'Целосно црна', 'Blu e natës': 'Ноќно сина', 'E zezë': 'Црна', 'Krem': 'Крем', 'Portokalli': 'Портокалова', 'Smerald': 'Смарагд', 'Tyrkez': 'Тиркизна', 'Vjollcë': 'Виолетова', 'Bakër': 'Бакар', 'Çelik': 'Челик', 'Perëndim': 'Зајдисонце', 'E bardhë': 'Бела', 'Blu': 'Сина', 'Pamja e aplikacionit': 'Изглед на апликацијата', 'Ngjyra të tjera': 'Други бои', 'E zezë me kafe': 'Црна со кафена', 'E zezë': 'Црна', 'E bardhë': 'Бела',
  'E kuqe': 'Црвена', 'Pink': 'Розова', 'E zezë me pink': 'Црна со розова', 'Jeshile': 'Зелена', 'E verdhë': 'Жолта',
  'Gradient perëndimi': 'Градиент зајдисонце', 'Gradient deti': 'Градиент море', 'Blu mesnate': 'Полноќно сина', 'E kuqe Ferrari': 'Ферари црвена', 'Bordo': 'Бордо', 'E kuqe me të zezë': 'Црвена со црна', 'Ari': 'Злато', 'Portokalli': 'Портокалова',
  'Gjuha': 'Јазик', 'Po': 'Да', 'Jo': 'Не', 'Kujtesë për dhikrin e mëngjesit (pas Sabahut) dhe të mbrëmjes (30 minuta para Akshamit)': 'Потсетник за утринскиот зикр (по Сабах) и вечерниот зикр (30 минути пред Акшам)',
  'Kujtesa për dhikrin u ndez': 'Потсетникот за зикр е вклучен', 'Kujtesa për dhikrin u fik': 'Потсетникот за зикр е исклучен', 'Gjuha · Јазик': 'Gjuha · Јазик',
  // hapat e parë
  'Mirësevini!': 'Добредојдовте!', 'Hadithe, Kur’ani i plotë, dhikri, lutjet dhe kohët e namazit. Falas dhe pa reklama.': 'Целиот Куран, времиња за намаз и кибла. Бесплатно и без реклами.',
  'Në 4 hapa të shkurtër e rregullojmë për ju.': 'Во 4 кратки чекори ќе ја подесиме за вас.', 'Ku jetoni?': 'Каде живеете?', 'Zgjidhni shtetin për kohët e namazit.': 'Изберете ја државата за времињата за намаз.',
  'Zgjidhni qytetin': 'Изберете град', 'T’ju njoftojmë kur hyn koha e çdo namazi?': 'Да ве известиме кога ќе влезе времето за секој намаз?',
  'Po, pa zë dhe pa vibrim': 'Да, без звук и без вибрација', 'Po, me zë dhe vibrim': 'Да, со звук и вибрација', 'Po, me ezan dhe vibrim': 'Да, со езан и вибрација', 'Jo, pa njoftime': 'Не, без известувања',
  'Hapi 1 nga 4': 'Чекор 1 од 4', 'Hapi 2 nga 4': 'Чекор 2 од 4', 'Hapi 3 nga 4': 'Чекор 3 од 4', 'Hapi 4 nga 4': 'Чекор 4 од 4',
  'Kohët e namazit për': 'Времиња за намаз за', ', me njoftim pa zë dhe pa vibrim.': ', со известување без звук и без вибрација.', ', me njoftim me zë dhe vibrim.': ', со известување со звук и вибрација.', ', me njoftim me ezan dhe vibrim.': ', со известување со езан и вибрација.',
  'Qytetin dhe njoftimet mund t’i ndryshoni kurdo te faqja Namazi.': 'Градот и известувањата можете да ги промените секогаш на страницата Намаз.', 'Duke kërkuar…': 'Се бара…',
  // njoftime të shkurtra
  'U kopjua': 'Копирано', 'Kopjimi nuk u lejua': 'Копирањето не е дозволено', 'Njoftimet u ndezën': 'Известувањата се вклучени', 'Njoftimet u fikën': 'Известувањата се исклучени',
  'Njoftime me zë dhe vibrim': 'Известувања со звук и вибрација', 'Njoftime me ezan dhe vibrim': 'Известувања со езан и вибрација', 'Njoftime pa zë dhe pa vibrim': 'Известувања без звук и без вибрација',
  'Telefoni nuk e lejon lokacionin': 'Телефонот не дозволува локација', 'Lokacioni nuk u lejua': 'Локацијата не е дозволена',
  'Lokacioni nuk u lejua. Zgjidhni shtetin.': 'Локацијата не е дозволена. Изберете држава.', 'Lokacioni nuk u lejua. Zgjidhe qytetin nga lista.': 'Локацијата не е дозволена. Изберете град од листата.',
  'Faqja nuk u hap. Kontrollo internetin.': 'Страницата не се отвори. Проверете го интернетот.', 'Faqja nuk u hap. Kontrollo internetin dhe provo përsëri.': 'Страницата не се отвори. Проверете го интернетот и обидете се повторно.',
  'Shkruaj një faqe nga 1 deri në 604': 'Напишете страница од 1 до 604', 'Teksti arabisht u shfaq': 'Арапскиот текст е прикажан',
  'Teksti arabisht u fsheh, mbeti vetëm shqip': 'Арапскиот текст е скриен, остана само преводот',
  'Busulla nuk u lejua': 'Компасот не е дозволен', 'Busulla nuk punon në këtë pajisje': 'Компасот не работи на овој уред',
  'Lejo «Alarmet dhe kujtesat», që njoftimi të vijë saktë kur hyn koha e namazit': 'Дозволете «Аларми и потсетници», за известувањето да дојде точно на време',
  // muajt dhe ditët
  'Sot': 'Денес', 'Sot:': 'Денес:',
  'janar': 'јануари', 'shkurt': 'февруари', 'mars': 'март', 'prill': 'април', 'maj': 'мај', 'qershor': 'јуни', 'korrik': 'јули', 'gusht': 'август', 'shtator': 'септември', 'tetor': 'октомври', 'nëntor': 'ноември', 'dhjetor': 'декември',
  'Janar': 'Јануари', 'Shkurt': 'Февруари', 'Mars': 'Март', 'Prill': 'Април', 'Maj': 'Мај', 'Qershor': 'Јуни', 'Korrik': 'Јули', 'Gusht': 'Август', 'Shtator': 'Септември', 'Tetor': 'Октомври', 'Nëntor': 'Ноември', 'Dhjetor': 'Декември',
  'E diel': 'Недела', 'E hënë': 'Понеделник', 'E martë': 'Вторник', 'E mërkurë': 'Среда', 'E enjte': 'Четврток', 'E premte': 'Петок', 'E shtunë': 'Сабота',
  'deri në': 'до', 'Aksham': 'Акшам', 'Sabah': 'Сабах', 'Drekë': 'Пладне', 'Ikindi': 'Икиндија', 'Jaci': 'Јација', 'Imsak': 'Имсак',
};
// qytetet (për MK me emrat zyrtarë maqedonisht)
Object.assign(D, {
  'Shkup': 'Скопје', 'Tetovë': 'Тетово', 'Gostivar': 'Гостивар', 'Kërçovë': 'Кичево', 'Dibër': 'Дебар', 'Strugë': 'Струга', 'Ohër': 'Охрид', 'Manastir': 'Битола', 'Prilep': 'Прилеп',
  'Veles': 'Велес', 'Kumanovë': 'Куманово', 'Shtip': 'Штип', 'Strumicë': 'Струмица', 'Radovish': 'Радовиш', 'Kavadar': 'Кавадарци',
  'Tiranë': 'Тирана', 'Durrës': 'Драч', 'Shkodër': 'Скадар', 'Elbasan': 'Елбасан', 'Vlorë': 'Валона', 'Korçë': 'Корча', 'Fier': 'Фиер', 'Berat': 'Берат', 'Lushnjë': 'Лушња',
  'Kavajë': 'Каваја', 'Gjirokastër': 'Ѓирокастра', 'Sarandë': 'Саранда', 'Kukës': 'Кукес', 'Lezhë': 'Љеш', 'Krujë': 'Круја', 'Pogradec': 'Поградец', 'Peshkopi': 'Пешкопија',
  'Librazhd': 'Либражд', 'Përmet': 'Пермет', 'Tepelenë': 'Тепелена', 'Prishtinë': 'Приштина', 'Prizren': 'Призрен', 'Pejë': 'Пеќ', 'Gjakovë': 'Ѓаковица', 'Ferizaj': 'Урошевац',
  'Gjilan': 'Гњилане', 'Mitrovicë': 'Митровица', 'Podujevë': 'Подујево', 'Vushtrri': 'Вучитрн', 'Lipjan': 'Липљан', 'Fushë Kosovë': 'Косово Поле', 'Obiliq': 'Обилиќ',
  'Mekë': 'Мека', 'Medinë': 'Медина', 'Mekë dhe Medinë': 'Мека и Медина', 'Amerika (SHBA)': 'Америка (САД)', 'New York': 'Њујорк', 'Çikago': 'Чикаго', 'Filadelfia': 'Филаделфија', 'Uashington': 'Вашингтон',
  'Detroit': 'Детроит', 'Boston': 'Бостон', 'Los Anxhelos': 'Лос Анџелес', 'San Francisko': 'Сан Франциско', 'Majami': 'Мајами',
  'Rahovec': 'Ораховац', 'Malishevë': 'Малишево', 'Skënderaj': 'Србица', 'Kamenicë': 'Каменица', 'Dragash': 'Драгаш', 'Junik': 'Јуник', 'Graçanicë': 'Грачаница', 'Leposaviq': 'Лепосавиќ',
});
// temat e ajeteve dhe të videove, faqja kryesore
Object.assign(D, {
  'Nga': 'Од', 'Hadithi i ditës': 'Хадис на денот', 'Ligjërata sipas temave': 'Предавања по теми', 'herë dhikër sot me numëruesin': 'пати зикр денес со бројачот',
  'Lexo me radhë, me numërues për secilin.': 'Читај по ред, со бројач за секој.',
  'Videot publike të kanalit, sipas temës ose sipas hoxhës.': 'Јавните видеа на каналот, по тема или по оџа.', 'Hoxhallarë të tjerë': 'Други оџи', 'Hoxhallarë të përzier': 'Разни оџи', 'Seria «Prej Fillimit»': 'Серија «Од почетокот»', 'Komplet Kur’ani me titra shqip': 'Целиот Куран со албански превод',
  'Ramazani': 'Рамазан', 'Durimi dhe sprovat': 'Трпеливост и искушенија', 'Lutja dhe dhikri': 'Дова и зикр', 'Vdekja dhe ahireti': 'Смртта и ахиретот',
  'Familja dhe prindërit': 'Семејството и родителите', 'Morali dhe zemra': 'Моралот и срцето', 'Besimi dhe teuhidi': 'Верата и техвидот',
  'Pejgamberi ﷺ dhe sahabët': 'Пејгамберот ﷺ и асхабите', 'Dija dhe Kur’ani': 'Знаењето и Куранот', 'Rinia dhe koha': 'Младоста и времето',
  'Zgjidh një temë dhe shiko ligjëratat e shkurtra e të gjata të hoxhallarëve.': 'Избери тема и гледај кратки и долги предавања од оџите.',
  'Lista e plotë e ligjëratave për secilin hoxhë.': 'Целосна листа на предавања за секој оџа.', 'Të gjitha videot →': 'Сите видеа →',

  'Pendimi dhe falja': 'Покајание и простување', 'Mëshira e Allahut': 'Милоста на Аллах', 'Durimi': 'Трпеливост', 'Lutja': 'Дова', 'Shpërblimi': 'Награда',
  'Mbështetja tek Allahu': 'Потпирање на Аллах', 'Lehtësia': 'Олеснување', 'Xheneti': 'Џенет', 'Vëllazëria': 'Братство', 'Zemra': 'Срцето', 'Shpresa': 'Надеж',
  'Morali': 'Морал', 'Përmendja e Allahut': 'Спомнување на Аллах', 'Udhëzimi': 'Упатство', 'Kur’ani dhe dija': 'Куранот и знаењето', 'Këshilla': 'Совети',
  'Hoxhallarët Tanë · falas, pa reklama. Kohët e namazit: ezani.app. Hadithet dhe lutjet: sunnah.com dhe Kur’ani.':
    'Хоџалар Тане · бесплатно, без реклами. Времиња за намаз: ezani.app. Куранот на македонски: Превод на значењето на благородниот Куран (2024).',
});
// dhikri dhe lutjet (8 Dhjetor 2026)
Object.assign(D, {
  'Mburoja jote': 'Твојот штит', 'MBUROJA': 'ТВОЈОТ', 'JOTE': 'ШТИТ', 'ÇDO DITË': 'СЕКОЈ ДЕН', 'MËNGJES': 'УТРО', 'DHE MBRËMJE': 'И ВЕЧЕР',
  'Dhikri i': 'Зикрот', 'Dhikri para': 'Зикрот', 'MËNGJESIT': 'НАУТРО', 'MBRËMJES': 'НАВЕЧЕР', 'GJUMIT': 'ПРЕД СОН', 'Gjumi': 'Сон',
  'Mburoja jote çdo ditë, me arabisht, latinisht dhe shqip.': 'Секој ден, со арапски, транскрипција и македонски.',
  'Mburoja jote çdo natë, me latinisht dhe shqip.': 'Секоја ноќ, со арапски, транскрипција и македонски.',
  'FILLO TANI': 'ПОЧНИ СЕГА', 'ME RADHË': 'ПО РЕД', 'NUMËRUESI': 'БРОЈАЧ', 'I DHIKRIT': 'ЗА ЗИКР', '( LEXO ME RADHË )': '( ЧИТАЈ ПО РЕД )',
  'Dhikret': 'Зикрови', 'e ditës': 'на денот', 'Fillo nga e para': 'Почни од почеток', 'i mëngjesit': 'наутро', 'i mbrëmjes': 'навечер', 'i mëngjesit': 'наутро', 'i mbrëmjes': 'навечер', 'para gjumit': 'пред сон',
  'u krye sot ✓': 'готово денес ✓', 'u krye': 'готово', 'U krye': 'Готово', 'tjetri': 'следно', 'u lexua': 'прочитано',
  'prek pas çdo leximi': 'притисни по секое читање', 'prek kur ta lexosh': 'притисни кога ќе прочиташ',
  'Elhamdulilah, i përfundove të gjitha dhikret!': 'Елхамдулиллах, ги заврши сите зикрови!',
  'LUTJET E SHPEJTA': 'БРЗИ ДОВИ', 'LEXUAT SË FUNDI': 'ПОСЛЕДНО ЧИТАНО', '← Të gjitha temat': '← Сите теми', 'TEMA': 'ТЕМА',
  'Shfaq:': 'Прикажи:', 'Arabisht': 'Арапски', 'Nuk u gjet asnjë lutje.': 'Не е пронајдена ниту една дова.', 'U kopjua, ngjite ku të duash': 'Копирано, залепи каде сакаш',
  'Çfarë të shfaqet': 'Што да се прикаже', 'Koha': 'Време',
});
const P = [
  [/^Kështu del teksti · (\d+%)$/, (m, a) => `Вака изгледа текстот · ${a}`],
  [/^(.+): (\d+) herë sot\. Prek për të numëruar$/, (m, w, n) => `${tr(w)}: ${n} пати денес. Допри за броење`],
  [/^Faqja (\d+)$/, (m, a) => `Страница ${a}`], [/^(\d+) herë$/, (m, a) => `${a} пати`],
  [/^(\d+) tema$/, (m, a) => a === '1' ? '1 тема' : `${a} теми`], [/^(\d+) lutje$/, (m, a) => a === '1' ? '1 дова' : `${a} дови`],
  [/^(\d+) ajete · (Mekë|Medinë) · faqja (\d+)$/, (m, a, p, f) => `${a} ајети · ${p === 'Mekë' ? 'Мека' : 'Медина'} · страница ${f}`],
  [/^(\d+) video( [↗→])?$/, (m, a, b) => `${a} видеа${b || ''}`],
  [/^(\d+) ajete$/, (m, a) => `${a} ајети`], [/^(\d+) hadithe$/, (m, a) => `${a} хадиси`],
  [/^deri në (.+)$/i, (m, a) => `до ${tr(a)}`],
  [/^Xhuzi (\d+)$/, (m, a) => `Џуз ${a}`],
  [/^Faqja (\d+) · Xhuzi (\d+)$/, (m, a, b) => `Страница ${a} · Џуз ${b}`],
  [/^· Ajeti (.+)$/, (m, a) => `· Ајет ${a}`], [/^· Ajetet (.+)$/, (m, a) => `· Ајети ${a}`],
  [/^Lexova, mbeten (\d+)$/, (m, a) => `Прочитав, остануваат ${a}`],
  [/^Qyteti më i afërt: (.+)$/, (m, a) => `Најблиску град: ${tr(a)}`], [/^Qyteti: (.+)$/, (m, a) => `Град: ${tr(a)}`],
  [/^(\d+) (\S+) (\d{4})$/, (m, d, mo, y) => D[mo] ? `${d} ${D[mo]} ${y}` : null],
  [/^(\d+) (\S+)$/, (m, d, mo) => D[mo] ? `${d} ${D[mo]}` : null],
];
// the calendar page (30 Dec 2026)
Object.assign(D, { 'Tani': 'Сега', ', me njoftim me ezan.': ', со известување со езан.', ', me njoftim pa zë.': ', со известување без звук.', ', me njoftim me zërin e telefonit.': ', со известување со звукот на телефонот.', 'Me zërin e telefonit': 'Со звукот на телефонот', 'Me ezan': 'Со езан', 'Pa zë': 'Без звук', 'Pa njoftime': 'Без известувања', 'me zërin e telefonit.': 'со звукот на телефонот.', 'Mund ta ndryshoni kurdo te Cilësimet.': 'Можете да го смените секогаш во Поставки.',
  'Sot sipas hixhretit': 'Денес по Хиџра', 'min': 'мин', 'sek': 'сек', '12 muajt · ditët e rëndësishme': '12-те месеци · важни денови', 'Deri në': 'До', 'Et-Tevbe 36': 'Ет-Тевбе 36', 'El-Bekare 183–185': 'Ел-Бекаре 183–185',
  'Datat: kalendari i Diyanetit 2026–2027 (të njëjta me Umm al-Qura për Ramazanin dhe Bajramet). BFI nuk i ka shpallur ende datat e vitit 2027.': 'Датуми: календарот на Дијанет 2026–2027 (исти со Умм ел-Кура за Рамазан и Бајрамите). ИВЗ сѐ уште не ги објавила датумите за 2027.', 'e diel': 'недела', 'e hënë': 'понеделник', 'e martë': 'вторник', 'e mërkurë': 'среда', 'e enjte': 'четврток', 'e premte': 'петок', 'e shtunë': 'сабота',
  'Muharrem': 'Мухаррем', 'Safer': 'Сафер', 'Rebiul-evel': 'Ребиул-еввел', 'Rebiul-ahir': 'Ребиул-ахир', 'Xhumadel-ula': 'Џумадел-ула', 'Xhumadel-ahire': 'Џумадел-ахире', 'Rexheb': 'Реџеб', 'Shaban': 'Шабан', 'Ramazan': 'Рамазан', 'Sheval': 'Шеввал', 'Dhul-ka’de': 'Зул-каде', 'Dhul-hixhe': 'Зул-хиџџе',
  'ditë': 'дена', 'orë': 'часа', 'minuta': 'минути', 'sekonda': 'секунди', 'Iftari': 'Ифтар', 'sot': 'денес', 'nesër': 'утре', '12 muajt e vitit': '12-те месеци во годината', 'rrëshqit anash →': 'лизгај настрана →', 'Ditët që vijnë': 'Денови што доаѓаат',
  'Muaj i shenjtë': 'Свет месец', 'Agjërimi më i mirë pas Ramazanit': 'Најдобриот пост по Рамазан', 'Agjërimi i ditës së 9 (Tasua)': 'Постот на 9-тиот ден (Тасуа)', 'Agjërimi i Ashures': 'Постот на Ашура', 'Agjërimi i shpeshtë në Shaban': 'Чест пост во Шабан', 'Fillon agjërimi i Ramazanit': 'Почнува рамазанскиот пост', 'Nata e Kadrit: në netët tek të dhjetë të fundit': 'Ноќта Кадр: во непарните ноќи од последните десет', 'Bajrami i Ramazanit': 'Рамазан Бајрам', 'Gjashtë ditë agjërim në Sheval': 'Шест дена пост во Шеввал', 'Dhjetë ditët e para': 'Првите десет дена', 'Dita e Arafatit: agjërimi': 'Денот на Арефат: пост', 'Kurban Bajrami': 'Курбан Бајрам', 'Ditët e teshrikut (11, 12, 13)': 'Деновите тешрик (11, 12, 13)', 'Pa ditë të veçanta në Sunet.': 'Без посебни денови во Сунетот.', "In sha' Allah": 'Ин ша Аллах',
  'Fillimi i muajve varet nga shikimi i hënës: kur BFI e shpall ndryshe, data mund të lëvizë një ditë.': 'Почетокот на месеците зависи од гледањето на месечината: ако ИВЗ објави поинаку, датумот може да се помести за еден ден.' });
P.unshift(
  [/^Buhariu (\d+)$/, (m, a) => `Бухари ${a}`], [/^Muslimi (\d+)$/, (m, a) => `Муслим ${a}`],
  [/^Agjërimi i parë: (.+)$/, (m, a) => `Прв пост: ${tr(a.replace(/\u00a0/g, ' '))}`],
  [/^(\d+) sipas hixhretit$/, (m, a) => `${a} по Хиџра`], [/^Dita (\d+) nga (\d+) e muajit$/, (m, a, b) => `Ден ${a} од ${b} во месецот`], [/^Dita (\d+)$/, (m, a) => `Ден ${a}`],
  [/^Ramazani (\d+)$/, (m, a) => `Рамазан ${a}`], [/^Fillon (e \S+), (.+)$/, (m, a, b) => `Почнува во ${a === 'e mërkurë' ? 'среда' : a === 'e diel' ? 'недела' : a === 'e shtunë' ? 'сабота' : tr(a)}, ${tr(b)}`],
  [/^Nata e parë e Ramazanit hyn më (.+?) \((e \S+)\) me akshamin( \([\d:]+\))? · agjërimi i parë më (.+?) \((e \S+)\) · Bajrami më (.+?) \((e \S+)\)$/, (m, a, b, c, d, e, f, g) => `Првата рамазанска ноќ настапува на ${tr(a)} (${tr(b)}) со акшам${c || ''} · првиот пост на ${tr(d)} (${tr(e)}) · Бајрам на ${tr(f)} (${tr(g)})`],
  [/^(\d+ \S+) – (\d+ \S+ \d{4}) · (\d+) ditë$/, (m, a, b, c) => `${tr(a)} – ${tr(b)} · ${c} дена`], [/^(\d+) (\S+): (.+)$/, (m, a, b, c) => D[b] ? `${a} ${D[b]}: ${tr(c)}` : null], [/^(\d+) (\S+): $/, (m, a, b) => D[b] ? `${a} ${D[b]}: ` : null],
  [/^pas (\d+) ditësh$/, (m, a) => `по ${a} дена`], [/^(\d+) ditë ([\d:]+)$/, (m, a, b) => `${a} дена ${b}`], [/^(\d+) ditë$/, (m, a) => `${a} дена`]);
// translate one text: exact → pattern → by parts (" · " and ", ")
function tr(s) {
  if (LANG !== 'mk' || !s) return s;
  if (D[s] !== undefined) return D[s];
  for (const [re, f] of P) { const m = s.match(re); if (m) { const r = f(...m); if (r) return r; } }
  for (const sep of [' · ', ', ']) if (s.includes(sep)) { const parts = s.split(sep), t = parts.map(tr); if (t.some((x, i) => x !== parts[i])) return t.join(sep); }
  return s;
}
window.HX.t = tr;
window.HX.cityName = n => tr(n);
if (LANG !== 'mk') return;

const SKIP = 'script,style,textarea,.qcf,.qx,.ar,.sname,.bsml,.card .t,.big-quote,.hx-keep';
const ATTR = ['placeholder', 'aria-label', 'title', 'alt'];
function doText(n) {
  const v = n.nodeValue, core = v.trim(); if (!core || !/[a-zëç]/i.test(core)) return;
  const el = n.parentElement; if (!el || el.closest(SKIP)) return;
  const t = tr(core); if (t !== core) n.nodeValue = v.replace(core, t);
}
function doEl(el) {
  if (el.closest && el.closest('script,style')) return;
  for (const a of ATTR) { const v = el.getAttribute && el.getAttribute(a); if (v) { const t = tr(v); if (t !== v) el.setAttribute(a, t); } }
}
function walk(root) {
  if (root.nodeType === 3) return doText(root);
  if (root.nodeType !== 1) return;
  doEl(root); root.querySelectorAll('*').forEach(doEl);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) doText(n);
}
walk(document.body);
new MutationObserver(ms => ms.forEach(m => {
  if (m.type === 'characterData') doText(m.target);
  else m.addedNodes.forEach(walk);
})).observe(document.body, { childList: true, subtree: true, characterData: true });
document.title = 'Хоџалар Тане';
// hadithet, lutjet dhe dhikri mbeten në shqip (pa burim të saktë maqedonisht ende)
['#v-hadithe'].concat(window.MK_DUA ? [] : ['#v-duate', '#v-dhikri']).forEach(id => { const h = document.querySelector(id + ' .page-head'); if (h) h.insertAdjacentHTML('beforeend', '<p class="mknote hx-keep">' + (window.MK_DUA ? 'Хадисите засега се само на албански јазик.' : 'Хадисите, довите и зикрот засега се само на албански јазик.') + ' Македонски превод ќе додадеме кога ќе имаме проверен извор.</p>'); });
})();
