document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initCounters();
    initDutyModals();
    initFermuarSimulation();
    initQuiz();
    initWall();
});

/* =========================================
   1. AÇIK / KOYU TEMA (localStorage)
   ========================================= */
function initTheme() {
    const htmlEl = document.documentElement;
    const toggleBtn = document.getElementById("themeToggle");
    const themeIcon = document.getElementById("themeIcon");
    const themeText = document.getElementById("themeText");

    const savedTheme = localStorage.getItem("paramedik_theme") || "dark";
    applyTheme(savedTheme);

    toggleBtn.addEventListener("click", () => {
        const nextTheme = htmlEl.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
        applyTheme(nextTheme);
        localStorage.setItem("paramedik_theme", nextTheme);
    });

    function applyTheme(theme) {
        htmlEl.setAttribute("data-bs-theme", theme);
        if (theme === "dark") {
            themeIcon.className = "bi bi-sun-fill me-1";
            themeText.textContent = "Açık Tema";
        } else {
            themeIcon.className = "bi bi-moon-stars-fill me-1";
            themeText.textContent = "Koyu Tema";
        }
    }
}

/* =========================================
   2. SCROLL İSTATİSTİK SAYAÇLARI
   ========================================= */
function initCounters() {
    const counters = document.querySelectorAll(".counter");
    let started = false;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting && !started) {
                started = true;
                counters.forEach((counter) => animateCounter(counter));
            }
        });
    }, { threshold: 0.4 });

    const statsSection = document.getElementById("istatistikler");
    if (statsSection) observer.observe(statsSection);

    function animateCounter(el) {
        const target = parseInt(el.dataset.target, 10);
        const suffix = el.dataset.suffix || "";
        const duration = 1200;
        const startTime = performance.now();

        function update(now) {
            const progress = Math.min((now - startTime) / duration, 1);
            const current = Math.floor(progress * target);
            el.textContent = current + suffix;
            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                el.textContent = target + suffix;
            }
        }
        requestAnimationFrame(update);
    }
}

/* =========================================
   3. GÖREV KARTLARI & BOOTSTRAP MODAL
   ========================================= */
function initDutyModals() {
    const dutiesData = [
        {
            title: "İleri Yaşam Desteği",
            desc: "Paramedikler, kalp veya solunum durması yaşayan hastalara olay yerinde saniyeler içinde profesyonel müdahale yapar.",
            items: [
                "Temel ve ileri kardiyak yaşam desteği (CPR)",
                "EKG çekimi ve ritim analizi",
                "Defibrilasyon (elektroşok) uygulaması",
                "Damar yolu açma ve acil ilaç uygulamaları"
            ]
        },
        {
            title: "Travma Yönetimi",
            desc: "Trafik kazası, yüksekten düşme ve iş kazalarında ikincil yaralanmaları önleyerek hastayı stabilize eder.",
            items: [
                "Kanama kontrolü ve şok yönetimi",
                "Boyunluk ve sırt tahtası ile omurga sabitleme",
                "Kırık ve çıkıklarda atel uygulaması",
                "Hava yolu açıklığının korunması"
            ]
        },
        {
            title: "Olay Yeri Triyajı",
            desc: "Afetlerde ve çoklu yaralanmalı kazalarda tıbbi öncelik sırasını belirleyerek en fazla hayatın kurtarılmasını sağlar.",
            items: [
                "Olay yeri güvenliğinin değerlendirilmesi",
                "Yaralıların aciliyet kodlarına göre sınıflandırılması",
                "Komuta Kontrol Merkezi ile koordinasyon",
                "Destek ekiplerin doğru yönlendirilmesi"
            ]
        },
        {
            title: "Güvenli Nakil ve Teslim",
            desc: "Ambulans içinde monitörizasyon eşliğinde hastayı en uygun donanıma sahip hastaneye ulaştırır.",
            items: [
                "Yol boyunca nabız, tansiyon ve oksijen takibi",
                "Hastane acil servisine ön bilgilendirme",
                "Vaka kayıtlarının eksiksiz tutulması",
                "Acil servis ekibine düzenli hasta devri"
            ]
        }
    ];

    const modalEl = document.getElementById("dutyModal");
    const dutyModal = new bootstrap.Modal(modalEl);
    const modalTitle = document.getElementById("dutyModalTitle");
    const modalDesc = document.getElementById("dutyModalDesc");
    const modalList = document.getElementById("dutyModalList");

    document.querySelectorAll(".duty-card").forEach((card) => {
        card.addEventListener("click", () => {
            const index = parseInt(card.dataset.duty, 10);
            const data = dutiesData[index];
            modalTitle.textContent = data.title;
            modalDesc.textContent = data.desc;
            modalList.innerHTML = "";

            data.items.forEach((item) => {
                const li = document.createElement("li");
                li.className = "list-group-item px-0";
                li.innerHTML = `<i class="bi bi-check-circle-fill text-danger me-2"></i>${item}`;
                modalList.appendChild(li);
            });

            dutyModal.show();
        });
    });
}

