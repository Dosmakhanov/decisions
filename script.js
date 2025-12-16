(() => {
  function init() {
    const decisionText = document.getElementById('decision-text');
    const decisionOption = document.getElementById('decision-option');
    const historyEl = document.getElementById('history');

    const nextBtn = document.getElementById('next-btn');
    const randomBtn = document.getElementById('random-btn');
    const addBtn = document.getElementById('add-btn');

    const title = document.querySelector('h1');

    if (!decisionText || !decisionOption) return;

    const clickSound = new Audio(
      'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA='
    );
    clickSound.volume = 0.2;

    function dimTitle() {
      if (!title) return;
      title.classList.add('dim');
      setTimeout(() => title.classList.remove('dim'), 500);
    }

    function glowTitle() {
      if (!title) return;
      title.classList.add('glow');
      setTimeout(() => title.classList.remove('glow'), 600);
    }

    const defaultTexts = [
      'Решение, которое ты не принял',
      'Я не ответил на это сообщение',
      'Я не ушёл тогда',
      'Я не сказал, что чувствую',
      'Я не выбрал себя',
      'Я не рискнул',
      'Я не задал этот вопрос'
    ];

    const patterns = [
      {
        keys: ['ответ', 'сообщ', 'напис'],
        options: [
          'Ты так и не ответил, и разговор закончился сам',
          'Ответ был бы честным, но неудобным',
          'Ты понял, что ответа не существует'
        ]
      },
      {
        keys: ['уш', 'работ'],
        options: [
          'Ты остался из страха',
          'Ты ушёл бы, но не тогда',
          'Ты выбрал стабильность'
        ]
      },
      {
        keys: ['чувств', 'сказ'],
        options: [
          'Ты промолчал и пожалел',
          'Ты сказал это слишком поздно',
          'Ты не был готов к последствиям'
        ]
      }
    ];

    function generateOptions(text) {
      const t = text.toLowerCase();
      for (const p of patterns) {
        if (p.keys.some(k => t.includes(k))) {
          return p.options;
        }
      }
      return [
        'Ты ничего не сделал, и это тоже был выбор',
        'Время решило за тебя',
        'Ответ так и не появился'
      ];
    }

    let decisions = [];
    let index = 0;
    let history = [];

    const saved = localStorage.getItem('decisions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) {
          decisions = parsed;
        }
      } catch {}
    }

    if (!decisions.length) {
      decisions = defaultTexts.map(t => ({
        text: t,
        options: generateOptions(t)
      }));
      localStorage.setItem('decisions', JSON.stringify(decisions));
    }

    function typeText(el, text, done) {
      el.textContent = '';
      let i = 0;
      const speed = 26;

      const interval = setInterval(() => {
        el.textContent += text[i];
        i++;
        if (i >= text.length) {
          clearInterval(interval);
          if (done) done();
        }
      }, speed);
    }

    function updateHistory(text) {
      history.unshift(text);
      history = history.slice(0, 3);

      historyEl.innerHTML = '';
      history.forEach(h => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.textContent = h;
        historyEl.appendChild(div);
      });
    }

    function render() {
      const d = decisions[index];

      decisionOption.classList.remove('show');
      decisionOption.textContent = '';

      typeText(decisionText, d.text, () => {
        setTimeout(() => {
          decisionOption.textContent =
            d.options[Math.floor(Math.random() * d.options.length)];
          decisionOption.classList.add('show');
          updateHistory(d.text);
        }, 250);
      });
    }

    nextBtn.onclick = () => {
      clickSound.currentTime = 0;
      clickSound.play();
      dimTitle();
      index = (index + 1) % decisions.length;
      render();
    };

    randomBtn.onclick = () => {
      clickSound.currentTime = 0;
      clickSound.play();
      dimTitle();

      let next;
      do {
        next = Math.floor(Math.random() * decisions.length);
      } while (next === index && decisions.length > 1);

      index = next;
      render();
    };

    addBtn.onclick = () => {
      clickSound.currentTime = 0;
      clickSound.play();
      glowTitle();

      const t = prompt('Какое решение ты не принял?');
      if (!t) return;

      decisions.push({
        text: t,
        options: generateOptions(t)
      });

      localStorage.setItem('decisions', JSON.stringify(decisions));
      index = decisions.length - 1;
      render();
    };

    render();
  }

  document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded', init)
    : init();
})();
