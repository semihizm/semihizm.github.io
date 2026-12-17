$(function () {
  // Açık ve toplam not sayısını yeniden hesaplar
  function say() {
    const toplam = $('#liste li').length;
    const biten = $('#liste li.bitti').length;
    $('#toplamNot').text(toplam);
    $('#kalan').text(toplam - biten);
  }

  // Form gönderilince yeni not eklenir
  $('#form').on('submit', function (olay) {
    olay.preventDefault();
    const metin = $('#yeni').val().trim();
    if (metin === '') {
      $('#uyari').slideDown(200).delay(1500).slideUp(200);
      return;
    }

    const satir = $('<li></li>');
    satir.append($('<span class="metin"></span>').text(metin));
    satir.append('<button type="button" class="sil">Sil</button>');
    satir.hide().appendTo('#liste').slideDown(200);

    $('#yeni').val('').focus();
    say();
  });

  // Nota tıklanınca tamamlandı işareti açılıp kapanır
  $('#liste').on('click', '.metin', function () {
    $(this).closest('li').toggleClass('bitti');
    say();
  });

  // Sil düğmesine tıklanınca not kayarak silinir
  $('#liste').on('click', '.sil', function () {
    $(this).closest('li').slideUp(200, function () {
      $(this).remove();
      say();
    });
  });
});