/* =========================================
   4. FERMUAR SİSTEMİ SİMÜLASYONU
   ========================================= */
function initFermuarSimulation() {
    const road = document.getElementById("roadContainer");
    const btnStart = document.getElementById("btnFermuar");
    const btnReset = document.getElementById("btnResetFermuar");
    const statusBox = document.getElementById("fermuarStatus");

    btnStart.addEventListener("click", () => {
        road.classList.add("fermuar-active");
        statusBox.className = "alert alert-success py-2 px-3 small mb-3";
        statusBox.textContent = "Durum: Yaşam koridoru açıldı! Ambulans hızla vakaya ulaşıyor.";
    });

    btnReset.addEventListener("click", () => {
        road.classList.remove("fermuar-active");
        statusBox.className = "alert alert-secondary py-2 px-3 small mb-3";
        statusBox.textContent = "Durum: Trafik yoğun, ambulans geçiş için koridor bekliyor.";
    });
}

/* =========================================
   5. 5 SORULUK 112 FARKINDALIK TESTİ
   ========================================= */
function initQuiz() {
    const questions = [
        {
            q: "Dünya Paramedikler Günü her yıl hangi tarihte kutlanır?",
            options: ["14 Mart", "22 Aralık", "12 Mayıs", "29 Ekim"],
            answer: 1,
            info: "22 Aralık, paramedik mesleğinin toplumdaki önemini vurgulamak amacıyla Dünya Paramedikler Günü olarak kutlanır."
        },
        {
            q: "İki şeritli yolda ambulans sireni duyulduğunda Fermuar Sistemi nasıl uygulanır?",
            options: [
                "Tüm araçlar sağ şeride geçer",
                "Araçlar olduğu yerde durur",
                "Sol şerittekiler sola, sağ şerittekiler sağa yanaşır",
                "Hızlanıp ambulansın önünden gidilir"
            ],
            answer: 2,
            info: "Sol şeritteki araçlar sola, sağ şeritteki araçlar sağa yanaşarak ortada güvenli koridor açar."
        },
        {
            q: "112 Acil Çağrı Merkezi arandığında ilk olarak ne yapılmalıdır?",
            options: [
                "Sakin kalıp açık adres ve vaka bilgisini net vermek",
                "Sadece 'çabuk gelin' deyip telefonu kapatmak",
                "Konum vermeden hastaneye doğru yola çıkmak",
                "Aynı anda 5 farklı kişiye aratmak"
            ],
            answer: 0,
            info: "Açık adres, hasta sayısı ve genel durum bilgisi ekibin doğru ve hızlı ulaşması için kritiktir."
        },
        {
            q: "Trafik kazası geçirmiş ve bilinci kapalı bir yaralıya ilk yaklaşım nasıl olmalıdır?",
            options: [
                "Hemen araçtan çıkarıp su içirmek",
                "Güvenlik tehlikesi yoksa hareket ettirmeden 112'yi aramak",
                "Başını yastıkla yükseltmek",
                "Kendi aracımızla hastaneye götürmek"
            ],
            answer: 1,
            info: "Omurga yaralanması riski nedeniyle yangın/patlama gibi acil tehlike yoksa yaralı hareket ettirilmemelidir."
        },
        {
            q: "112 hattını gereksiz yere meşgul etmek hangi sonuca yol açar?",
            options: [
                "Hiçbir etkisi olmaz",
                "Sadece telefon faturasını artırır",
                "Gerçek acil vakalara ulaşımı geciktirerek hayati risk oluşturur",
                "Hatların test edilmesini sağlar"
            ],
            answer: 2,
            info: "Asılsız çağrılar gerçek acil durumdaki hastaların saniyeler kaybetmesine neden olur."
        }
    ];

    let current = 0;
    let score = 0;

    const quizArea = document.getElementById("quizArea");
    const quizResult = document.getElementById("quizResult");
    const quizProgress = document.getElementById("quizProgress");
    const quizLiveScore = document.getElementById("quizLiveScore");
    const quizQuestion = document.getElementById("quizQuestion");
    const quizOptions = document.getElementById("quizOptions");
    const quizFeedback = document.getElementById("quizFeedback");
    const btnNext = document.getElementById("btnNextQuestion");
    const quizScoreText = document.getElementById("quizScoreText");
    const btnRestart = document.getElementById("btnRestartQuiz");

    function renderQuestion() {
        const item = questions[current];
        quizProgress.textContent = `Soru ${current + 1} / ${questions.length}`;
        quizLiveScore.textContent = `Puan: ${score}`;
        quizQuestion.textContent = item.q;
        quizOptions.innerHTML = "";
        quizFeedback.classList.add("d-none");
        btnNext.classList.add("d-none");

        item.options.forEach((opt, idx) => {
            const btn = document.createElement("button");
            btn.className = "btn btn-outline-secondary text-start py-2 px-3";
            btn.textContent = opt;
            btn.addEventListener("click", () => handleAnswer(idx, btn));
            quizOptions.appendChild(btn);
        });
    }

    function handleAnswer(selectedIdx, clickedBtn) {
        const item = questions[current];
        const allBtns = quizOptions.querySelectorAll("button");
        allBtns.forEach((b) => (b.disabled = true));

        if (selectedIdx === item.answer) {
            score++;
            clickedBtn.className = "btn btn-success text-start py-2 px-3";
            quizFeedback.className = "alert alert-success small mb-3";
            quizFeedback.textContent = `Doğru! ${item.info}`;
        } else {
            clickedBtn.className = "btn btn-danger text-start py-2 px-3";
            allBtns[item.answer].className = "btn btn-success text-start py-2 px-3";
            quizFeedback.className = "alert alert-danger small mb-3";
            quizFeedback.textContent = `Yanlış. ${item.info}`;
        }

        quizLiveScore.textContent = `Puan: ${score}`;
        btnNext.textContent = current === questions.length - 1 ? "Sonucu Gör" : "Sonraki Soru";
        btnNext.classList.remove("d-none");
    }

    btnNext.addEventListener("click", () => {
        current++;
        if (current < questions.length) {
            renderQuestion();
        } else {
            quizArea.classList.add("d-none");
            quizResult.classList.remove("d-none");
            quizScoreText.textContent = `${questions.length} sorudan ${score} tanesini doğru bildin.`;
        }
    });

    btnRestart.addEventListener("click", () => {
        current = 0;
        score = 0;
        quizResult.classList.add("d-none");
        quizArea.classList.remove("d-none");
        renderQuestion();
    });

    renderQuestion();
}

