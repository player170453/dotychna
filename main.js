'use strict';
const byId = id => document.getElementById(id);
const menu = byId('menu');
const links = byId('links');
document.body.classList.add('js');
menu.hidden = false;

// Текст кнопки й стан меню завжди змінюються разом.
function showMenu(open) {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Закрити' : 'Меню';
}
menu.addEventListener('click', () => {
  showMenu(!links.classList.contains('open'));
});
links.addEventListener('click', () => showMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});

// Індекс правильної відповіді відлічується від нуля.
const tasks = [
  {
    title: 'Скільки становлять 15 % від 200?',
    items: ['15', '30', '45'], key: 1,
    help: 'Знайди окремо 10 % і 5 %, а тоді додай.',
    why: '10 % від 200 — це 20, а 5 % — це 10. Разом 30.'
  },
  {
    title: 'Знайди x, якщо 3x − 4 = 11.',
    items: ['5', '7', '3'], key: 0,
    help: 'Спершу додай 4 до обох частин рівняння.',
    why: 'Маємо 3x = 15. Ділимо обидві частини на 3 і отримуємо 5.'
  },
  {
    title: 'Скільки спільних точок мають y = x² та y = 2x − 1?',
    items: ['0', '2', '1'], key: 2,
    help: 'Прирівняй праві частини та виділи квадрат різниці.',
    why: 'Рівняння (x − 1)² = 0 має один корінь. Це точка (1, 1).'
  }
];
let current = 0;
const answers = byId('answers');
const next = byId('next');
const hint = byId('hint');
function drawTask() {
  const task = tasks[current];
  byId('step').textContent = 'Задача ' + (current + 1) + ' з ' +
    tasks.length;
  byId('question').textContent = task.title;
  answers.replaceChildren();
  hint.textContent = '';
  next.hidden = true;
  task.items.forEach((value, index) => {
    const choice = document.createElement('button');
    choice.textContent = value;
    choice.addEventListener('click', () => {
      if (!next.hidden) return;
      const ok = index === task.key;
      choice.className = ok ? 'right' : 'wrong';
      hint.textContent = ok ? 'Правильно! ' + task.why :
        'Спробуй ще. ' + task.help;
      if (ok) {
        next.hidden = false;
        next.textContent = current === tasks.length - 1 ?
          'Почати спочатку' : 'Наступна задача';
        for (const item of answers.children) item.disabled = true;
        next.focus({ preventScroll: true });
      }
    });
    answers.append(choice);
  });
}
next.addEventListener('click', () => {
  current = (current + 1) % tasks.length;
  drawTask();
  byId('question').focus({ preventScroll: true });
});
drawTask();

const course = byId('course');
const pace = byId('pace');
const notice = byId('notice');
const total = byId('total');
const key = 'dotychna.plan.v1';

// Відновлюємо лише значення з наявних списків.
function allowed(select, value) {
  return Array.from(select.options).some(o => o.value === value);
}
try {
  const data = JSON.parse(localStorage.getItem(key));
  if (data && allowed(course, data.course) && allowed(pace, data.pace)) {
    course.value = data.course;
    pace.value = data.pace;
  }
} catch {
  // За відсутності сховища залишаються початкові значення.
}
function updatePlan() {
  const option = course.selectedOptions[0];
  const count = Number(pace.value) * 4;
  const rate = Number(option.dataset.price);
  total.value = count + ' · ' + rate + ' грн = ' + count * rate + ' грн';
  notice.textContent = '';
  try {
    const data = { course: course.value, pace: pace.value };
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    notice.textContent = 'План діє лише на відкритій сторінці.';
  }
}
for (const select of [course, pace]) {
  select.addEventListener('change', updatePlan);
}
document.querySelectorAll('[data-course]').forEach(link => {
  link.addEventListener('click', () => {
    course.value = link.dataset.course;
    updatePlan();
  });
});
updatePlan();

// Обидві кнопки працюють з однаковим текстом розрахунку.
function planText() {
  return [
    'Дотична — план на 4 тижні',
    course.selectedOptions[0].textContent,
    'Занять на тиждень: ' + pace.value,
    total.value,
    'Тривалість уроку — 60 хвилин. Час потрібно узгодити.'
  ].join('\n');
}
byId('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(planText());
    notice.textContent = 'План скопійовано.';
  } catch {
    notice.textContent = 'Буфер недоступний. Збережи файл .txt.';
  }
});
byId('save').addEventListener('click', () => {
  const file = new Blob([planText()], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'План занять.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notice.textContent = 'План підготовлено для завантаження.';
});
