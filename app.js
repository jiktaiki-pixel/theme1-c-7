document.addEventListener('DOMContentLoaded', () => {
  // HTML要素の取得（HTML側のidに合わせて適宜変更してください）
  const amountInput = document.getElementById('amount'); // 合計金額のinput
  const peopleInput = document.getElementById('people'); // 人数のinput
  const calcButton = document.getElementById('calc-btn'); // 「計算する」ボタン
  const resultArea = document.getElementById('result');   // 結果を表示する要素

  // 「計算する」ボタンがクリックされたときの処理
  calcButton.addEventListener('click', () => {
    // 入力値を数値に変換
    const amount = Number(amountInput.value);
    const people = Number(peopleInput.value);

    // バリデーション（入力チェック）
    if (!amount || amount <= 0) {
      alert('合計金額を正しく入力してください。');
      return;
    }
    if (!people || people <= 1 || !Number.isInteger(people)) {
      alert('人数は2人以上の整数で入力してください。');
      return;
    }

    // 1人あたりの金額を計算（1円単位で切り上げ・切り捨て・四捨五入はお好みで調整）
    const perPerson = Math.floor(amount / people); // 切り捨ての場合
    const remainder = amount % people;             // 余り（端数）

    // 結果の表示
    let resultText = `1人あたり：${perPerson.toLocaleString()}円`;
    if (remainder > 0) {
      resultText += `（余り：${remainder.toLocaleString()}円）`;
    }

    // 結果表示エリアがあればそこに表示、なければアラートで表示
    if (resultArea) {
      resultArea.textContent = resultText;
    } else {
      alert(resultText);
    }
  });
});