/* =========================================
   6. TEBRİK DUVARI (localStorage)
   ========================================= */
function initWall() {
    const STORAGE_KEY = "paramedik_mesajlar_v1";
    const defaultMessages = [
        {
            name: "Elif K.",
            message: "Gece gündüz demeden her çağrıya koşan tüm paramediklerimize sonsuz teşekkürler!",
            date: "22 Aralık"
        },
        {
            name: "Murat D.",
            message: "Zamanla yarışırken gösterdiğiniz soğukkanlılık ve emeğe minnettarız. Gününüz kutlu olsun.",
            date: "22 Aralık"
        },
        {
            name: "Zeynep A.",
            message: "Trafikte yol verelim, hayata yol verelim. İyi ki varsınız 112 kahramanları!",
            date: "22 Aralık"
        }
    ];

    const form = document.getElementById("wallForm");
    const nameInput = document.getElementById("senderName");
    const msgInput = document.getElementById("senderMessage");
    const container = document.getElementById("wallContainer");

    let messages = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultMessages;

    function renderMessages() {
        container.innerHTML = "";
        messages.forEach((item) => {
            const col = document.createElement("div");
            col.className = "col-md-6";

            const card = document.createElement("div");
            card.className = "card wall-card border-0 shadow-sm h-100 rounded-3";

            const body = document.createElement("div");
            body.className = "card-body";

            const msgP = document.createElement("p");
            msgP.className = "mb-3 small";
            msgP.textContent = item.message;

            const footerDiv = document.createElement("div");
            footerDiv.className = "d-flex justify-content-between align-items-center small text-body-secondary";

            const nameSpan = document.createElement("strong");
            nameSpan.textContent = item.name;

            const dateSpan = document.createElement("span");
            dateSpan.textContent = item.date;

            footerDiv.append(nameSpan, dateSpan);
            body.append(msgP, footerDiv);
            card.appendChild(body);
            col.appendChild(card);
            container.appendChild(col);
        });
    }

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = nameInput.value.trim();
        const message = msgInput.value.trim();
        if (!name || !message) return;

        const today = new Date().toLocaleDateString("tr-TR", {
            day: "numeric",
            month: "long"
        });

        messages.unshift({ name, message, date: today });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
        renderMessages();
        form.reset();
    });

    renderMessages();
}