import { scoreArticleSeoQuality } from "../../admin_panel/src/integrations/shared/article-seo-quality";

type Article = {
  id: number;
  title: string;
  excerpt: string | null;
  content: string | null;
  meta_title: string | null;
  meta_description: string | null;
  cover_url: string | null;
  cover_image_url: string | null;
};

type Improvement = {
  keyword: string;
  title?: string;
  summary: string;
  context: string;
  verify: string;
  checklist: string[];
  faq: Array<[string, string]>;
};

const improvements: Record<number, Improvement> = {
  39: {
    keyword: "Karacakurt Türkmen Toyu",
    summary: "Karacakurt Türkmen Toyu, Kırşehir merkezindeki kortej ve Cacabey Meydanı programıyla Türkmen ve Yörük topluluklarını aynı kültür buluşmasında bir araya getirdi.",
    context: "Toy programı yalnızca sahne gösterilerinden oluşmuyor. Yöresel kıyafetler, halk oyunları, ozanlık geleneği ve farklı şehirlerden gelen toplulukların katılımı, Karacakurt köylerinin kültürel hafızasının yeni kuşaklara aktarılmasına alan açıyor. Kırşehir açısından buluşmanın değeri, kent merkezindeki görünürlük ile köylerde yaşatılan geleneği aynı programda birleştirmesinde yatıyor.",
    verify: "Program saatleri, sahne sırası ve alan düzeni gün içinde değişebileceğinden katılımcıların organizatör duyurularını izlemesi gerekiyor. Akşam bölümüne katılacakların ulaşım, otopark ve hava koşullarını da hesaba katması yararlı olur.",
    checklist: ["Güncel program saatini kontrol edin", "Cacabey Meydanı çevresindeki trafik düzenini inceleyin", "Çocuklarla katılım için su ve hava koşullarına uygun kıyafet hazırlayın", "Kültür programında fotoğraf çekerken katılımcıların mahremiyetine saygı gösterin"],
    faq: [["Karacakurt Türkmen Toyu nerede başladı?", "Etkinlik Kırşehir kent merkezindeki kortejle başladı ve programın önemli bölümü Cacabey Meydanı'nda gerçekleştirildi."], ["Toy programında hangi etkinlikler var?", "Duyurulan başlıklarda halk oyunları, halk ozanları, mehter gösterisi ve farklı kültür-sanat etkinlikleri yer alıyor."]],
  },
  37: {
    keyword: "Zafer Kupası",
    summary: "40 Şehirgücüspor, Kırşehir'de düzenlenen 30 Ağustos Zafer Bayramı Kupası'nda finale yükseldi ve Kırşehirspor karşısındaki 1-0'lık sonuçla turnuvayı ikinci tamamladı.",
    context: "Takımın grup aşamasındaki ilk yenilginin ardından toparlanarak finale çıkması, turnuvanın dikkat çeken sportif öykülerinden biri oldu. Genç oyuncular için kısa süre içinde birden fazla eleme maçı oynamak; taktik disiplin, fiziksel dayanıklılık ve maç baskısıyla başa çıkma bakımından önemli bir deneyim sağladı. Final skoru kupayı getirmese de ulaşılan ikincilik, takımın turnuva içindeki gelişimini gösteriyor.",
    verify: "Maç sonucu ve gol bilgisi turnuva akışına ilişkin açıklanan verilere dayanıyor. Oyuncu kadrosu, gelecek fikstür ve yeni organizasyonlar için kulübün güncel duyurularının takip edilmesi gerekiyor.",
    checklist: ["Final sonucu: Kırşehirspor 1-0 40 Şehirgücüspor", "Turnuva derecesi: ikincilik", "Organizasyon: 30 Ağustos Zafer Bayramı Kupası", "Yeni maç programı için kulüp duyurularını izleyin"],
    faq: [["40 Şehirgücüspor kupayı kaçıncı tamamladı?", "Takım final karşılaşmasının ardından turnuvayı ikinci sırada tamamladı."], ["Final maçının skoru neydi?", "Kırşehirspor finali 1-0 kazandı; karşılaşmanın tek golü ikinci yarıda geldi."]],
  },
  35: {
    keyword: "eğitimde yapay zekâ",
    title: "Kırşehir'de Eğitimde Yapay Zekâ ve Dijital Proje Gündemi",
    summary: "Eğitimde yapay zekâ çalışmaları Kırşehir'de dijital okuryazarlık, proje temelli öğrenme, öğretmen rehberliği ve öğrenci verilerinin korunması başlıklarıyla ele alınıyor.",
    context: "Yeni araçların sınıfa girmesi yalnızca teknik donanım meselesi değil. Öğrencinin üretilen bilgiyi sorgulaması, kaynağı doğrulaması ve kendi çalışmasıyla otomatik üretilen içerik arasındaki sınırı bilmesi gerekiyor. Öğretmenler açısından ise ders hedefi, yaş düzeyi ve ölçme-değerlendirme yöntemi teknoloji seçiminden önce gelmeli. Kırşehir'deki uygulamalarda erişim imkânları arasındaki farkların gözetilmesi de kapsayıcılık için önem taşıyor.",
    verify: "Hangi okulun hangi projeye katılacağı ve kullanılacak araçlar henüz tek bir yerel liste halinde açıklanmış değil. Veliler ve öğrenciler, okul yönetimi ile Kırşehir İl Millî Eğitim Müdürlüğünün resmî duyurularını esas almalı.",
    checklist: ["Kullanılan aracın yaş grubuna uygunluğunu kontrol edin", "Kişisel ve öğrenci verilerini açık sistemlere yüklemeyin", "Yapay zekâ çıktısını en az iki güvenilir kaynakla doğrulayın", "Ödev ve projelerde kullanılan dijital desteği açıkça belirtin"],
    faq: [["Eğitimde yapay zekâ hangi becerileri destekleyebilir?", "Doğru rehberlikle problem çözme, bilgiye erişme, üretme ve geri bildirim süreçlerini destekleyebilir; öğretmenin yerini alan bağımsız bir karar sistemi değildir."], ["Kırşehir'deki proje takvimi belli mi?", "Okul ve proje bazındaki uygulama ayrıntılarının ilgili kurumlar tarafından ayrıca duyurulması bekleniyor."]],
  },
  34: {
    keyword: "ilaç fiyatları",
    title: "İlaç Fiyatları İçin Otomatik Güncelleme Dönemi",
    summary: "İlaç fiyatları için getirilen yeni yöntem, dönemsel avro değerindeki değişimin ürün listelerine firma başvurusu beklenmeden ve belirli bir takvimle yansıtılmasını öngörüyor.",
    context: "Düzenlemenin otomatik olması, bütün ürünlerin aynı oranda değişeceği anlamına gelmiyor. Referans ürün, eşdeğer ürün, piyasadaki bulunabilirlik ve mevzuatta belirtilen hesaplama kademeleri sonuç üzerinde etkili olabiliyor. Kırşehir ve Kaman'daki hastalar bakımından önemli olan nokta, duyurulan listenin yürürlük tarihini ve reçetedeki ürünün güncel durumunu eczacıdan doğrulamak.",
    verify: "Fiyat listelerinin cuma günü duyurulması ve takip eden ilk salı günü uygulanması öngörülüyor. Ancak belirli bir ilacın bedeli, ödeme kapsamı veya eşdeğer seçeneği için yalnızca güncel resmî liste ile eczane sistemi esas alınmalı.",
    checklist: ["Reçeteli ilacı hekim önerisi olmadan değiştirmeyin", "Güncel fiyatı ve ödeme kapsamını eczacıdan teyit edin", "Duyuru tarihi ile yürürlük tarihini birbirinden ayırın", "İnternetteki eski fiyat ekran görüntülerine göre karar vermeyin"],
    faq: [["İlaç fiyatları her üründe aynı oranda mı değişecek?", "Hayır. Ürünün referans durumu ve mevzuattaki hesaplama basamakları nedeniyle değişim ürün bazında farklılaşabilir."], ["Yeni fiyat ne zaman geçerli olacak?", "Duyurulan takvime göre cuma yayımlanan listenin takip eden ilk salı günü yürürlüğe girmesi öngörülüyor."]],
  },
  31: {
    keyword: "Mustafa Zobu",
    summary: "Mustafa Zobu, Kırşehir'e duyduğu memleket özlemini ve toplumsal gözlemlerini şiirlerinde ele alan, uzun yıllardır yurt dışında yaşayan Kırşehirli bir şair olarak çalışmalarını sürdürüyor.",
    context: "Gurbet edebiyatında memleket, yalnızca coğrafi bir yer değil; çocukluk hatıraları, konuşma biçimi, müzik ve gündelik hayat üzerinden kurulan güçlü bir aidiyet alanı. Zobu'nun biyografisinde Kırşehir bağının öne çıkması da bu geleneğin güncel bir örneğini oluşturuyor. Şiirlerin farklı kişilerce seslendirilmesi, yazılı eserin yeni dinleyicilere ulaşmasını sağlarken eser sahibinin adının belirtilmesi önem taşıyor.",
    verify: "Bu portre yalnızca kamuya açıklanan biyografik bilgiler üzerinden hazırlandı. Şiirlerin tam metni, dizeleri veya ses kayıtları telif sahibinin izni olmadan çoğaltılmadı; yeni eser duyuruları için şairin yetkili paylaşım kanalları izlenmeli.",
    checklist: ["Eser paylaşırken şairin adını açıkça belirtin", "Tam şiir metni için izin ve kullanım koşullarını kontrol edin", "Seslendirmelerde eser sahibinin manevi haklarını gözetin", "Kaynağı belirsiz sosyal medya alıntılarını doğrulayın"],
    faq: [["Mustafa Zobu hangi temaları işliyor?", "Kamuya yansıyan bilgilerde memleket özlemi, gurbet yaşamı ve toplumsal gözlemler öne çıkıyor."], ["Haberde şiirlerinden alıntı var mı?", "Hayır. Telif hakkını korumak amacıyla şiir dizeleri aktarılmadı; yalnızca biyografik ve olgusal bilgiler kullanıldı."]],
  },
  30: {
    keyword: "66 hekim kadrosu",
    summary: "66 hekim kadrosu, Sağlık Bakanlığının 130. Dönem Devlet Hizmeti Yükümlülüğü kapsamında Kırşehir merkez ve ilçeleri için 11 uzman ile 55 pratisyen hekim olarak ayrıldı.",
    context: "Kadro dağılımı, özellikle uzmanlık hizmetlerinin sürekliliği ve birinci basamak sağlık hizmetlerinin kapasitesi açısından önem taşıyor. Kırşehir Eğitim ve Araştırma Hastanesine ayrılan branşlar cerrahi, tanı ve enfeksiyon alanlarını kapsıyor. Kaman ve Çiçekdağı için açıklanan iç hastalıkları uzmanı kadroları ise ilçe hastanelerindeki erişimi desteklemeyi amaçlıyor.",
    verify: "Kadro ilanı ile hekimin fiilen göreve başlaması aynı aşama değil. Yerleştirme, tebligat ve başlama işlemleri tamamlandıktan sonra poliklinik çizelgeleri güncellenir. Bu nedenle randevu arayanların MHRS, hastane santrali ve resmî kurum duyurularından güncel durumu kontrol etmesi gerekiyor.",
    checklist: ["Toplam kadro: 66", "Uzman hekim kadrosu: 11", "Pratisyen hekim kadrosu: 55", "Randevu açılışını MHRS ve hastane duyurularından izleyin"],
    faq: [["66 hekim kadrosu hemen göreve başlayacak mı?", "Hayır. Yerleştirme ve tebligat süreçleri tamamlandıktan sonra hekimlerin göreve başlama tarihleri netleşir."], ["Kaman'a hangi uzmanlık kadrosu ayrıldı?", "Açıklanan dağılımda Kaman Devlet Hastanesi için bir iç hastalıkları uzmanı kadrosu bulunuyor."]],
  },
  28: {
    keyword: "Kırşehir nöbetçi eczaneler",
    title: "Kırşehir Nöbetçi Eczaneler: 29 Ağustos Gece Listesi",
    summary: "Kırşehir nöbetçi eczaneler listesinde 29 Ağustos 2026 gecesi merkez için Genç Eczanesi ile Uğur Eczanesi yer alıyor; vatandaşların yola çıkmadan önce telefonla doğrulama yapması öneriliyor.",
    context: "Nöbet hizmeti belirli tarih ve saat aralığı için düzenlenir. Adresin doğru olması, eczanenin açık bulunduğu saat ve ihtiyaç duyulan ilacın stok durumu birbirinden farklı konulardır. Özellikle gece saatlerinde uzak bir mahalleden yola çıkacak kişilerin eczaneyi araması gereksiz yolculuğu önleyebilir. Reçete, kimlik ve varsa rapor bilgilerinin hazır bulundurulması işlemleri hızlandırabilir.",
    verify: "Bu liste 29 Ağustos 2026 gecesine aittir ve sonraki günler için geçerli değildir. Görev değişikliği olabileceğinden Kırşehir Eczacı Odası, resmî nöbet sistemi veya doğrudan eczane telefonu üzerinden son kontrol yapılmalı. Hayati acil durumlarda eczane aramak yerine 112 aranmalıdır.",
    checklist: ["Tarihin 29 Ağustos 2026 olduğunu kontrol edin", "Gitmeden önce eczaneyi telefonla arayın", "Reçete ve kimlik bilgilerini yanınıza alın", "Hayati acil durumda 112 Acil Çağrı Merkezini arayın"],
    faq: [["Kırşehir nöbetçi eczaneler hangileri?", "29 Ağustos gecesi için merkezde Genç Eczanesi ve Uğur Eczanesi nöbetçi olarak duyuruldu."], ["Nöbetçi eczane listesi ertesi gün de geçerli mi?", "Hayır. Nöbet listeleri tarih ve saatle sınırlıdır; her gün güncel liste yeniden kontrol edilmelidir."]],
  },
  25: {
    keyword: "Valilik adıyla para",
    summary: "Valilik adıyla para isteyen telefon, mesaj ve sosyal medya hesaplarına karşı Kırşehir İl Özel İdaresi uyarı yayımladı; kamu kurumlarının bu yöntemlerle bağış veya havale talep etmediği bildirildi.",
    context: "Dolandırıcılık girişimlerinde arayan kişi, kamu görevlisi izlenimi oluşturmak için kurum adı, makam veya acil yardım gerekçesi kullanabilir. Konuşmanın acele ettirilmesi, ödemenin kişisel hesaba yönlendirilmesi ve doğrulama kodu istenmesi güçlü risk işaretleridir. Kırşehir ve ilçelerinde yaşayan vatandaşların numarayı ekranda gördüğü biçimiyle güvenilir kabul etmemesi, kurumu kendi bulduğu resmî numaradan araması gerekir.",
    verify: "Şüpheli görüşmede para göndermeden iletişimi sonlandırmak, mesaj ve hesap bilgilerini silmeden saklamak inceleme açısından yararlı olabilir. Banka işlemi yapıldıysa banka ile hızla iletişime geçilmeli; olay 112 veya kolluk birimlerine bildirilmelidir. Bu haber hukuki danışmanlık değil, önleyici güvenlik bilgilendirmesidir.",
    checklist: ["Kimlik, kart ve doğrulama kodu paylaşmayın", "Kişisel IBAN'a ödeme yapmayın", "Kurumu yalnızca resmî numarasından geri arayın", "Mesaj ve hesap bilgilerini delil olarak saklayıp 112'ye bildirin"],
    faq: [["Valilik adıyla para talep edilirse ne yapılmalı?", "Ödeme yapılmamalı, görüşme sonlandırılmalı ve talep resmî kurum kanalı ile doğrulandıktan sonra kolluk birimlerine bildirilmelidir."], ["Arayan numara resmî görünüyorsa güvenilir mi?", "Hayır. Numara bilgisi yanıltılabilir; vatandaşın kurumu kendi bulduğu resmî telefon üzerinden geri araması gerekir."]],
  },
  24: {
    keyword: "Kırşehir altın fiyatları",
    title: "Kırşehir Altın Fiyatları: 29 Ağustos 2026 Verileri",
    summary: "Kırşehir altın fiyatları 29 Ağustos 2026 tarihli verilerde gram altında 7 bin 126 lira alış ve 7 bin 127 lira satış; çeyrek altında 11 bin 470 lira alış ve 11 bin 574 lira satış olarak kaydedildi.",
    context: "Ekranda görülen alış ve satış değerleri, kuyumcuda gerçekleşecek işlemin nihai tutarıyla her zaman aynı olmayabilir. Ürünün ayarı, basım tarihi, işçilik, fiziki durumu ve işletmenin alış-satış farkı sonucu etkiler. Bu nedenle Kırşehir'de altın almayı veya bozdurmayı düşünenlerin aynı ürün türü için güncel net fiyat istemesi gerekir.",
    verify: "Veriler yalnızca 29 Ağustos 2026 tarihindeki belirli piyasa görünümünü anlatıyor. Küresel ons fiyatı ve döviz kuru gün içinde değişebildiğinden haber daha sonraki tarihler için fiyat garantisi oluşturmaz. Kaman İlan herhangi bir kuyumcuyu öne çıkarmaz ve bu içerik yatırım tavsiyesi değildir.",
    checklist: ["Gram, çeyrek, yarım veya tam altın türünü netleştirin", "Alış ve satış fiyatını ayrı ayrı sorun", "İşçilik bedelinin fiyata dahil olup olmadığını öğrenin", "Karar öncesinde güncel piyasa verisini yeniden kontrol edin"],
    faq: [["Kırşehir altın fiyatları gün içinde değişir mi?", "Evet. Döviz kuru, ons fiyatı ve yerel işlem koşulları nedeniyle değerler gün içinde değişebilir."], ["Haberdeki rakamlar yatırım tavsiyesi mi?", "Hayır. Rakamlar belirli tarihteki piyasa görünümünü aktaran bilgilerdir ve kişisel yatırım önerisi değildir."]],
  },
  21: {
    keyword: "Kaman Öğretmenevi",
    summary: "Kaman Öğretmenevi binasında çalışmaların son aşamaya geldiği ve tesisin 9-11 Ekim 2026 tarihlerindeki Kaman Geleneksel Ceviz Festivali sırasında açılmasının planlandığı açıklandı.",
    context: "Yeni tesisin hizmete girmesi, eğitim çalışanlarının yanı sıra ilçeye görev veya ziyaret amacıyla gelen uygun kullanıcılar için yeni bir konaklama seçeneği oluşturabilir. Festival döneminde Kaman'daki hareketlilik arttığı için açılış hedefinin bu takvimle ilişkilendirilmesi ilçenin konaklama kapasitesi bakımından dikkat çekiyor. Oda sayısı, sosyal alanlar ve kullanım koşulları ise resmî açıklamayla kesinleşmeli.",
    verify: "9-11 Ekim tarihleri planlanan açılış aralığını ifade ediyor; kesin saat, rezervasyon başlangıcı ve ücret bilgisi henüz bu haberin kapsamında değil. Konaklama planı yapanların Kırşehir Valiliği, ilgili kurum ve tesisin resmî iletişim kanallarındaki güncel duyuruları kontrol etmesi gerekiyor.",
    checklist: ["Planlanan açılış: 9-11 Ekim 2026 festival dönemi", "Rezervasyon başlamadan ödeme yapmayın", "Kullanım ve konaklama şartlarını resmî kanaldan doğrulayın", "Festival ziyareti için alternatif konaklama seçeneğini de değerlendirin"],
    faq: [["Kaman Öğretmenevi ne zaman açılacak?", "Mevcut plana göre açılışın 9-11 Ekim 2026 tarihlerindeki Geleneksel Ceviz Festivali sırasında yapılması hedefleniyor."], ["Rezervasyon ve ücret bilgisi açıklandı mı?", "Bu ayrıntılar henüz haberde doğrulanan bilgiler arasında değil; kurumun ayrıca duyurması bekleniyor."]],
  },
  19: {
    keyword: "gençlik ve spor festivali",
    summary: "Gençlik ve spor festivali, Kaman ilçe meydanında oyunlar, takım etkinlikleri ve müzik programıyla gençleri bir araya getirdi; organizasyon Kaman Gençlik Merkezi tarafından hazırlandı.",
    context: "İlçe meydanında yapılan açık katılımlı programlar, gençlerin bir tesise üye olmadan farklı faaliyetleri tanımasına imkân veriyor. Sporun müzik ve sosyal oyunlarla aynı alanda sunulması, yalnızca yarışmaya odaklanmayan daha kapsayıcı bir buluşma oluşturuyor. Kaman'da gençlerin kamusal alanları güvenli ve ortak etkinliklerle kullanması, yerel sosyal bağların güçlenmesine de katkı sağlayabilir.",
    verify: "Etkinlik tamamlandığı için yeni program tarihi bu haberden çıkarılamaz. Benzer faaliyetlere katılmak isteyen gençlerin Kaman Gençlik Merkezi ve ilgili kurumların güncel duyurularını izlemesi, yaş veya kayıt şartı varsa önceden doğrulaması gerekiyor.",
    checklist: ["Yeni etkinlik tarihini resmî duyurudan kontrol edin", "Yaş ve kayıt şartlarını önceden öğrenin", "Açık hava programı için su ve uygun kıyafet hazırlayın", "Takım oyunlarında görevli güvenlik yönlendirmelerine uyun"],
    faq: [["Gençlik ve spor festivali nerede yapıldı?", "Program Kaman ilçe meydanında, farklı etkinlik alanlarının bir araya getirildiği açık hava düzeninde gerçekleştirildi."], ["Festivalde hangi faaliyetler vardı?", "Hareketli oyunlar, takım sporları, katılıma açık aktiviteler ve müzik programı duyurulan başlıklar arasındaydı."]],
  },
  40: {
    keyword: "Yoncagül Yılmaz",
    summary: "Yoncagül Yılmaz, Ferdi Türkiye Boks Şampiyonası kadınlar 70 kilogram kategorisinde birinci olarak altın madalya kazandı ve Kırşehir'e ulusal bir şampiyonluk derecesi getirdi.",
    context: "Türkiye şampiyonalarında birincilik, sporcunun yalnızca final karşılaşmasını değil turnuva boyunca karşılaştığı farklı rakipleri başarıyla geçmesini gerektiriyor. Bu sonuç, milli sporcunun hazırlık süreci ile teknik ekibin çalışmalarının güncel karşılığını gösteriyor. Kırşehir'de bireysel sporlarla ilgilenen gençler açısından da yerel imkânlardan ulusal kürsüye uzanan görünür bir örnek oluştu.",
    verify: "Haber, açıklanan kategori ve şampiyona sonucuna dayanıyor. Karşılaşma çizelgesi, yeni kamp programı ve uluslararası görevlendirmeler için sporcunun bağlı bulunduğu federasyon ile resmî spor kurumlarının duyuruları esas alınmalı.",
    checklist: ["Branş: kadınlar boks", "Kategori: 70 kilogram", "Derece: Türkiye şampiyonluğu", "Yeni müsabaka takvimi için federasyon duyurularını izleyin"],
    faq: [["Yoncagül Yılmaz hangi kategoride şampiyon oldu?", "Milli sporcu Ferdi Türkiye Boks Şampiyonası'nda kadınlar 70 kilogram kategorisini birinci tamamladı."], ["Elde edilen derece nedir?", "Yılmaz şampiyonayı altın madalyayla tamamlayarak Türkiye şampiyonu oldu."]],
  },
  29: {
    keyword: "hafta sonu sağanak",
    summary: "Hafta sonu sağanak beklentisi Kırşehir için 29 ve 30 Ağustos 2026 tahminlerinde öne çıkıyor; yeni haftada yağışın azalması ve sıcaklığın çarşamba günü 30 dereceye ulaşması bekleniyor.",
    context: "Gök gürültülü yağışlarda kent genelinde aynı anda ve aynı şiddette yağmur görülmeyebilir. Kısa mesafede değişen yağış, sürücüler için görüş azalması ve kaygan zemin riski oluşturabilir. Kırşehir kırsalında çalışan üreticiler ile açık hava planı yapanların saatlik tahmin ve radar görüntüsünü programdan hemen önce yeniden kontrol etmesi yararlı olur.",
    verify: "Beş günlük değerler bir tahmindir ve yeni ölçümlerle değişebilir. Uyarı seviyesi, yağış saati ve rüzgâr bilgisi için Meteoroloji Genel Müdürlüğünün güncel verileri esas alınmalı; yıldırım riski bulunan sırada açık ve yüksek alanlardan uzak durulmalıdır.",
    checklist: ["29-30 Ağustos için saatlik tahmini kontrol edin", "Araç kullanırken takip mesafesini artırın", "Açık hava etkinlikleri için kapalı alan alternatifi hazırlayın", "Yeni hafta sıcaklık artışına karşı su tüketimini ihmal etmeyin"],
    faq: [["Hafta sonu sağanak hangi günlerde bekleniyor?", "Mevcut tahminde 29 Ağustos Cumartesi ve 30 Ağustos Pazar günü gök gürültülü sağanak ihtimali bulunuyor."], ["Kırşehir'de sıcaklık ne zaman artacak?", "Tahmine göre yağış yeni haftada azalacak ve en yüksek sıcaklık 2 Eylül Çarşamba günü 30 dereceye yaklaşacak."]],
  },
  27: {
    keyword: "67,8 milyon liralık tarımsal destek",
    summary: "67,8 milyon liralık tarımsal destek, Kırşehir'deki üreticiler için kırsal kalkınma yatırımları ile yem bitkilerinde planlı üretim olmak üzere iki ana ödeme kaleminden oluşuyor.",
    context: "Toplam tutarın 64 milyon 920 bin 117 liralık bölümü kırsal kalkınma yatırımlarına, 2 milyon 873 bin 855 liralık bölümü ise yem bitkileri planlı üretim desteğine ayrıldı. Bu dağılım, açıklanan kaynağın büyük kısmının yatırım başlığında toplandığını gösteriyor. Ancak toplam il tutarı, her çiftçinin aynı ödemeyi alacağı anlamına gelmiyor; hak ediş proje ve başvuru koşullarına göre belirleniyor.",
    verify: "Üreticilerin ödeme veya başvuru bilgisi için kişisel banka mesajları yerine e-Devlet, Tarım ve Orman Bakanlığı ile Kırşehir İl Tarım ve Orman Müdürlüğünün resmî kanallarını kullanması gerekiyor. Tarih ve hak ediş ayrıntıları program bazında değişebilir.",
    checklist: ["Destek programının adını doğrulayın", "Başvuru ve hak ediş durumunu resmî sistemden kontrol edin", "Banka hesabı ve kimlik bilgilerini bilinmeyen kişilerle paylaşmayın", "Ödeme takvimi için il müdürlüğü duyurularını izleyin"],
    faq: [["67,8 milyon liralık tarımsal destek hangi kalemlerden oluşuyor?", "Toplam; kırsal kalkınma yatırım desteği ile yem bitkileri için planlı üretim desteğinin birleşiminden oluşuyor."], ["Her üretici aynı tutarı mı alacak?", "Hayır. Bireysel ödeme, ilgili programdaki uygunluk ve hak ediş koşullarına göre değişir."]],
  },
  26: {
    keyword: "tarım ekipleri",
    summary: "Tarım ekipleri, Kırşehir genelindeki Cuma Buluşmaları kapsamında üreticilerle bir araya gelerek yeni destekleme modeli, üretim planlaması, TARSİM ve kırsal kalkınma başlıklarını görüştü.",
    context: "Saha buluşmalarının önemi, tek yönlü bilgilendirmenin ötesinde üreticinin yaşadığı sorunun bulunduğu yerde dinlenmesinden geliyor. İlçe, köy, ürün deseni ve sulama imkânı değiştikçe çiftçinin ihtiyacı da farklılaşıyor. Doğrudan görüşmeler; uygulamada anlaşılmayan şartların belirlenmesi, sigorta farkındalığının artırılması ve yeni destek modeline ilişkin soruların kayda alınması için kullanılabilir.",
    verify: "Görüşmede aktarılan genel bilgiler her üretici için otomatik hak sahipliği oluşturmaz. Başvuru şartları, tarih, ürün ve kayıt durumu ilgili mevzuat ile resmî sistem üzerinden doğrulanmalı. Kırşehir İl Tarım ve Orman Müdürlüğünün duyuruları güncel başvuru bilgisi için temel kaynak olmalı.",
    checklist: ["ÇKS ve üretim kayıtlarınızın güncelliğini kontrol edin", "TARSİM kapsamını ürün ve risk bazında inceleyin", "Destek başvuru tarihlerini yazılı olarak not edin", "Sahada ilettiğiniz talebin ilgili birimini ve takip yolunu öğrenin"],
    faq: [["Tarım ekipleri üreticilere hangi konuları anlattı?", "Üretim planlaması, destekleme modeli, TARSİM ve kırsal kalkınma yatırımları görüşülen ana başlıklar oldu."], ["Cuma Buluşmaları başvuru yerine geçer mi?", "Hayır. Buluşmalar bilgilendirme ve geri bildirim amacı taşır; destek için resmî başvuru koşullarının ayrıca yerine getirilmesi gerekir."]],
  },
  20: {
    keyword: "Sude Nur Aslan",
    summary: "Sude Nur Aslan, İtalya'nın Taranto kentindeki 20. Akdeniz Oyunları kadınlar boks 75 kilogram kategorisinde üçüncü olarak bronz madalya kazandı.",
    context: "Uluslararası çok sporlu organizasyonlarda kürsüye çıkmak, farklı ülkelerden sporcularla aynı turnuva düzeninde mücadele etmeyi gerektiriyor. Aslan'ın derecesi Türkiye adına kazanılan bir madalya olmasının yanında, öğrencisi olduğu Kırşehir Ahi Evran Üniversitesinin spor eğitimi görünürlüğünü de artırdı. Genç sporcu daha önceki dünya şampiyonluğu derecesinin ardından kariyerine farklı bir uluslararası kürsü ekledi.",
    verify: "Haber, açıklanan müsabaka tarihi, kategori ve derece bilgileriyle sınırlı. Yeni turnuva programı, milli takım kampı ve resmî sonuç cetveli için ilgili federasyon ile organizasyon kanallarının güncel duyuruları esas alınmalı.",
    checklist: ["Organizasyon: 20. Akdeniz Oyunları", "Yer: Taranto, İtalya", "Branş ve kategori: kadınlar boks 75 kilogram", "Derece: bronz madalya"],
    faq: [["Sude Nur Aslan hangi kategoride madalya kazandı?", "Aslan kadınlar boks 75 kilogram kategorisinde mücadele ederek üçüncü oldu."], ["Akdeniz Oyunları derecesi neydi?", "Kırşehir Ahi Evran Üniversitesi öğrencisi organizasyonu bronz madalyayla tamamladı."]],
  },
};

