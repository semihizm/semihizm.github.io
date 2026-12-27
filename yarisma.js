let sorular = [
  {
    "soru": "Sayfaya davranış kazandıran dil hangisidir?",
    "siklar": ["HTML", "CSS", "JavaScript", "SQL"],
    "dogru": "JavaScript"
  },
  {
    "soru": "Sayfanın yapısını (başlık, liste, düğme) oluşturan dil hangisidir?",
    "siklar": ["CSS", "JavaScript", "jQuery", "HTML"],
    "dogru": "HTML"
  },
  {
    "soru": "Renk, boyut ve yerleşimi belirleyen dil hangisidir?",
    "siklar": ["HTML", "CSS", "JavaScript", "Bootstrap"],
    "dogru": "CSS"
  },
  {
    "soru": "Telefonda sayfanın cihazın gerçek genişliğiyle çizilmesi için hangi etiket gerekir?",
    "siklar": ["title etiketi", "link etiketi", "viewport meta etiketi", "script etiketi"],
    "dogru": "viewport meta etiketi"
  },
  {
    "soru": "Bootstrap'te 768 piksel ve üstü ekranlar için hangi önek kullanılır?",
    "siklar": ["sm", "md", "lg", "xl"],
    "dogru": "md"
  },
  {
    "soru": "Ekran genişliği en az 600 piksel olduğunda çalışan CSS koşulu hangisidir?",
    "siklar": ["@media (max-width: 600px)", "@media (min-width: 600px)", "@screen (600px)", "@width (600px)"],
    "dogru": "@media (min-width: 600px)"
  },
  {
    "soru": "jQuery ile id değeri adet olan elemanı seçen komut hangisidir?",
    "siklar": ["$('.adet')", "$('adet')", "$('#adet')", "$('@adet')"],
    "dogru": "$('#adet')"
  },
  {
    "soru": "jQuery'de bir elemanın yazısını değiştiren komut hangisidir?",
    "siklar": [".size()", ".move()", ".paint()", ".text()"],
    "dogru": ".text()"
  },
  {
    "soru": "Tıklama gibi bir olayı elemana bağlayan jQuery komutu hangisidir?",
    "siklar": [".at()", ".on()", ".go()", ".run()"],
    "dogru": ".on()"
  },
  {
    "soru": "Sonradan eklenen elemanlarda olayın çalışması için hangi yöntem kullanılır?",
    "siklar": ["Zincirleme", "Döngü", "Olay delegasyonu", "Yorum satırı"],
    "dogru": "Olay delegasyonu"
  }
];

// Açılış ekranında seçilen ayarlar
const ayar = { karistir: false, sure: 0, kaydet: true };

let sira = 0;
let puan = 0;
let kalan = 0;
let sayac = null;

// .txt içeriğini soru dizisine çevirir
function metindenSoruCoz(metin) {
  const bloklar = metin.trim().split(/\r?\n\s*\r?\n/);
  const yeniSorular = [];

  bloklar.forEach(function (blok) {
    const satirlar = blok.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    if (satirlar.length < 3) return;

    const soruMetni = satirlar[0];
    const siklar = [];
    let dogru = null;

    for (let i = 1; i < satirlar.length; i++) {
      let sik = satirlar[i];
      if (sik.startsWith('*')) {
        sik = sik.slice(1).trim();
        dogru = sik;
      }
      siklar.push(sik);
    }

    if (dogru !== null) {
      yeniSorular.push({ soru: soruMetni, siklar: siklar, dogru: dogru });
    }
  });

  return yeniSorular;
}

// Geçerli soruyu ve şıklarını sayfaya yazar
function soruGoster() {
  const s = sorular[sira];
  $('#no').text(sira + 1);
  $('#toplam').text(sorular.length);
  $('#soru').text(s.soru);
  $('#sonraki').hide();
  $('#siklar').empty();

  let siklar = s.siklar;
  if (ayar.karistir) {
    siklar = karistir(siklar);
  }

  siklar.forEach(function (metin) {
    $('<button type="button" class="sik"></button>').text(metin).appendTo('#siklar');
  });

  sureBaslat();
}

// Süre sınırı seçildiyse geri sayımı başlatır
function sureBaslat() {
  sureDurdur();
  if (ayar.sure === 0) {
    $('#sureKutu').hide();
    return;
  }
  kalan = ayar.sure;
  $('#sure').text(kalan).removeClass('az');
  $('#sureKutu').show();
  sayac = setInterval(function () {
    kalan--;
    $('#sure').text(kalan).toggleClass('az', kalan <= 5);
    if (kalan === 0) {
      cevapla(null);
    }
  }, 1000);
}

// Çalışan geri sayımı durdurur
function sureDurdur() {
  clearInterval(sayac);
}

