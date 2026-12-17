$(function () {
  $('#uyeForm').on('submit', function (e) {
    e.preventDefault();

    // Önceki hata işaretlerini ve mesajları temizle
    $('input').removeClass('hatali');
    $('#uyari').hide().empty();
    $('#basari').hide().empty();

    const hatalar = [];

    const ad = $('#ad').val().trim();
    const soyad = $('#soyad').val().trim();
    const tc = $('#tc').val().trim();
    const gun = parseInt($('#gun').val(), 10);
    const ay = parseInt($('#ay').val(), 10);
    const yil = parseInt($('#yil').val(), 10);

    // 1. Ad kontrolü (en az 3 harf)
    if (ad.replace(/\s+/g, '').length < 3 || !/^[a-zA-ZçÇğĞıİöÖşŞüÜ\s]+$/.test(ad)) {
      hatalar.push('Ad alanı en az 3 harften oluşmalıdır.');
      $('#ad').addClass('hatali');
    }

    // 2. Soyad kontrolü (en az 3 harf)
    if (soyad.replace(/\s+/g, '').length < 3 || !/^[a-zA-ZçÇğĞıİöÖşŞüÜ\s]+$/.test(soyad)) {
      hatalar.push('Soyad alanı en az 3 harften oluşmalıdır.');
      $('#soyad').addClass('hatali');
    }

    // 3. TC Kimlik No kontrolü (11 rakam ve çift hane ile bitmeli)
    if (!/^\d{11}$/.test(tc)) {
      hatalar.push('TC Kimlik Numarası 11 haneli rakam olmalıdır.');
      $('#tc').addClass('hatali');
    } else {
      const sonHane = parseInt(tc[10], 10);
      if (sonHane % 2 !== 0) {
        hatalar.push('TC Kimlik Numarası çift rakam ile bitmelidir.');
        $('#tc').addClass('hatali');
      }
    }

    // 4. Doğum tarihi ve 18 yaş kontrolü
    const dogumTarihi = new Date(yil, ay - 1, gun);
    const gecerliTarihMi =
      !isNaN(gun) &&
      !isNaN(ay) &&
      !isNaN(yil) &&
      yil >= 1900 &&
      dogumTarihi.getFullYear() === yil &&
      dogumTarihi.getMonth() === ay - 1 &&
      dogumTarihi.getDate() === gun;

    if (!gecerliTarihMi) {
      hatalar.push('Lütfen geçerli bir doğum tarihi (Gün, Ay, Yıl) girin.');
      $('#gun, #ay, #yil').addClass('hatali');
    } else {
      const bugun = new Date();
      let yas = bugun.getFullYear() - yil;
      const ayFarki = (bugun.getMonth() + 1) - ay;

      if (ayFarki < 0 || (ayFarki === 0 && bugun.getDate() < gun)) {
        yas--;
      }

      if (yas < 18) {
        hatalar.push('18 yaşından küçükler üye olamaz.');
        $('#gun, #ay, #yil').addClass('hatali');
      }
    }

    // Hata varsa uyarı kutusunu göster, yoksa üyeliği onayla
    if (hatalar.length > 0) {
      const liste = $('<ul></ul>');
      hatalar.forEach(function (hata) {
        liste.append($('<li></li>').text(hata));
      });
      $('#uyari').append(liste).slideDown(200);
    } else {
      $('#basari')
        .text('Tebrikler ' + ad + ' ' + soyad + ', üyelik kaydınız başarıyla alındı!')
        .slideDown(200);
      $('#uyeForm')[0].reset();
    }
  });
});