const apiBase = process.env.ARTICLE_API_BASE?.replace(/\/$/, "") || "https://www.kamanilan.com/api/v1";
const token = process.env.ARTICLE_ADMIN_TOKEN?.trim();
const apply = process.argv.includes("--apply");
if (!token) throw new Error("ARTICLE_ADMIN_TOKEN is required");

const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
const stripManagedParts = (html: string) => html
  .replace(/<section data-seo-part="lead">[\s\S]*?<\/section>/gi, "")
  .replace(/<section data-seo-part="tail">[\s\S]*?<\/section>/gi, "")
  .trim();

function buildContent(article: Article, item: Improvement) {
  const base = stripManagedParts(article.content ?? "");
  const lead = `<section data-seo-part="lead"><p><strong>${item.keyword}</strong> için 2026 güncel özeti: ${item.summary}</p></section>`;
  const checklist = item.checklist.map((entry) => `<li>${entry}</li>`).join("");
  const faq = item.faq.map(([question, answer]) => `<h3>${question}</h3><p>${answer}</p>`).join("");
  const tail = `<section data-seo-part="tail"><h2>Yerel bağlam ve neden önemli?</h2><p>${item.context}</p><h2>Bilgiyi nasıl doğrulamalı?</h2><p>${item.verify}</p><h2>Okurlar için kısa kontrol listesi</h2><ul>${checklist}</ul><p>${item.keyword} hakkındaki yeni gelişmeler için <a href="/haberler">Kaman ve Kırşehir haberlerini</a> izleyebilir, bölgedeki güncel duyuru ve ihtiyaçlar için <a href="/ilanlar">Kaman İlan ilan sayfasını</a> inceleyebilirsiniz.</p><h2>Sıkça sorulan sorular</h2>${faq}<p>Kaman İlan Haber Merkezi bu içeriği kamuya açıklanan olguları temel alarak bağımsız ve özgün biçimde genişletti. Kaynak yayının cümleleri, fotoğrafları veya reklam metinleri kullanılmadı.</p></section>`;
  return `${lead}${base}${tail}`;
}

