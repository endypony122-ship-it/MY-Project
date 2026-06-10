// スクロール位置自動復元の無効化（初期演出のバグ防止）
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

// ===================================================
// 共通リサイズ関数：スクロールバー有無によるガタつき（Layout Shift）を防止
// ===================================================
function preventLayoutShift() {
  const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
  if (scrollbarWidth > 0) {
    document.body.style.paddingRight = `${scrollbarWidth}px`;
  } else {
    document.body.style.paddingRight = '0px';
  }
}
window.addEventListener('load', preventLayoutShift);
window.addEventListener('resize', preventLayoutShift);

// ===================================================
// メインDOM制御（読み込み完了後に一括実行）
// ===================================================
window.addEventListener('DOMContentLoaded', () => {

  /* --- オープニング演出 ＆ Web Audio API アルペジオSE --- */
  const startBtn = document.querySelector('#js-start-btn');
  const openingLayer = document.querySelector('#opening-layer');

  if (startBtn && openingLayer) {
    startBtn.addEventListener('click', () => {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioContext();
      const chord = [261.63, 329.63, 392.00, 523.25]; // Cメジャーコード周波数

      chord.forEach((freq, index) => {
        const delay = index * 0.08;
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);

        gainNode.gain.setValueAtTime(0, audioCtx.currentTime + delay);
        gainNode.gain.linearRampToValueAtTime(0.15, audioCtx.currentTime + delay + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + delay + 0.6);

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.start(audioCtx.currentTime + delay);
        oscillator.stop(audioCtx.currentTime + delay + 0.6);
      });

      openingLayer.classList.add('is-faded');
    });
  }

  /* --- Intersection Observer による要素のスクロールインフェード --- */
  const fadeTargets = document.querySelectorAll('.fade-in-target');
  const observerOptions = { root: null, rootMargin: '0px', threshold: 0.1 };

  const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
      } else {
        entry.target.classList.remove('is-visible');
      }
    });
  }, observerOptions);

  fadeTargets.forEach(target => scrollObserver.observe(target));

  /* --- ピアノ単音発音システム（要素クリック連動） --- */
  const pianoKeys = document.querySelectorAll('.piano-key');
  pianoKeys.forEach(key => {
    key.addEventListener('click', () => {
      const frequency = parseFloat(key.dataset.frequency);
      if (!frequency) return;

      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioContext();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);

      gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.5);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.5);
    });
  });

  /* --- 座右の銘アコーディオン ＆ ポップアップ表示 --- */
  const blockquote = document.querySelector('blockquote');
  const meaningBox = document.querySelector('#meaning-popup');
  if (blockquote && meaningBox) {
    blockquote.addEventListener('click', () => {
      blockquote.classList.toggle('is-open');
      meaningBox.textContent = blockquote.dataset.meaning;
      meaningBox.classList.toggle('is-active');
    });
  }

  /* --- レスポンシブ用ハンバーガーメニュー開閉制御 --- */
  const trigger = document.querySelector('#js-menu-trigger');
  const nav = document.querySelector('#js-header-nav');
  const navLinks = document.querySelectorAll('#js-header-nav a');

  if (trigger && nav) {
    trigger.addEventListener('click', () => {
      trigger.classList.toggle('is-open');
      nav.classList.toggle('is-open');
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        trigger.classList.remove('is-open');
        nav.classList.remove('is-open');
      });
    });
  }

  /* --- 問い合わせフォーム：touchedフラグ式高機能リアルタイムバリデーション --- */
  const form = document.querySelector('#js-form');
  const submitBtn = document.querySelector('#js-submit-btn');
  
  if (form && submitBtn) {
    const nameInput = document.querySelector('#name');
    const emailInput = document.querySelector('#email');
    const messageInput = document.querySelector('#message');

    const nameError = document.querySelector('#name-error');
    const emailError = document.querySelector('#email-error');
    const messageError = document.querySelector('#message-error');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function validateForm() {
      let isAllValid = true;

      if (nameInput.value.trim() === "") {
        isAllValid = false;
        if (nameInput.classList.contains('touched')) {
          nameInput.classList.add('is-invalid');
          nameError.textContent = "お名前を入力してください。";
          nameError.classList.add('is-active');
        }
      } else {
        nameInput.classList.remove('is-invalid');
        nameError.classList.remove('is-active');
      }

      const emailValue = emailInput.value.trim();
      if (emailValue === "") {
        isAllValid = false;
        if (emailInput.classList.contains('touched')) {
          emailInput.classList.add('is-invalid');
          emailError.textContent = "メールアドレスを入力してください。";
          emailError.classList.add('is-active');
        }
      } else if (!emailRegex.test(emailValue)) {
        isAllValid = false;
        if (emailInput.classList.contains('touched')) {
          emailInput.classList.add('is-invalid');
          emailError.textContent = "正しいメールアドレスの形式（@ やドット）で入力してください。";
          emailError.classList.add('is-active');
        }
      } else {
        emailInput.classList.remove('is-invalid');
        emailError.classList.remove('is-active');
      }

      if (messageInput.value.trim() === "") {
        isAllValid = false;
        if (messageInput.classList.contains('touched')) {
          messageInput.classList.add('is-invalid');
          messageError.textContent = "メッセージを入力してください。";
          messageError.classList.add('is-active');
        }
      } else {
        messageInput.classList.remove('is-invalid');
        messageError.classList.remove('is-active');
      }

      submitBtn.disabled = !isAllValid;
    }

    validateForm();

    [nameInput, emailInput, messageInput].forEach(input => {
      input.addEventListener('blur', () => {
        input.classList.add('touched');
        validateForm();
      });

      input.addEventListener('input', () => {
        validateForm();
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (submitBtn.disabled) return;

      const name = nameInput.value;
      alert(`ありがとうございます、${name}様！\nメッセージを送信しました。`);
      
      form.reset();
      [nameInput, emailInput, messageInput].forEach(input => {
        input.classList.remove('touched', 'is-invalid');
      });
      validateForm(); 
    });
  }

  /* --- 実績セクション：data属性による動的フィルタリング制御 --- */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const worksCards = document.querySelectorAll('.works-card');

  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      filterButtons.forEach(btn => btn.classList.remove('is-active'));
      button.classList.add('is-active');

      const filterValue = button.dataset.filter;

      worksCards.forEach(card => {
        if (filterValue === 'all' || card.dataset.category === filterValue) {
          card.classList.remove('is-hidden');
        } else {
          card.classList.add('is-hidden');
        }
      });
    });
  });

  /* --- ダークモードクラスのトグルスイッチ --- */
  const darkModeBtn = document.querySelector('#dark-mode-toggle');
  if (darkModeBtn) {
    darkModeBtn.addEventListener('click', () => {    
      document.body.classList.toggle('dark-mode');
    });
  }

  /* --- FAQアコーディオン：scrollHeightによる可変高さアニメーション --- */
  const faqQuestions = document.querySelectorAll('.faq-question');
  faqQuestions.forEach(question => {
    question.addEventListener('click', () => {
      const item = question.parentNode;
      item.classList.toggle('is-open');
      
      const answer = question.nextElementSibling;
      if (item.classList.contains('is-open')) {
        answer.style.maxHeight = answer.scrollHeight + 'px';
      } else {
        answer.style.maxHeight = '0px';
      }
    });
  });

  /* --- 完全ステルス型隠し要素：評価ロジック ＆ 宝箱SE（Web Audio API） --- */
  const secretTrigger = document.querySelector('.secret-trigger');
  const secretStatus = document.querySelector('.secret-status');

  if (secretTrigger && secretStatus) {
    secretTrigger.addEventListener('click', () => {
      
      if (!secretStatus.classList.contains('is-unlocked')) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        const audioCtx = new AudioContext();
        
        // レトロゲーム風宝箱解放の周波数シーケンス（C5 -> E5 -> G5 -> C6）
        const boxSeChord = [523.25, 659.25, 783.99, 1046.50]; 

        boxSeChord.forEach((freq, index) => {
          const delay = index * 0.05; // 0.05秒間隔の超高速アルペジオ
          const oscillator = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();

          oscillator.type = 'sine';
          oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);

          gainNode.gain.setValueAtTime(0, audioCtx.currentTime + delay);
          gainNode.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + delay + 0.01);
          gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + delay + 0.4);

          oscillator.connect(gainNode);
          gainNode.connect(audioCtx.destination);
          oscillator.start(audioCtx.currentTime + delay);
          oscillator.stop(audioCtx.currentTime + delay + 0.4);
        });
      }
      
      // 表示状態をトグル（文字浮上用クラスも連動）
      secretStatus.classList.toggle('is-unlocked');
      secretTrigger.classList.toggle('is-unlocked');
    });
  }
});