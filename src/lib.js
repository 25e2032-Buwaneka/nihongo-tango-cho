// 入力チェック・検索・保存（localStorage）のルールをここにまとめる
export const LIMITS = { word: 30, reading: 30, meaning: 100, memo: 100 };
const LABEL = { word: "単語", reading: "読み方", meaning: "意味", memo: "メモ" };
const REQUIRED = ["word", "meaning"];
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const PHONE = /0\d{1,4}-\d{1,4}-\d{3,4}|\d{10,}/;
const KEY = "nihongo-tango-cho:words";

export const emptyForm = { word: "", reading: "", meaning: "", memo: "" };

export function today() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// 空・長すぎ・同じ単語・個人情報（メール・電話番号）を防ぐ
export function validate(form, words, editingId) {
  const errors = {};
  for (const key of Object.keys(LIMITS)) {
    const v = form[key].trim();
    if (REQUIRED.includes(key) && !v) errors[key] = `${LABEL[key]}を入力してください`;
    else if (v.length > LIMITS[key]) errors[key] = `${LABEL[key]}は${LIMITS[key]}文字までです（今は${v.length}文字）`;
    else if (EMAIL.test(v) || PHONE.test(v)) errors[key] = "メールアドレスや電話番号は入れないでください";
  }
  if (!errors.word && words.some((w) => w.id !== editingId && w.word === form.word.trim()))
    errors.word = "同じ単語がすでに登録されています";
  return errors;
}

// 検索（文字を含むものだけ）と「覚えた」の絞り込み
export function filterWords(words, query, mode) {
  const q = query.trim().toLowerCase();
  return words.filter((w) => {
    if (mode === "learned" && !w.learned) return false;
    if (mode === "todo" && w.learned) return false;
    return !q || [w.word, w.reading, w.meaning, w.memo].some((t) => t.toLowerCase().includes(q));
  });
}

export function loadWords() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(data) ? data.filter((w) => w && typeof w.id === "string" && typeof w.word === "string") : [];
  } catch {
    return [];
  }
}

export function saveWords(words) {
  try {
    localStorage.setItem(KEY, JSON.stringify(words));
  } catch {
    /* 保存できなくても画面はこわさない */
  }
}