const listResponse = await fetch(`${apiBase}/admin/articles?limit=200&sort=display_order&order=asc`, { headers });
if (!listResponse.ok) throw new Error(`article list failed: ${listResponse.status}`);
const articles = await listResponse.json() as Article[];
const articleById = new Map(articles.map((article) => [article.id, article]));
const prepared = Object.entries(improvements).map(([rawId, item]) => {
  const id = Number(rawId);
  const article = articleById.get(id);
  if (!article) throw new Error(`article ${id} not found`);
  const title = item.title ?? article.title;
  const content = buildContent(article, item);
  const metaTitle = `${item.keyword} | Kaman İlan Haber`;
  const score = scoreArticleSeoQuality({
    title,
    excerpt: article.excerpt,
    content,
    meta_title: metaTitle,
    meta_description: article.meta_description,
    image_url: article.cover_url ?? article.cover_image_url,
  });
  return { article, item, title, content, metaTitle, score };
});

if (prepared.length !== articles.length) {
  throw new Error(`coverage mismatch: prepared=${prepared.length}, live=${articles.length}`);
}
for (const row of prepared) {
  console.log(`${row.article.id}\t${row.score.score}\t${row.score.gate_passed ? "PASS" : "FAIL"}\t${row.score.word_count}\t${row.title}`);
  if (!row.score.gate_passed || row.score.score < 95) {
    const failed = Object.entries(row.score.checks).filter(([, ok]) => !ok).map(([code]) => code).join(",");
    throw new Error(`article ${row.article.id} quality failed: score=${row.score.score}, checks=${failed}`);
  }
}

if (apply) {
  for (const row of prepared) {
    const response = await fetch(`${apiBase}/admin/articles/${row.article.id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({
        title: row.title,
        content: row.content,
        meta_title: row.metaTitle,
        meta_description: row.article.meta_description,
        reading_time: Math.max(2, Math.ceil(row.score.word_count / 200)),
      }),
    });
    if (!response.ok) throw new Error(`article ${row.article.id} update failed: ${response.status}`);
  }
  console.log(`updated=${prepared.map((row) => row.article.id).join(",")}`);
}
