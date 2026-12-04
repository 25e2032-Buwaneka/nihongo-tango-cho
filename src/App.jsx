import { useEffect, useMemo, useState } from "react";
import { LIMITS, emptyForm, validate, filterWords, loadWords, saveWords, today } from "./lib.js";

const FIELDS = [
  ["word", "単語（必須）"],
  ["reading", "読み方"],
  ["meaning", "意味（必須）"],
  ["memo", "メモ"],
];
const MODES = [["all", "すべて"], ["learned", "覚えた"], ["todo", "まだ"]];

export default function App() {
  const [words, setWords] = useState(loadWords);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState("all");
  const [confirmId, setConfirmId] = useState(null);

  useEffect(() => saveWords(words), [words]);
  const learned = words.filter((w) => w.learned).length;
  const shown = useMemo(() => filterWords(words, query, mode), [words, query, mode]);

  function reset() {
    setForm(emptyForm);
    setErrors({});
    setEditingId(null);
  }

  function submit(e) {
    e.preventDefault();
    const errs = validate(form, words, editingId);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const clean = Object.fromEntries(Object.keys(LIMITS).map((k) => [k, form[k].trim()]));
    if (editingId) setWords(words.map((w) => (w.id === editingId ? { ...w, ...clean } : w)));
    else setWords([{ id: Date.now() + Math.random().toString(36).slice(2, 6), ...clean, learned: false, createdAt: today() }, ...words]);
    reset();
  }

  function startEdit(w) {
    setEditingId(w.id);
    setErrors({});
    setForm({ word: w.word, reading: w.reading, meaning: w.meaning, memo: w.memo });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function remove(id) {
    setWords(words.filter((w) => w.id !== id));
    setConfirmId(null);
    if (editingId === id) reset();
  }

  return (
    <main className="app">
      <h1>にほんご単語帳</h1>

      <form className="card" onSubmit={submit} noValidate>
        <h2>{editingId ? "単語を直す" : "単語を登録する"}</h2>
        {FIELDS.map(([key, label]) => (
          <label key={key}>
            {label}（{LIMITS[key]}文字まで）
            <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            {errors[key] && <span className="error">{errors[key]}</span>}
          </label>
        ))}
        <p className="note">名前・住所・電話番号・メールアドレスは書かないでください。</p>
        <div className="row">
          <button type="submit" className="primary">{editingId ? "更新" : "登録"}</button>
          {editingId && <button type="button" onClick={reset}>やめる</button>}
        </div>
      </form>

      <section className="card">
        <input className="search" type="search" placeholder="単語・意味などで検索" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="検索" />
        <div className="row">
          {MODES.map(([m, label]) => (
            <button key={m} type="button" className={mode === m ? "primary" : ""} onClick={() => setMode(m)}>{label}</button>
          ))}
        </div>
        <p className="count">覚えた {learned}語／全部 {words.length}語</p>
      </section>

      <ul className="list">
        {shown.length === 0 && <li className="card empty">{words.length === 0 ? "まだ単語がありません。上のフォームから登録しましょう。" : "条件に合う単語がありません。"}</li>}
        {shown.map((w) => (
          <li key={w.id} className={"card" + (w.learned ? " done" : "")}>
            <div className="head">
              <strong>{w.word}</strong>
              {w.reading && <span className="reading">{w.reading}</span>}
            </div>
            <p>{w.meaning}</p>
            {w.memo && <p className="memo">メモ：{w.memo}</p>}
            <p className="date">登録日：{w.createdAt}</p>
            <label className="check">
              <input type="checkbox" checked={w.learned} onChange={() => setWords(words.map((x) => (x.id === w.id ? { ...x, learned: !x.learned } : x)))} />
              覚えた
            </label>
            {confirmId === w.id ? (
              <div className="row">
                <span className="error">本当に削除しますか</span>
                <button type="button" className="danger" onClick={() => remove(w.id)}>はい、削除する</button>
                <button type="button" onClick={() => setConfirmId(null)}>やめる</button>
              </div>
            ) : (
              <div className="row">
                <button type="button" onClick={() => startEdit(w)}>編集</button>
                <button type="button" className="danger" onClick={() => setConfirmId(w.id)}>削除</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
