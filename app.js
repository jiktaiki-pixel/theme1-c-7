document.addEventListener('DOMContentLoaded', () => {
  const totalInput = document.getElementById('total-input');
  const peopleCountInput = document.getElementById('people-count');
  const ratioList = document.getElementById('ratio-list');
  const calcButton = document.getElementById('calc-button');
  const resultArea = document.getElementById('result');
  const modeInputs = document.querySelectorAll('input[name="calculation-mode"]');
  const ratioListTitle = document.getElementById('ratio-list');

  // 人数に応じて「割合（%）」の入力欄を生成する関数
  function renderRatioInputs() {
    const count = parseInt(peopleCountInput.value, 10);
    ratioList.innerHTML = ''; // 一旦クリア

    if (!count || count < 1) {
      return;
    }

    // 均等割りの初期値（端数は上から順に1人ずつ配分）
    const baseRatio = Math.floor(100 / count);
    const remainderRatio = 100 - baseRatio * count;

    for (let i = 0; i < count; i++) {
      const defaultVal = i < remainderRatio ? baseRatio + 1 : baseRatio;

      const row = document.createElement('div');
      row.className = 'ratio-row';

      const label = document.createElement('label');
      label.textContent = `${i + 1}人目の割合（%）：`;

      const input = document.createElement('input');
      input.type = 'number';
      input.className = 'ratio-input';
      input.min = '0';
      input.max = '100';
      input.step = '1';
      input.value = defaultVal;

      input.addEventListener('input', () => {
        const ratioInputs = Array.from(ratioList.querySelectorAll('.ratio-input'));
        const manualIndex = ratioInputs.indexOf(input);
        const enteredValue = Number(input.value);

        if (manualIndex < 0 || !Number.isFinite(enteredValue) || enteredValue < 0) {
          return;
        }

        const manualValue = Math.round(enteredValue);
        input.value = manualValue;

        const aboveTotal = ratioInputs
          .slice(0, manualIndex)
          .reduce((sum, ratioInput) => {
            const value = Number(ratioInput.value);
            return sum + (Number.isFinite(value) ? value : 0);
          }, 0);
        const remainingRatio = Math.max(0, 100 - aboveTotal - manualValue);
        const lowerInputs = ratioInputs.slice(manualIndex + 1);

        if (lowerInputs.length === 0) {
          return;
        }

        const remainingWholeRatio = Math.max(0, Math.round(remainingRatio));
        const baseRatio = Math.floor(remainingWholeRatio / lowerInputs.length);
        const remainderRatio = remainingWholeRatio % lowerInputs.length;

        lowerInputs.forEach((ratioInput, lowerIndex) => {
          ratioInput.value = baseRatio + (lowerIndex < remainderRatio ? 1 : 0);
        });
      });

      row.appendChild(label);
      row.appendChild(input);
      ratioList.appendChild(row);
    }
  }

  // 計算方法の切り替え時に割合入力欄を表示・非表示にする
  modeInputs.forEach((modeInput) => {
    modeInput.addEventListener('change', () => {
      const isSplitMode = modeInput.value === 'split' && modeInput.checked;
      ratioListTitle.hidden = !isSplitMode;
      resultArea.innerHTML = '';
    });
  });

  // 初期表示時と、人数変更時に割合入力欄を更新
  renderRatioInputs();
  peopleCountInput.addEventListener('input', renderRatioInputs);
  peopleCountInput.addEventListener('change', renderRatioInputs);

  // 計算ボタン押下時の処理
  calcButton.addEventListener('click', () => {
    const total = Number(totalInput.value);
    const count = parseInt(peopleCountInput.value, 10);
    const ratioInputs = ratioList.querySelectorAll('.ratio-input');

    // 合計金額のチェック
    if (!Number.isSafeInteger(total) || total <= 0) {
      resultArea.textContent = '合計金額を正しく入力してください。';
      return;
    }

    // 人数のチェック
    if (!count || count < 1 || ratioInputs.length === 0) {
      resultArea.textContent = '人数を1人以上で入力してください。';
      return;
    }

    const selectedMode = document.querySelector('input[name="calculation-mode"]:checked').value;
    const randomValues = new Uint32Array(1);

    let shares;
    let summaryText;

    if (selectedMode === 'janken') {
      shares = Array(count).fill(0);
      crypto.getRandomValues(randomValues);
      const payerIndex = randomValues[0] % count;
      shares[payerIndex] = total;
      summaryText = `合計金額はランダムに選ばれた${payerIndex + 1}人目が全額支払います。`;
    } else {
      // 各人の割合を取得
      const ratios = [];
      let ratioSum = 0;

      for (let i = 0; i < ratioInputs.length; i++) {
        const val = Number(ratioInputs[i].value);
        if (Number.isNaN(val) || val < 0) {
          resultArea.textContent = `${i + 1}人目の割合を0以上の数値で入力してください。`;
          return;
        }
        ratios.push(val);
        ratioSum += val;
      }

      // 割合の合計が100%かチェック（浮動小数点誤差を許容）
      if (Math.abs(ratioSum - 100) > 0.001) {
        resultArea.textContent = `割合の合計が100%になっていません（現在：${ratioSum}%）。`;
        return;
      }

  // 各参加者の負担金額を計算
let calculatedSum = 0;
const fractions = [];

shares = ratios.map((ratio, index) => {
  const amount = total * ratio / 100;
  const share = Math.floor(amount);

  calculatedSum += share;

  // 端数と参加者番号を記録
  fractions.push({
    index: index,
    fraction: (total * ratio) % 100
  });

  return share;
});

// 余りを計算
const remainder = total - calculatedSum;

if (remainder > 0) {
  // 小数部分が大きい順に並べる
  fractions.sort((a, b) =>
    b.fraction - a.fraction || a.index - b.index
  );

  const recipients = [];

  // 余りを1円ずつ配分
  for (let i = 0; i < remainder; i++) {
    const index = fractions[i].index;
    shares[index]++;
    recipients.push(`${index + 1}人目`);
  }

  summaryText = `余り${remainder}円は、${recipients.join('、')}に1円ずつ加算しました。`;
} else {
  summaryText = '端数はありません。';
}
    }
    

    // 結果の表示を構築
    const ul = document.createElement('ul');
    shares.forEach((share, index) => {
      const li = document.createElement('li');
      const ratio = selectedMode === 'janken' ? '' : `（${ratioInputs[index].value}%）`;
      li.textContent = `${index + 1}人目${ratio}：${share.toLocaleString()}円`;
      ul.appendChild(li);
    });

    const summary = document.createElement('p');
    summary.textContent = summaryText;

    resultArea.innerHTML = '';
    resultArea.appendChild(ul);
    resultArea.appendChild(summary);
  });
});