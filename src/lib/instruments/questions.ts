// Multiple-choice knowledge tests, shown to participants in Turkish.
// The correct answers live in answer-key.ts, which only the server can import.
import type { Domain, Phase } from '../types.ts'

export interface Question {
  question: string
  /** Options in display order: a, b, c, d. */
  options: string[]
}

export const OPTION_IDS = ['a', 'b', 'c', 'd'] as const

export const QUESTIONS: Record<Phase, Record<Domain, Question[]>> = {
  pre: {
    sql: [
      {
        question: "Aşağıdaki SQL ifadelerinden hangisi \"tablodaki tüm sütunları seçer\" tanımına uyar?",
        options: [
          "SELECT * FROM table_name;",
          "SELECT ALL FROM table_name;",
          "SELECT COLUMNS FROM table_name;",
          "GET * FROM table_name;",
        ],
      },
      {
        question: "Aşağıdaki WHERE koşullarından hangisi city bilgisi 'Ankara' olan müşterileri listeler?",
        options: [
          "WHERE city LIKE '%Ank%'",
          "WHERE city = 'Ankara'",
          "WHERE name = 'Ankara'",
          "WHERE city IN ('Ankar')",
        ],
      },
      {
        question: "Aşağıdakilerden hangisi Customer tablosundaki benzersiz müşteri sayısını verir?",
        options: [
          "SELECT COUNT(customer_id) FROM Customer;",
          "SELECT DISTINCT customer_id FROM Customer;",
          "SELECT COUNT(DISTINCT customer_id) FROM Customer;",
          "SELECT UNIQUE(customer_id) FROM Customer;",
        ],
      },
      {
        question: "Fiyatı 100'den büyük ürünlerin adını ve fiyatını listelemek için doğru sorgu hangisidir?",
        options: [
          "SELECT product_name, price FROM Product WHERE price > 100;",
          "SELECT price, product_name FROM Product HAVING price > 100;",
          "SELECT product_name FROM Product WHERE price >= 100;",
          "SELECT * FROM Product WHERE product_name > 100;",
        ],
      },
      {
        question: "Hangisi Customer ve Order tablolarını müşteri adına göre birleştirir?",
        options: [
          "SELECT * FROM Customer c\nJOIN Order o ON c.name = o.customer_id;",
          "SELECT * FROM Customer c\nJOIN Order o ON c.customer_name = o.customer_name;",
          "SELECT * FROM Customer c\nWHERE c.customer_id = o.customer_id;",
          "SELECT * FROM Customer c, Order o;",
        ],
      },
      {
        question: "En yüksek fiyatlı 3 ürünü listeleyen SQL komutu hangisidir?",
        options: [
          "SELECT * FROM Product ORDER BY price LIMIT 3 DESC;",
          "SELECT * FROM Product ORDER BY price DESC LIMIT 3;",
          "SELECT TOP 3 FROM Product ORDER BY price;",
          "SELECT FIRST 3 * FROM Product ORDER BY price DESC;",
        ],
      },
      {
        question: "Her müşterinin toplam sipariş miktarını (quantity) hesaplamak için doğru soru hangisidir?",
        options: [
          "SELECT COUNT(quantity)\nFROM Order\nGROUP BY customer_id;",
          "SELECT customer_id, SUM(quantity)\nFROM Order\nGROUP BY customer_id;",
          "SELECT customer_id, quantity\nFROM Order\nGROUP BY quantity;",
          "SELECT SUM(quantity) AS customer_id\nFROM Order;",
        ],
      },
      {
        question: "2024 yılına ait siparişleri getiren sorgu hangisidir?",
        options: [
          "SELECT * FROM Order\nWHERE YEAR(order_date) = 2024;",
          "SELECT * FROM Order\nWHERE order_date LIKE '2024';",
          "SELECT * FROM Order\nWHERE order_date BETWEEN '2024-01-01' AND '2024-12-31';",
          "A ve C",
        ],
      },
      {
        question: "Müşteri bazında toplam harcamayı hesaplamak için doğru sorgu hangisidir?\n\n(Toplam harcama = quantity * price)",
        options: [
          "SELECT c.customer_id, SUM(o.quantity * p.price) AS total_spent\nFROM Order o\nJOIN Product p ON o.product_id = p.product_id\nGROUP BY c.customer_id;",
          "SELECT c.customer_id, SUM(o.quantity) * p.price\nFROM Customer c\nJOIN Order o ON c.customer_id = o.customer_id\nJOIN Product p ON o.product_id = p.product_id\nGROUP BY c.customer_id;",
          "SELECT c.customer_id, SUM(o.quantity * p.price) AS total_spent\nFROM Customer c\nJOIN Order o ON c.customer_id = o.customer_id\nJOIN Product p ON o.product_id = p.product_id\nGROUP BY c.customer_id;",
          "SELECT customer_id, quantity * price\nFROM Order o\nJOIN Product p;",
        ],
      },
      {
        question: "Her müşterinin en pahalı sipariş verdiği ürünü bulmak için hangi sorgu doğrudur?",
        options: [
          "SELECT c.customer_id, MAX(p.price)\nFROM Customer c\nJOIN Order o ON c.customer_id = o.customer_id\nJOIN Product p ON o.product_id = p.product_id\nGROUP BY c.customer_id;",
          "SELECT c.customer_id, p.product_name\nFROM Customer c\nJOIN Order o ON c.customer_id = o.customer_id\nJOIN Product p ON o.product_id = p.product_id\nWHERE p.price = (\n   SELECT MAX(p2.price)\n   FROM Order o2\n   JOIN Product p2 ON o2.product_id = p2.product_id\n   WHERE o2.customer_id = c.customer_id\n);",
          "SELECT customer_id, MAX(quantity)\nFROM Order\nGROUP BY customer_id;",
          "SELECT c.name, p.product_name\nFROM Customer c, Product p;",
        ],
      },
    ],
    ec: [
      {
        question: "\"Target Audience\" kavramı en doğruya en yakın tanım olarak hangisidir?",
        options: [
          "Ürüne ilgi duyma potansiyeli en geniş olan genel tüketici kitlesi",
          "Mesajın özellikle yönlendirildiği, özellikleri tanımlanmış belirli tüketici grubu",
          "Reklamın ulaşmayı hedeflediği fakat davranışsal olarak ölçümlenemeyen kitle",
          "Marka iletişiminden en hızlı etkilenen olası müşteri segmentleri",
        ],
      },
      {
        question: "\"Message Consistency\" hangi durumu en güçlü şekilde tanımlar?",
        options: [
          "Mesajın farklı kanallarda temel öğelerini koruyarak tutarlı bir biçimde sunulması",
          "Mesajın tüm platformlarda aynı kelimelerle paylaşılması",
          "Mesajın marka kimliğiyle uyumlu bir ton kullanması",
          "Mesajın kanallar arasında değişimi en aza indirgemesi",
        ],
      },
      {
        question: "\"Noise\" (iletişim gürültüsü) kavramı en çok hangi duruma karşılık gelir?",
        options: [
          "Mesajın kanal uyumsuzluğu nedeniyle etkisinin azalması",
          "Mesajı doğru anlamayı zorlaştıran çevresel veya algısal engeller",
          "Mesajın teknik açıdan fazla detay içermesi",
          "Mesajın hedef kitleye uygun olmayan bir tonla verilmesi",
        ],
      },
      {
        question: "Gençlere yönelik mizahi ve hızlı bir iletişim tonu kullanılan kampanyanın temel amacı nedir?",
        options: [
          "Genç kitlenin duygusal tepki verme eğilimini kullanarak marka yakınlığı oluşturmak",
          "Mesajın kurumsal yönünü güçlendirerek güven duygusunu artırmak",
          "Marka algısını yaş bağımsız herkes için ortak bir çizgiye oturtmak",
          "Kampanyanın dikkat çekiciliğini artırarak iletişim maliyetini azaltmak",
        ],
      },
      {
        question: "Bir markanın tüm mecralarda aynı slogan, renk ve tema kullanması hangi prensibe en yakındır?",
        options: [
          "Çok kanallı adaptasyonun minimal hale getirilmesi",
          "Entegrasyon yoluyla marka tutarlılığının korunması",
          "Mesaj çeşitliliğini artırarak farklı algılar yaratma",
          "Kitle bağımsız tek mesaj stratejisi uygulama",
        ],
      },
      {
        question: "\"Enerjin düşüyor mu? Yeni X içeceği ile gün boyu dinç kal!\" mesajı hem sorunu hem çözümü birlikte ele alan teknik yapı aşağıdakilerden hangisidir?",
        options: [
          "Sorun farkındalığını mesajın merkezine alan çerçeveleme",
          "Çözümü ön plana çıkaran sadeleştirilmiş değer önerisi",
          "Problem–çözüm odaklı ikna sürecini temel alan mesajlama",
          "Duygusal tetikleme odaklı hikâye anlatımı",
        ],
      },
      {
        question: "Bir marka, artan şikâyetleri gizlemek yerine çözüm adımlarını sosyal medyada açıkça paylaşıyorsa bu hangi yaklaşımdır?",
        options: [
          "İtibar kaybını azaltmayı hedefleyen kontrollü bilgi yönetimi",
          "Krize karşı şeffaf, doğrudan ve proaktif iletişim yaklaşımı",
          "Risk azaltmak için geciktirilmiş açıklama stratejisi",
          "Algı yönetimi için seçici bilgi verme tekniği",
        ],
      },
      {
        question: "Farklı segmentlere farklı mesajlar veren marka hangi iletişim stratejisini kullanmaktadır?",
        options: [
          "Ana mesajın değişmeden kaldığı geniş kapsamlı iletişim",
          "Segment bazlı farklılaştırılmış iletişim stratejisi",
          "Benzer mesajların minimal uyarlamayla sunulması",
          "Kanal bağımsız tutarlı marka çerçevesi oluşturma",
        ],
      },
      {
        question: "Güçlü bir mesaj tüketicide davranış oluşturamıyorsa en olası neden nedir?",
        options: [
          "Mesajın tüketicinin mevcut zihinsel şemaları ile uyumlu olmaması",
          "Mesajın sunulduğu kanalların hedef kitleyle tam örtüşmemesi",
          "Mesajın rakip markaların iletişimleriyle benzerlik göstermesi",
          "Mesajın duygusal tonunun yüksek olmasına rağmen rasyonel kısmının zayıf kalması",
        ],
      },
      {
        question: "Farklı mesajlar verilse bile her kanalda aynı temel marka değerinin korunması hangi stratejidir?",
        options: [
          "Temel marka değerini sabit tutan çok kaynaklı ikna modeli",
          "Çekirdek değer odaklı bütünleşmiş iletişim yaklaşımı",
          "Kanal çeşitliliğine göre ayrıştırılmış içerik stratejisi",
          "Mesaj yapısını esneterek segment uyumu sağlayan iletişim modeli",
        ],
      },
    ],
  },
  post: {
    sql: [
      {
        question: "Product tablosundaki sadece product_name sütununu seçen SQL ifadesi hangisidir?",
        options: [
          "SELECT product_name FROM Product;",
          "GET product_name FROM Product;",
          "SELECT product_name IN Product;",
          "SELECT ONLY product_name Product;",
        ],
      },
      {
        question: "Şehri 'İzmir' olmayan müşterileri listelemek için hangi WHERE koşulu kullanılır?",
        options: [
          "WHERE city = 'İzmir'",
          "WHERE city != 'İzmir'",
          "WHERE name != 'İzmir'",
          "WHERE city NOT LIKE 'İzmir%'",
        ],
      },
      {
        question: "Customer tablosundaki toplam müşteri sayısını döndüren doğru SQL komutu hangisidir?",
        options: [
          "SELECT COUNT(DISTINCT *) FROM Customer;",
          "SELECT COUNT(*) FROM Customer;",
          "SELECT ALL COUNT(*) FROM Customer;",
          "COUNT(*) FROM Customer;",
        ],
      },
      {
        question: "Fiyatı 50'den küçük olan ürünlerin adını ve fiyatını listelemek için doğru sorgu hangisidir?",
        options: [
          "SELECT price, product_name FROM Product WHERE price < 50;",
          "SELECT product_name, price FROM Product HAVING price < 50;",
          "SELECT * FROM Product WHERE product_name < 50;",
          "SELECT product_name, price FROM Product WHERE price <= 50 AND price <> 50;",
        ],
      },
      {
        question: "Order ve Product tablolarını ürün ID'sine göre eşleştiren doğru JOIN hangisidir?",
        options: [
          "SELECT *\nFROM Product p\nJOIN Order o ON p.product_name = o.product_id;",
          "SELECT *\nFROM Order o\nJOIN Product p ON o.product_id = p.product_id;",
          "SELECT *\nFROM Product p\nWHERE p.product_id = o.product_id;",
          "SELECT *\nFROM Order o\nJOIN Product p;",
        ],
      },
      {
        question: "En ucuz 5 ürünü listeleyen SQL ifadesi hangisidir?",
        options: [
          "SELECT * FROM Product ORDER BY price ASC LIMIT 5;",
          "SELECT TOP 5 * FROM Product ORDER BY price DESC;",
          "SELECT * FROM Product LIMIT 5 ORDER BY price;",
          "SELECT FIRST 5 price FROM Product;",
        ],
      },
      {
        question: "Her müşterinin yaptığı toplam sipariş adedini bulan doğru komut hangisidir?",
        options: [
          "SELECT SUM(order_id) FROM Order GROUP BY customer_id;",
          "SELECT customer_id, COUNT(order_id) FROM Order GROUP BY customer_id;",
          "SELECT customer_id, COUNT(*) FROM Order;",
          "SELECT SUM(order_id) FROM Order GROUP BY customer_id;",
        ],
      },
      {
        question: "2023 yılının Mart ayında yapılan siparişleri listeleyen sorgu hangisidir?",
        options: [
          "SELECT * FROM Order WHERE order_date LIKE '2023-03-%';",
          "SELECT * FROM Order WHERE MONTH(order_date) = 3;",
          "SELECT * FROM Order WHERE order_date BETWEEN '2023-03-01' AND '2023-03-31';",
          "A ve C",
        ],
      },
      {
        question: "Her müşterinin kaç farklı ürün sipariş ettiğini gösteren doğru sorgu hangisidir?",
        options: [
          "SELECT c.customer_id, COUNT(p.product_id) FROM Customer c\nJOIN Order o ON c.customer_id = o.customer_id\nJOIN Product p ON p.product_id = o.product_id\nGROUP BY c.customer_id;",
          "SELECT customer_id, COUNT(DISTINCT product_id) FROM Order GROUP BY customer_id;",
          "SELECT c.name, DISTINCT(p.product_id)\nFROM Customer c\nJOIN Order o ON c.customer_id = o.customer_id;",
          "SELECT product_id, COUNT(customer_id)\nFROM Order;",
        ],
      },
      {
        question: "Her müşterinin toplam sipariş değerini hesaplayıp 500 TL üzeri olanları listeleyen doğru sorgu hangisidir?",
        options: [
          "SELECT c.customer_id, SUM(quantity * price) AS total_value\nFROM Customer c\nJOIN Order o ON c.customer_id = o.customer_id\nJOIN Product p ON p.product_id = o.product_id\nHAVING total_value > 500;",
          "SELECT c.customer_id, SUM(o.quantity * p.price) AS total_value\nFROM Customer c\nJOIN Order o ON c.customer_id = o.customer_id\nJOIN Product p ON o.product_id = p.product_id\nGROUP BY c.customer_id\nHAVING SUM(o.quantity * p.price) > 500;",
          "SELECT customer_id, price * quantity\nFROM Order\nWHERE price * quantity > 500;",
          "SELECT DISTINCT customer_id\nFROM Order\nWHERE SUM(quantity * price) > 500;",
        ],
      },
    ],
    ec: [
      {
        question: "Bir pazarlama iletişiminde, \"Target Audience\" kavramının belirlenmesi, pazarlama ekibine temel olarak hangi konuda en büyük netliği sağlar?",
        options: [
          "Ürünün piyasaya sürülme tarihini rakiplerle aynı anda belirleme",
          "Mesajın içeriği, dili, tonu ve hangi medya kanallarının (dijital/geleneksel) kullanılacağı",
          "Şirketin yıllık genel gider bütçesinin kaç katına çıkarılacağı",
          "Ürünün yasal olarak hangi pazarlarda satılabileceği",
        ],
      },
      {
        question: "Farklı iletişim kanallarında (TV, sosyal medya, e-posta) sunulan mesajların \"Message Consistency\" ilkesine aykırı olması, tüketici zihninde hangi olumsuz duruma yol açar?",
        options: [
          "Markanın kimliğinin belirsizleşmesi, güvenilirliğin azalması ve tüketici kafa karışıklığı.",
          "Mesajın teknik olarak daha karmaşık hale gelmesi ve daha fazla bütçe gerektirmesi.",
          "Rakiplerin pazarlama faaliyetlerinin aniden durması.",
          "Yalnızca geleneksel medya kanallarında yüksek başarı elde edilmesi.",
        ],
      },
      {
        question: "Bir pazarlama mesajının hedef kitleye ulaşma sürecinde karşılaşılan \"Noise\", mesajın etkinliğini azaltarak hangi sonuca neden olur?",
        options: [
          "Mesajın, planlanan süreden daha uzun bir süre boyunca yayınlanması",
          "Mesajın göndericisinin amaçladığı anlamdan farklı bir şekilde alınması veya mesajın tamamen anlaşılamaması",
          "Pazarlama bütçesinin, planlanandan daha az harcanması",
          "Yalnızca geleneksel medya kanallarının kullanılma zorunluluğu doğması",
        ],
      },
      {
        question: "Bir sosyal sorumluluk kampanyasında, duygu yüklü ve hüzünlü bir iletişim tonu kullanılmasının temel amacı nedir?",
        options: [
          "Hedef kitlenin empati kurma ve duygusal tepki verme eğilimini harekete geçirerek, istenen bağış/katılım davranışını teşvik etmek.",
          "Mesajın dikkat çekiciliğini en aza indirerek, kampanyanın fark edilme olasılığını düşürmek.",
          "Kampanyanın tamamen bilimsel verilerle desteklendiğini göstermek ve duygusal bileşenden kaçınmak.",
          "Yalnızca teknik detayları ön plana çıkarıp, kitlenin rasyonel karar vermesini sağlamak.",
        ],
      },
      {
        question: "Bir markanın, hedef kitleye ulaşmak için kullandığı tüm iletişim disiplinlerini (reklam, halkla ilişkiler, sosyal medya, doğrudan pazarlama) tek bir stratejik amaca ve mesaja bağlaması, pazarlamada hangi kavramla ifade edilir?",
        options: [
          "Çoklu Kanal Adaptasyonu (Multi-Channel Adaptation).",
          "Integrated Marketing Communication (Entegre Pazarlama İletişimi).",
          "Pazarlama Karma Analizi (Marketing Mix Analysis).",
          "Yalnızca Tek Yönlü İletişim Stratejisi (One-Way Communication Strategy).",
        ],
      },
      {
        question: "Problem-Çözüm odaklı mesajlama tekniğinde, 'Problem' bileşeninin mesajın en başına yerleştirilmesinin temel ikna edici gücü nedir?",
        options: [
          "Çözümün fiyatının tüketicinin bütçesine uygun olduğunu hemen baştan ima ederek rasyonel bir gerekçe sunmak.",
          "Tüketicinin dikkatini, kişisel olarak deneyimlediği veya farkında olduğu bir ihtiyaca/eksikliğe çekerek mesajla duygusal bir bağ kurmasını sağlamak.",
          "Mesajın yasal zorunluluklara ve reklam kurallarına teknik olarak tam uyumunu garanti altına almak.",
          "Mesajın tüm iletişim kanallarında (TV, sosyal medya vb.) aynı kelimelerle yayınlanmasını zorunlu kılmak.",
        ],
      },
      {
        question: "Kurumsal bir kriz durumunda, bir markanın olayı gizlemek veya inkar etmek yerine, şeffaf, zamanında ve doğrudan bilgi paylaşımını tercih etmesi olan \"Proaktif İletişim\" stratejisinin temel uzun vadeli hedefi nedir?",
        options: [
          "Müşterilerin kısa vadeli şikayet sayısını sıfırlayarak operasyonel verimliliği artırmak.",
          "Tüketicilerde dürüstlük ve sorumluluk algısını pekiştirerek, krizin yol açtığı marka güveni kaybını en aza indirmek ve sadakati korumak.",
          "Yalnızca resmi basın açıklamaları yoluyla iletişimi sürdürerek, sosyal medyayı kriz sürecinin dışında tutmak.",
          "Krizin kaynağını tamamen rakip firmalara atfetmek için gerekli yasal zemini hazırlamak.",
        ],
      },
      {
        question: "Farklı tüketici segmentlerinin (örn. X kuşağı ve Z kuşağı) ihtiyaçları ve motivasyonları doğrultusunda, bir markanın aynı ürünü farklı fayda setleri (fiyat vs. güvenilirlik) ve iletişim tonları üzerinden sunması stratejisi, en doğru şekilde hangisini tanımlar?",
        options: [
          "Marka Tutarlılığı (Brand Consistency) ilkesini korumak için mesajın sadece yüzeysel detaylarını değiştirmesi.",
          "Her bir segmentin algı eşiğine ve satın alma motivasyonuna uygun olarak fayda önermesini kişiselleştiren Farklılaştırılmış Pazarlama İletişimi.",
          "Pazarlama bütçesini kanallar arasında eşit olarak paylaştırarak, iletişim kaynaklarının adil kullanımını sağlaması.",
          "Pazar payını artırmak amacıyla tüm segmentler için ortak bir iletişim dili oluşturarak maliyetleri düşürmesi.",
        ],
      },
      {
        question: "Tüketicinin köklü inançları, kişisel değerleri ve yerleşik alışkanlıkları (zihinsel şemaları) ile doğrudan çelişen bir mesaj, teknik olarak ne kadar güçlü ve ikna edici olsa da, neden bir davranış değişikliği yaratmakta zorlanır?",
        options: [
          "Mesajın rakip firmaların iletişimleri tarafından yayılan \"Noise\" (Gürültü) nedeniyle alıcıya ulaşamaması.",
          "Bireylerin, Bilişsel Tutarlılık (Cognitive Consistency) ihtiyacı nedeniyle, mevcut şemalarıyla uyumsuz yeni bilgileri farkında olmadan filtreleme veya reddetme eğilimi göstermesi.",
          "Mesajın duygusal tonunun çok yüksek olması ve rasyonel faydaları yeterince vurgulayamaması.",
          "Mesajın sunulduğu kanalın, hedef kitlenin coğrafi konumuyla tam olarak eşleşmemesi.",
        ],
      },
      {
        question: "Bir markanın farklı hedef kitlelere yönelik farklılaştırılmış mesajlar hazırlarken (Message Framing), bu mesajlar arasındaki stratejik sınırları ve tutarlılığı garanti altına alan temel, değişmez unsur nedir?",
        options: [
          "Mesaj varyasyonlarının tümünün dayanması gereken, markanın özünü ve kimliğini yansıtan \"Çekirdek Marka Değeri\" (Core Brand Value).",
          "Her mesajın sunulduğu medya kanalının teknik özellikleri ve yayın süresi kısıtlamaları.",
          "Pazarlama bütçesinin büyüklüğü ve farklı kanallar arasında eşit dağıtılması ilkesi.",
          "Rakip markaların mevcut iletişim kampanyalarından tamamen zıt ve aykırı bir dil kullanma zorunluluğu.",
        ],
      },
    ],
  },
}
