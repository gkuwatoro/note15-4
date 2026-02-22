import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, RotateCcw, SkipForward, Cpu, HardDrive, Info } from 'lucide-react';

const program = [
  { addr: 1, code: "READ A, (13)", desc: "13番地の値(z)を、机1(レジスタA)に取り出します。" },
  { addr: 2, code: "READ B, (12)", desc: "12番地の値(y)を、机2(レジスタB)に取り出します。" },
  { addr: 3, code: "ADD A, (11)", desc: "11番地の値(x)を、机1(レジスタA)の数字に足します。" },
  { addr: 4, code: "SUB B, (10)", desc: "10番地の値(1)を、机2(レジスタB)の数字から引きます。" },
  { addr: 5, code: "JNZ (3)", desc: "机2(レジスタB)が0でなければ、3番地に戻ります。" },
  { addr: 6, code: "WRITE (13)", desc: "机1(レジスタA)の計算結果を、13番地(z)にしまいます。" },
  { addr: 7, code: "STOP", desc: "プログラムを終了します。" }
];

export default function App() {
  const [pc, setPc] = useState(1);
  const [regA, setRegA] = useState(null);
  const [regB, setRegB] = useState(null);
  const [memory, setMemory] = useState({ 10: 1, 11: 7, 12: 3, 13: 0 });
  const [explanation, setExplanation] = useState(program[0].desc);
  const [animating, setAnimating] = useState(false);
  const [flyingItem, setFlyingItem] = useState(null);

  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  // 値が飛んでいくアニメーション用の関数
  const animateValue = async (fromId, toId, value) => {
    const fromEl = document.getElementById(fromId);
    const toEl = document.getElementById(toId);
    if (!fromEl || !toEl) return;

    const fromRect = fromEl.getBoundingClientRect();
    const toRect = toEl.getBoundingClientRect();

    setFlyingItem({
      value,
      startX: fromRect.left + fromRect.width / 2 - 16,
      startY: fromRect.top + fromRect.height / 2 - 16,
      endX: toRect.left + toRect.width / 2 - 16,
      endY: toRect.top + toRect.height / 2 - 16,
    });

    await sleep(800);
    setFlyingItem(null);
  };

  const handleNextStep = async () => {
    if (animating || pc > 7) return;
    setAnimating(true);

    let nextPc = pc + 1;
    let nextExplanation = "";

    switch (pc) {
      case 1: // READ A, (13)
        setExplanation("13番地の棚から、机1(レジスタA)へデータを移動中...");
        await animateValue('mem-13', 'reg-A', memory[13]);
        setRegA(memory[13]);
        nextExplanation = program[1].desc;
        break;
      case 2: // READ B, (12)
        setExplanation("12番地の棚から、机2(レジスタB)へデータを移動中...");
        await animateValue('mem-12', 'reg-B', memory[12]);
        setRegB(memory[12]);
        nextExplanation = program[2].desc;
        break;
      case 3: // ADD A, (11)
        setExplanation("11番地の値「7」を、机1(レジスタA)に足します...");
        await animateValue('mem-11', 'reg-A', memory[11]);
        setRegA(prev => (prev === null ? 0 : prev) + memory[11]);
        nextExplanation = program[3].desc;
        break;
      case 4: // SUB B, (10)
        setExplanation("10番地の値「1」を、机2(レジスタB)から引きます...");
        await animateValue('mem-10', 'reg-B', memory[10]);
        setRegB(prev => (prev === null ? 0 : prev) - memory[10]);
        nextExplanation = program[4].desc;
        break;
      case 5: // JNZ (3)
        if (regB !== 0) {
          setExplanation(`机2(レジスタB)は「${regB}」なので、0ではありません。3番地に戻って繰り返します！`);
          await sleep(1200);
          nextPc = 3;
          nextExplanation = program[2].desc;
        } else {
          setExplanation("机2(レジスタB)が「0」になりました！ ループを抜けて次に進みます。");
          await sleep(1200);
          nextPc = 6;
          nextExplanation = program[5].desc;
        }
        break;
      case 6: // WRITE (13)
        setExplanation("机1(レジスタA)の計算結果を、13番地の棚に書き込みます...");
        await animateValue('reg-A', 'mem-13', regA);
        setMemory(prev => ({ ...prev, 13: regA }));
        nextExplanation = program[6].desc;
        break;
      case 7: // STOP
        setExplanation("計算完了！ 7 × 3 = 21 が求まりました。");
        nextPc = 7;
        break;
      default:
        break;
    }

    setPc(nextPc);
    if (pc !== 7) setExplanation(nextExplanation);
    setAnimating(false);
  };

  const reset = () => {
    setPc(1);
    setRegA(null);
    setRegB(null);
    setMemory({ 10: 1, 11: 7, 12: 3, 13: 0 });
    setExplanation(program[0].desc);
    setFlyingItem(null);
    setAnimating(false);
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8 font-sans text-slate-800">
      {/* max-w-7xlにして全体幅を広げました */}
      <div className="max-w-7xl mx-auto space-y-6">
        
        <header className="text-center space-y-2">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-700">
            💻 乗算プログラム 動作シミュレータ
          </h1>
          <p className="text-slate-500">
            加算の繰り返しで「7 × 3」を計算するプログラムの動きを見てみましょう！
          </p>
        </header>

        {/* メインエリア (3カラムレイアウトに変更) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* 左カラム：CPUエリア */}
          <div className="bg-white border-2 border-slate-300 rounded-2xl p-6 shadow-sm flex flex-col">
            <div className="flex items-center space-x-2 border-b-2 border-slate-100 pb-4 mb-6">
              <Cpu className="text-blue-500" size={28} />
              <h2 className="text-xl font-bold text-slate-700">CPU（考えるところ）</h2>
            </div>

            <div className="flex-grow space-y-6">
              {/* プログラムカウンタ */}
              <div className="bg-slate-50 border-2 border-slate-200 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-slate-500">プログラムカウンタ (PC)</div>
                  <div className="text-xs text-slate-400">次に読む命令の行番号</div>
                </div>
                <motion.div 
                  key={pc}
                  initial={{ scale: 1.5, color: '#eab308' }}
                  animate={{ scale: 1, color: '#334155' }}
                  className="text-4xl font-mono font-black"
                >
                  {pc}
                </motion.div>
              </div>

              {/* レジスタ */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 text-center flex flex-col items-center justify-center">
                  <div className="text-sm font-bold text-blue-700">作業机 1</div>
                  <div className="text-xs text-blue-500 mb-2">レジスタ A</div>
                  <div id="reg-A" className="h-16 flex items-center justify-center">
                    <motion.div 
                      key={regA}
                      initial={{ scale: 1.5, color: '#2563eb' }}
                      animate={{ scale: 1, color: '#1e3a8a' }}
                      className="text-4xl font-mono font-bold"
                    >
                      {regA !== null ? regA : '-'}
                    </motion.div>
                  </div>
                </div>

                <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-4 text-center flex flex-col items-center justify-center">
                  <div className="text-sm font-bold text-emerald-700">作業机 2</div>
                  <div className="text-xs text-emerald-500 mb-2">レジスタ B</div>
                  <div id="reg-B" className="h-16 flex items-center justify-center">
                    <motion.div 
                      key={regB}
                      initial={{ scale: 1.5, color: '#059669' }}
                      animate={{ scale: 1, color: '#064e3b' }}
                      className="text-4xl font-mono font-bold"
                    >
                      {regB !== null ? regB : '-'}
                    </motion.div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 中央カラム：主記憶装置エリア */}
          <div className="bg-white border-2 border-slate-300 rounded-2xl p-6 shadow-sm flex flex-col">
            <div className="flex items-center space-x-2 border-b-2 border-slate-100 pb-4 mb-6">
              <HardDrive className="text-purple-500" size={28} />
              <h2 className="text-xl font-bold text-slate-700">主記憶装置（データをしまう棚）</h2>
            </div>

            <div className="flex-grow space-y-6">
              
              {/* 命令エリア */}
              <div>
                <h3 className="text-sm font-bold text-slate-500 mb-2">プログラム領域（1〜7番地）</h3>
                <div className="bg-slate-50 border-2 border-slate-200 rounded-lg overflow-hidden">
                  {program.map(inst => (
                    <div 
                      key={inst.addr} 
                      className={`flex items-center p-2 transition-colors duration-300 ${
                        pc === inst.addr ? 'bg-yellow-200 font-bold border-l-4 border-yellow-500' : 'text-slate-600 border-l-4 border-transparent'
                      }`}
                    >
                      <div className="w-8 flex justify-center">
                        {pc === inst.addr && <ArrowRight className="text-yellow-600" size={18} />}
                      </div>
                      <div className="w-8 text-right mr-4 font-mono text-slate-400">{inst.addr}</div>
                      <div className="font-mono text-sm md:text-base">{inst.code}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* データエリア */}
              <div>
                <h3 className="text-sm font-bold text-slate-500 mb-2">データ領域（10〜13番地）</h3>
                <table className="w-full text-center border-collapse bg-slate-50 rounded-lg overflow-hidden border-2 border-slate-200">
                  <thead className="bg-slate-200 text-slate-600 text-sm">
                    <tr>
                      <th className="p-2 border-b-2 border-slate-300">番地</th>
                      <th className="p-2 border-b-2 border-slate-300">データ</th>
                      <th className="p-2 border-b-2 border-slate-300">備考</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { addr: 10, note: "定数 1" },
                      { addr: 11, note: "x (かける数)" },
                      { addr: 12, note: "y (回数)" },
                      { addr: 13, note: "z (結果)" },
                    ].map(item => (
                      <tr key={item.addr} className="border-b border-slate-200 last:border-0">
                        <td className="p-2 font-mono text-slate-500">{item.addr}</td>
                        <td className="p-2">
                          <motion.div 
                            id={`mem-${item.addr}`}
                            key={memory[item.addr]}
                            initial={{ scale: 1.5, color: '#8b5cf6' }}
                            animate={{ scale: 1, color: '#1e293b' }}
                            className="font-mono text-xl font-bold bg-white border-2 border-slate-200 rounded py-1 px-4 inline-block min-w-[3rem]"
                          >
                            {memory[item.addr]}
                          </motion.div>
                        </td>
                        <td className="p-2 text-xs text-slate-500">{item.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>
          </div>

          {/* 右カラム：解説・操作パネル */}
          <div className="bg-white border-2 border-slate-300 rounded-2xl p-6 shadow-sm flex flex-col">
            <div className="flex items-center space-x-2 border-b-2 border-slate-100 pb-4 mb-6">
              <Info className="text-amber-500" size={28} />
              <h2 className="text-xl font-bold text-slate-700">解説と操作</h2>
            </div>
            
            <div className="flex-grow flex flex-col space-y-6">
              {/* 解説文 */}
              <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4 flex-grow flex items-center justify-center">
                <p className="text-lg font-bold text-amber-800 leading-relaxed text-center">
                  🗣️ {explanation}
                </p>
              </div>

              {/* ボタン類 */}
              <div className="flex flex-col gap-4 mt-auto">
                <button
                  onClick={handleNextStep}
                  disabled={animating || pc > 7}
                  className={`flex items-center justify-center space-x-2 px-6 py-4 rounded-xl font-bold text-lg text-white transition-all shadow-md
                    ${animating || pc > 7 
                      ? 'bg-slate-300 cursor-not-allowed' 
                      : 'bg-blue-600 hover:bg-blue-500 hover:-translate-y-1 hover:shadow-lg active:translate-y-0'}`}
                >
                  <SkipForward size={24} />
                  <span>{pc > 7 ? '計算完了' : '次のステップへ'}</span>
                </button>
                
                <button
                  onClick={reset}
                  disabled={animating}
                  className={`flex items-center justify-center space-x-2 px-6 py-4 rounded-xl font-bold text-lg transition-all border-2
                    ${animating 
                      ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed' 
                      : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'}`}
                >
                  <RotateCcw size={24} />
                  <span>最初からやり直す</span>
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* フライング（飛んでいく）アイテムのアニメーション */}
      <AnimatePresence>
        {flyingItem && (
          <motion.div
            initial={{ x: flyingItem.startX, y: flyingItem.startY, opacity: 0, scale: 0.5 }}
            animate={{ x: flyingItem.endX, y: flyingItem.endY, opacity: 1, scale: 1.2 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="fixed top-0 left-0 z-50 bg-yellow-400 text-yellow-900 border-2 border-yellow-500 rounded-full w-8 h-8 flex items-center justify-center font-mono font-bold shadow-xl"
            style={{ pointerEvents: 'none' }}
          >
            {flyingItem.value}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}