// Şıkları rastgele sıraya dizilmiş yeni bir dizi olarak döndürür
function karistir(dizi) {
  const kopya = dizi.slice();
  for (let i = kopya.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const gecici = kopya[i];
    kopya[i] = kopya[j];
    kopya[j] = gecici;
  }
  return kopya;
}

// Ekrandaki şıklar arasından yazısı eşleşeni bulur
function sikBul(metin) {
  return $('.sik').filter(function () {
    return $(this).text() === metin;
  });
}

// Cevabı denetler
function cevapla(secilen) {
  sureDurdur();
  const s = sorular[sira];
  $('.sik').prop('disabled', true);
  sikBul(s.dogru).addClass('dogru');
  if (secilen === s.dogru) {
    puan++;
    $('#puan').text(puan);
  } else {
    sikBul(secilen).addClass('yanlis');
  }
  $('#ilerleme').animate({ width: ((sira + 1) / sorular.length * 100) + '%' }, 300);
  $('#sonraki').text(sira === sorular.length - 1 ? 'Sonucu Gör' : 'Sonraki Soru').fadeIn(200);
}

// Kayıtlı en yüksek puanı okur, kayıt yoksa null döndürür
function rekorOku() {
  try {
    return JSON.parse(localStorage.getItem('enYuksek'));
  } catch (hata) {
    return null;
  }
}

// Puan rekorsa kaydeder ve sonuç yazısına eklenecek metni döndürür
function rekorKaydet() {
  const eski = rekorOku();
  if (puan > 0 && (eski === null || puan / sorular.length > eski.puan / eski.toplam)) {
    try {
      localStorage.setItem('enYuksek', JSON.stringify({ puan: puan, toplam: sorular.length }));
    } catch (hata) {
      return '';
    }
    return ' Yeni en yüksek puan!';
  }
  return '';
}

// Açılış ekranında kayıtlı en yüksek puanı gösterir
function rekorYaz() {
  const r = rekorOku();
  $('#rekor').text(r === null ? '' : 'En yüksek puan: ' + r.puan + '/' + r.toplam);
}

// Puanı ve ilerlemeyi sıfırlayıp yarışmayı ilk sorudan başlatır
function baslat() {
  sira = 0;
  puan = 0;
  $('#puan').text(puan);
  $('#ilerleme').css('width', 0);
  $('#ayar').hide();
  $('#sonuc').hide();
  $('#oyun').show();
  soruGoster();
}

// Sonuç ekranını gösterir
function bitir() {
  const oran = puan / sorular.length;
  let mesaj = 'Konuları tekrar etmenizi öneririz.';
  if (oran >= 0.8) {
    mesaj = 'Harika, konuyu çok iyi biliyorsunuz.';
  } else if (oran >= 0.5) {
    mesaj = 'İyi, birkaç konuyu tekrar edin.';
  }
  let rekor = '';
  if (ayar.kaydet) {
    rekor = rekorKaydet();
  }
  $('#sonucYazi').text(puan + '/' + sorular.length + ' doğru. ' + mesaj + rekor);
  $('#oyun').fadeOut(200, function () {
    $('#sonuc').fadeIn(200);
  });
}

$(function () {
  // Dışarıdan .txt dosyası seçilince soruları yükler
  $('#dosyaSec').on('change', function (e) {
    const dosya = e.target.files[0];
    if (!dosya) return;

    const okuyucu = new FileReader();
    okuyucu.onload = function (olay) {
      const yuklenen = metindenSoruCoz(olay.target.result);
      if (yuklenen.length === 0) {
        $('#dosyaDurum')
          .addClass('hata')
          .text('Geçerli soru bulunamadı. Doğru şıkkın başına * koyduğunuzdan emin olun.');
        return;
      }
      sorular = yuklenen;
      $('#dosyaDurum')
        .removeClass('hata')
        .text(sorular.length + ' soru dosyadan yüklendi.');
    };
    okuyucu.readAsText(dosya, 'UTF-8');
  });

  // Başla düğmesi ayarları okuyup yarışmayı başlatır
  $('#basla').on('click', function () {
    ayar.karistir = $('#karistir').prop('checked');
    ayar.sure = Number($('#sureSecim').val());
    ayar.kaydet = $('#kaydet').prop('checked');
    baslat();
  });

  // Şıklardan birine tıklanınca cevap denetlenir
  $('#siklar').on('click', '.sik', function () {
    cevapla($(this).text());
  });

  // Sonraki soruya geçilir, son soruda sonuç gösterilir
  $('#sonraki').on('click', function () {
    if (sira < sorular.length - 1) {
      sira++;
      soruGoster();
    } else {
      bitir();
    }
  });

  // Yeniden Başla düğmesi açılış ekranına döner
  $('#yeniden').on('click', function () {
    $('#sonuc').hide();
    rekorYaz();
    $('#ayar').fadeIn(200);
  });

  rekorYaz();
});
