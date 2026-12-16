document.addEventListener('DOMContentLoaded', () => {
  const totalInput = document.getElementById('total-input');
  const peopleCountInput = document.getElementById('people-count');
  const ratioList = document.getElementById('ratio-list');

  // 割合の入力欄を生成する関数
  function renderRatioInputs() {
    const count = parseInt(peopleCountInput.value, 10);
    ratioList.innerHTML = '';

    if (!count || count < 1) return;

    const baseRatio = Math.floor(100 / count);
    const remainderRatio = 100 - baseRatio * count;

    for (let i = 0; i < count; i++) {
      const row = document.createElement('div');

      const label = document.createElement('span');
      label.textContent = `${i + 1}人目：`;

      const input = document.createElement('input');
      input.type = 'number';
      input.className = 'ratio-input';
      input.min = '0';
      input.max = '100';
      input.value = i === 0 ? baseRatio + remainderRatio : baseRatio;

      const amountText = document.createElement('span');
      amountText.className = 'calculated-amount';
      amountText.textContent = ' → 0円';

      input.addEventListener('input', calculate);

      row.appendChild(label);
      row.appendChild(input);
      row.appendChild(amountText);
      ratioList.appendChild(row);
    }

    calculate();
  }

  // 金額を計算して各行に表示する関数
  function calculate() {
    const total = Number(totalInput.value) || 0;
    const rows = ratioList.querySelectorAll('div');

    rows.forEach((row) => {
      const input = row.querySelector('.ratio-input');
      const amountText = row.querySelector('.calculated-amount');
      const ratio = Number(input.value) || 0;
      const share = Math.floor((total * ratio) / 100);

      amountText.textContent = ` → ${share.toLocaleString()}円`;
    });
  }

  // イベント登録
  renderRatioInputs();
  peopleCountInput.addEventListener('input', renderRatioInputs);
  peopleCountInput.addEventListener('change', renderRatioInputs);
  totalInput.addEventListener('input', calculate);
  totalInput.addEventListener('change', calculate);
});