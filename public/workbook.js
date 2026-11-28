const examples = document.getElementById('examples');
function openExamples() {
  if (location.hash === '#examples') examples.open = true;
}
openExamples();
window.addEventListener('hashchange', openExamples);

function appendText(parent, tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}

const workbook = document.querySelector('main');
for (const lesson of window.EVENT_LESSONS.slice(15)) {
  const article = document.createElement('article');
  appendText(article, 'h2', lesson.title);
  for (const step of lesson.steps) {
    appendText(article, 'p', step.label + ' · ' + step.text);
    for (const { request } of step.turns || []) {
      appendText(article, 'blockquote', request);
      const copy = appendText(article, 'button', '입력 문장 복사');
      copy.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(request);
          copy.textContent = '복사했습니다';
        } catch {
          copy.textContent = '위 문장을 선택해 복사하세요';
        }
      });
    }
  }
  appendText(article, 'p', '확인할 것 · ' + lesson.check);
  workbook.append(article);
}
