$(function () {
  // Sepet bilgisi burada tutulur
  let adet = 0;
  let toplam = 0;

  // Sepet bilgisini sayfada gösterir
  function guncelle() {
    $('#adet').text(adet);
    $('#toplam').text(toplam);
  }

  // Her "Sepete Ekle" düğmesine tıklama olayı bağlanır
  $('.ekle').on('click', function () {
    const kart = $(this).closest('.kart');
    kart.addClass('secili');
    adet++;
    toplam += kart.data('fiyat');
    guncelle();
  });

  // "Temizle" düğmesi sepeti sıfırlar
  $('#temizle').on('click', function () {
    adet = 0;
    toplam = 0;
    $('.kart').removeClass('secili');
    guncelle();
  });
});