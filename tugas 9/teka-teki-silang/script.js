(() => {
  "use strict";

  const SIZE = 25;
  const SAVE_KEY = "crossword_lab_save_v2";
  const LAST_CATEGORY_KEY = "crossword_lab_last_category";
  const $ = (id) => document.getElementById(id);
  const WORD_BANK = {
    "Sains & IPA": [
      ["ATOM","Partikel dasar penyusun unsur"],["MOLEKUL","Gabungan dua atom atau lebih"],["OKSIGEN","Gas yang diperlukan manusia untuk bernapas"],
      ["GRAVITASI","Gaya tarik antara benda bermassa"],["ENERGI","Kemampuan untuk melakukan usaha"],["MAGNET","Benda yang dapat menarik bahan tertentu seperti besi"],
      ["CAHAYA","Gelombang yang dapat ditangkap oleh mata"],["SUHU","Besaran untuk menyatakan panas atau dingin"],["PLANET","Benda langit yang mengorbit bintang"],
      ["MATAHARI","Pusat tata surya kita"],["GALAKSI","Kumpulan bintang, gas, dan debu kosmik"],["KOMET","Benda langit yang dapat memiliki ekor"],
      ["FOTOSINTESIS","Proses tumbuhan membuat makanan dengan bantuan cahaya"],["KLOROFIL","Pigmen hijau pada daun"],["EVOLUSI","Perubahan sifat populasi makhluk hidup lintas generasi"],
      ["MAGMA","Batuan cair panas di bawah permukaan bumi"],["PELANGI","Lengkung warna yang tampak setelah hujan"],["LISTRIK","Energi yang berkaitan dengan muatan elektron"]
    ],
    "Teknologi": [
      ["KOMPUTER","Perangkat elektronik untuk mengolah data"],["INTERNET","Jaringan global yang menghubungkan perangkat"],["SERVER","Komputer atau sistem penyedia layanan jaringan"],
      ["BROWSER","Aplikasi untuk membuka dan menjelajahi situs web"],["LAPTOP","Komputer pribadi yang mudah dibawa"],["APLIKASI","Program yang dirancang untuk menjalankan fungsi tertentu"],
      ["PROGRAM","Serangkaian instruksi yang dijalankan komputer"],["KODE","Instruksi tertulis dalam bahasa pemrograman"],["DATA","Kumpulan fakta yang dapat diolah"],
      ["KEYBOARD","Perangkat input untuk mengetik"],["PRINTER","Perangkat untuk mencetak dokumen"],["KAMERA","Perangkat untuk merekam foto atau video"],
      ["BATERAI","Komponen penyimpan energi listrik"],["ALGORITMA","Urutan langkah logis untuk menyelesaikan masalah"],["DATABASE","Kumpulan data terstruktur yang tersimpan secara sistematis"],
      ["WEBSITE","Kumpulan halaman yang dapat diakses melalui internet"],["HTML","Bahasa markup untuk menyusun struktur halaman web"],["JAVASCRIPT","Bahasa pemrograman yang banyak digunakan di web"],
      ["PIKSEL","Unit terkecil pembentuk gambar digital"]
    ],
    "Sejarah": [
      ["PROKLAMASI","Pernyataan kemerdekaan Indonesia pada 17 Agustus 1945"],["SOEKARNO","Presiden pertama Republik Indonesia"],["HATTA","Wakil presiden pertama Republik Indonesia"],
      ["PANCASILA","Dasar negara dan ideologi bangsa Indonesia"],["KARTINI","Tokoh emansipasi perempuan dari Jepara"],["DIPONEGORO","Pangeran pemimpin Perang Jawa"],
      ["SUDIRMAN","Panglima besar yang memimpin perang gerilya"],["MAJAPAHIT","Kerajaan besar yang mencapai puncak pada masa Hayam Wuruk"],
      ["SRIWIJAYA","Kerajaan maritim bercorak Buddha di Sumatra"],["BOROBUDUR","Candi Buddha besar di Magelang"],["PRAMBANAN","Kompleks candi Hindu di Jawa Tengah dan Yogyakarta"],
      ["VOC","Kongsi dagang Belanda yang berdiri pada 1602"],["REFORMASI","Era perubahan politik Indonesia yang dimulai pada 1998"],
      ["KONSTITUSI","Hukum dasar yang menjadi landasan penyelenggaraan negara"]
    ],
    "Geografi": [
      ["INDONESIA","Negara kepulauan yang terletak di Asia Tenggara"],["BANDUNG","Ibu kota Provinsi Jawa Barat"],["SURABAYA","Ibu kota Provinsi Jawa Timur"],
      ["YOGYAKARTA","Daerah istimewa yang dikenal sebagai kota pelajar"],["MEDAN","Ibu kota Provinsi Sumatera Utara"],["MAKASSAR","Ibu kota Provinsi Sulawesi Selatan"],
      ["DENPASAR","Ibu kota Provinsi Bali"],["JEPANG","Negara yang dijuluki Negeri Sakura"],["MESIR","Negara di Afrika yang terkenal dengan piramida"],
      ["SAHARA","Gurun panas luas di Afrika Utara"],["SAMUDRA","Hamparan air asin yang sangat luas"],["PULAU","Daratan yang dikelilingi air"],
      ["GUNUNG","Bentuk permukaan bumi yang menjulang tinggi"],["SUNGAI","Aliran air alami dari hulu menuju hilir"],["BENUA","Daratan sangat luas di permukaan bumi"],
      ["AFRIKA","Benua tempat Gurun Sahara berada"],["ASIA","Benua dengan jumlah penduduk terbesar"]
    ],
    "Matematika": [
      ["ANGKA","Simbol untuk menyatakan bilangan"],["PRIMA","Bilangan lebih dari satu yang hanya punya dua faktor positif"],["FRAKSI","Cara menyatakan bagian dari keseluruhan"],
      ["KUBUS","Bangun ruang dengan enam sisi berbentuk persegi"],["KERUCUT","Bangun ruang dengan alas lingkaran dan satu titik puncak"],["DIAMETER","Garis lurus melalui pusat lingkaran yang menghubungkan dua titik tepi"],
      ["RADIUS","Jarak dari pusat lingkaran ke tepinya"],["KELILING","Panjang garis yang membatasi bangun datar"],["VOLUME","Ukuran ruang yang ditempati benda"],
      ["PERSEN","Pecahan dengan penyebut seratus"],["RATA RATA","Nilai yang diperoleh dari jumlah data dibagi banyaknya data"],["PANGKAT","Bentuk perkalian berulang dengan faktor yang sama"],
      ["SUDUT","Daerah yang dibentuk oleh dua sinar garis"],["KOSINUS","Perbandingan sisi samping terhadap sisi miring pada segitiga siku-siku"]
    ],
    "Biologi": [
      ["SEL","Unit struktural dan fungsional terkecil makhluk hidup"],["JANTUNG","Organ yang memompa darah ke seluruh tubuh"],["PARU","Organ utama dalam sistem pernapasan manusia"],
      ["OTAK","Pusat pengendali sistem saraf"],["TULANG","Jaringan keras penyusun rangka tubuh"],["DARAH","Jaringan cair yang mengangkut oksigen dan nutrisi"],
      ["BAKTERI","Organisme mikroskopis bersel satu"],["VIRUS","Agen infeksi yang bereplikasi di dalam sel inang"],["NEURON","Sel khusus yang menghantarkan impuls saraf"],
      ["EKOSISTEM","Hubungan timbal balik makhluk hidup dengan lingkungannya"],["HABITAT","Tempat alami suatu organisme hidup"],["GEN","Unit pewarisan sifat pada makhluk hidup"],
      ["ENZIM","Molekul yang mempercepat reaksi biokimia"],["KROMOSOM","Struktur pembawa informasi genetik dalam sel"]
    ],
    "Seni & Multimedia": [
      ["DESAIN","Proses merancang tampilan atau benda agar memiliki fungsi dan estetika"],["KAMERA","Alat untuk menangkap gambar diam atau bergerak"],["AUDIO","Segala hal yang berkaitan dengan suara"],
      ["VIDEO","Rekaman gambar bergerak yang dapat disertai suara"],["PIXEL","Elemen terkecil penyusun gambar digital"],["TIPOGRAFI","Seni dan teknik mengatur huruf dalam desain"],
      ["ANIMASI","Teknik menciptakan ilusi gerak dari rangkaian gambar"],["ILUSTRASI","Gambar yang dibuat untuk menjelaskan suatu ide"],["KONTRAS","Perbedaan visual yang membuat elemen lebih menonjol"],
      ["KOMPOSISI","Pengaturan elemen visual dalam suatu bidang"],["RESOLUSI","Ukuran detail gambar berdasarkan jumlah piksel"],["STORYBOARD","Rangkaian gambar untuk merencanakan adegan"]
    ],
    "Pengetahuan Umum": [
      ["BUDAYA","Cara hidup dan hasil cipta suatu masyarakat"],["DEMOKRASI","Sistem pemerintahan yang melibatkan kedaulatan rakyat"],["KOPERASI","Badan usaha yang berasaskan kekeluargaan"],
      ["PETA","Gambaran permukaan bumi pada bidang datar"],["KOMPAS","Alat penunjuk arah mata angin"],["PUISI","Karya sastra yang mengutamakan irama dan pilihan kata"],
      ["NOVEL","Karya fiksi berbentuk prosa panjang"],["MUSEUM","Tempat menyimpan dan memamerkan benda bersejarah"],["ORKESTRA","Kelompok musisi yang memainkan musik bersama"],
      ["OLIMPIADE","Ajang olahraga internasional yang digelar setiap empat tahun"],["ARSITEK","Profesi yang merancang bangunan"],["PAHLAWAN","Orang yang berjasa besar bagi bangsa atau masyarakat"]
    ]
  };

  const state = {
    words: [], solution: [], entries: [], cells: [], selected: null, active: null,
    direction: 0, answers: [], checked: false, hints: 0, completed: false,
    category: "Sains & IPA", toastTimer: null, touchStart: null
  };

  const cleanWord = (word) => word.toUpperCase().replace(/[^A-Z]/g, "");
  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  function canPlace(board, word, row, col, dir) {
    const dr = dir === 1 ? 1 : 0, dc = dir === 0 ? 1 : 0;
    const endR = row + dr * (word.length - 1), endC = col + dc * (word.length - 1);
    if (row < 0 || col < 0 || endR >= SIZE || endC >= SIZE) return { ok: false, crosses: 0 };
    const beforeR = row - dr, beforeC = col - dc;
    const afterR = endR + dr, afterC = endC + dc;
    if (inside(beforeR,beforeC) && board[beforeR][beforeC]) return {ok:false,crosses:0};
    if (inside(afterR,afterC) && board[afterR][afterC]) return {ok:false,crosses:0};
    let crosses = 0;
    for (let i = 0; i < word.length; i++) {
      const r = row + dr*i, c = col + dc*i, cell = board[r][c];
      if (cell) {
        if (cell.letter !== word[i] || cell.dirs.has(dir)) return {ok:false,crosses:0};
        crosses++;
      } else {
        const sideA = dir === 0 ? [r-1,c] : [r,c-1];
        const sideB = dir === 0 ? [r+1,c] : [r,c+1];
        if ((inside(...sideA) && board[sideA[0]][sideA[1]]) || (inside(...sideB) && board[sideB[0]][sideB[1]])) return {ok:false,crosses:0};
      }
    }
    return {ok:true,crosses};
  }
  function inside(r,c){return r>=0&&c>=0&&r<SIZE&&c<SIZE;}

  function place(board, item, row, col, dir) {
    const dr=dir===1?1:0,dc=dir===0?1:0;
    for(let i=0;i<item.word.length;i++){
      const r=row+dr*i,c=col+dc*i;
      if(!board[r][c]) board[r][c]={letter:item.word[i],dirs:new Set()};
      board[r][c].dirs.add(dir);
    }
    return { ...item, row, col, dir, cells:Array.from({length:item.word.length},(_,i)=>[row+dr*i,col+dc*i]) };
  }

  function generateLayout(category) {
    const source = (WORD_BANK[category] || []).map(([answer, clue])=>({word:cleanWord(answer),clue,category})).filter(x=>x.word.length>=3&&x.word.length<=SIZE);
    let best = null;
    for(let attempt=0;attempt<35;attempt++){
      const board=Array.from({length:SIZE},()=>Array(SIZE).fill(null));
      const pool=shuffle(source);
      const seed=pool.find(x=>x.word.length>=6) || pool[0];
      if(!seed) return {board,entries:[]};
      const seedRow=Math.floor(SIZE/2),seedCol=Math.floor((SIZE-seed.word.length)/2);
      const entries=[place(board,seed,seedRow,seedCol,0)];
      const used=new Set([seed.word]);
      const candidates=shuffle(pool.filter(x=>x.word!==seed.word));
      for(const item of candidates){
        let options=[];
        for(let r=0;r<SIZE;r++) for(let c=0;c<SIZE;c++){
          const existing=board[r][c]; if(!existing) continue;
          for(let i=0;i<item.word.length;i++){
            if(item.word[i]!==existing.letter) continue;
            for(const dir of [0,1]){
              if(existing.dirs.has(dir)) continue;
              const row=r-(dir===1?i:0),col=c-(dir===0?i:0);
              const check=canPlace(board,item.word,row,col,dir);
              if(check.ok && check.crosses>0) options.push({row,col,dir,crosses:check.crosses});
            }
          }
        }
        if(options.length){
          options.sort((a,b)=>b.crosses-a.crosses);
          const bestOptions=options.filter(o=>o.crosses===options[0].crosses);
          const chosen=bestOptions[Math.floor(Math.random()*bestOptions.length)];
          entries.push(place(board,item,chosen.row,chosen.col,chosen.dir)); used.add(item.word);
        }
      }
      const score=entries.length*100+entries.reduce((n,e)=>n+e.cells.length,0);
      if(!best||score>best.score) best={board,entries,score};
    }
    return best || {board:Array.from({length:SIZE},()=>Array(SIZE).fill(null)),entries:[]};
  }

  function buildGame(category, restore=true) {
    state.category=category;
    const generated=generateLayout(category);
    state.entries=generated.entries.sort((a,b)=>a.row-b.row||a.col-b.col||a.dir-b.dir);
    state.solution=Array.from({length:SIZE},()=>Array(SIZE).fill(""));
    state.answers=Array.from({length:SIZE},()=>Array(SIZE).fill(""));
    state.cells=Array.from({length:SIZE},()=>Array(SIZE).fill(null));
    state.entries.forEach((entry,index)=>{
      entry.number=index+1;
      entry.cells.forEach(([r,c])=>state.solution[r][c]=entry.word[entry.cells.findIndex(x=>x[0]===r&&x[1]===c)]);
    });
    const saved=restore?loadSave(category):null;
    if(saved&&saved.category===category&&saved.answers?.length===SIZE){
      state.answers=saved.answers.map(row=>row.slice(0,SIZE));
      state.hints=Number(saved.hints)||0;
    } else state.hints=0;
    state.checked=false;state.completed=false;
    renderGrid();renderClues();updateStats();
    if(state.entries.length){selectCell(...state.entries[0].cells[0],false);}
    else showToast("Belum ada kata yang dapat disusun untuk kategori ini.");
    saveProgress();
  }

  function renderGrid(){
    const grid=$("grid");grid.innerHTML="";grid.style.gridTemplateColumns=`repeat(${SIZE},var(--size))`;
    const numberAt=new Map();
    state.entries.forEach(e=>numberAt.set(`${e.row},${e.col}`,e.number));
    for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++){
      const el=document.createElement("button");el.type="button";el.className="cell";
      const letter=state.solution[r][c];
      if(!letter){el.classList.add("block");el.disabled=true;el.setAttribute("aria-hidden","true");}
      else{
        el.setAttribute("role","gridcell");el.setAttribute("aria-label",`Baris ${r+1}, kolom ${c+1}`);
        const number=numberAt.get(`${r},${c}`);
        el.innerHTML=`${number?`<span class="number">${number}</span>`:""}<span class="letter"></span>`;
        el.addEventListener("click",()=>selectCell(r,c,true));
        el.addEventListener("focus",()=>{if(!state.selected)selectCell(r,c,false);});
        el.addEventListener("keydown",e=>{if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Enter"," "].includes(e.key)){e.preventDefault();if(e.key==="Enter"||e.key===" ")selectCell(r,c,true);else moveByKey(e.key);}});
      }
      grid.appendChild(el);state.cells[r][c]=el;
    }
    draw();
  }

  function renderClues(){
    for(const [id,dir] of [["ac",0],["dn",1]]){
      const list=$(id);list.innerHTML="";
      state.entries.filter(e=>e.dir===dir).forEach(entry=>{
        const li=document.createElement("li");li.dataset.entry=String(entry.number);
        const num=document.createElement("span");num.className="clue-number";num.textContent=`${entry.number}.`;
        const text=document.createElement("span");text.textContent=`${entry.clue} (${entry.word.length} huruf)`;
        li.append(num,text);li.addEventListener("click",()=>{state.direction=dir;selectCell(...entry.cells[0],false);});
        entry.listItem=li;list.appendChild(li);
      });
    }
    $("clueCount").textContent=`${state.entries.length} soal`;
    $("categoryBadge").textContent=state.category;
  }

  function selectCell(r,c,toggle=true){
    if(!inside(r,c)||!state.solution[r][c])return;
    const matches=state.entries.filter(e=>e.cells.some(([rr,cc])=>rr===r&&cc===c));
    if(!matches.length)return;
    if(toggle&&state.selected&&state.selected[0]===r&&state.selected[1]===c&&matches.length>1)state.direction=1-state.direction;
    let entry=matches.find(e=>e.dir===state.direction)||matches[0];
    state.active=entry;state.direction=entry.dir;state.selected=[r,c];
    draw();updateCurrentClue();
    $("keyboardInput").focus({preventScroll:true});
  }

  function draw(){
    let correct=0,total=0;
    const activeCells=new Set(state.active?state.active.cells.map(([r,c])=>`${r},${c}`):[]);
    for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++){
      const el=state.cells[r]?.[c];if(!el||!state.solution[r][c])continue;
      const value=state.answers[r][c],solution=state.solution[r][c];
      el.querySelector(".letter").textContent=value;
      el.classList.toggle("active-word",activeCells.has(`${r},${c}`));
      el.classList.toggle("selected",state.selected?.[0]===r&&state.selected?.[1]===c);
      el.classList.toggle("correct",!!value&&value===solution);
      el.classList.toggle("wrong",state.checked&&!!value&&value!==solution);
      el.setAttribute("aria-label",`Baris ${r+1}, kolom ${c+1}, ${value||"kosong"}${value===solution&&value?" benar":""}`);
      total++;if(value===solution)correct++;
    }
    state.entries.forEach(e=>e.listItem?.classList.toggle("done",isEntryCorrect(e)));
    $("progressPercent").textContent=total?Math.round(correct/total*100):0;
    $("progressBar").style.width=`${total?correct/total*100:0}%`;
    $("progressText").textContent=`${correct} dari ${total} kotak benar`;
    $("statCategory").textContent=state.category;
    $("statQuestions").textContent=state.entries.length;
    $("hintCount").textContent=state.hints;
    if(total>0&&correct===total&&!state.completed){state.completed=true;saveProgress();setTimeout(showCompletion,350);}
  }

  function isEntryCorrect(entry){return entry.cells.every(([r,c])=>state.answers[r][c]===state.solution[r][c]);}
  function updateCurrentClue(){
    if(!state.active)return;
    $("currentDirection").textContent=state.active.dir===0?"MENDATAR":"MENURUN";
    $("currentClue").textContent=state.active.clue;
    $("currentLength").textContent=`Soal ${state.active.number} · ${state.active.word.length} huruf`;
  }
  function advanceInEntry(){
    if(!state.active||!state.selected)return;
    const i=state.active.cells.findIndex(([r,c])=>r===state.selected[0]&&c===state.selected[1]);
    const next=state.active.cells[Math.min(i+1,state.active.cells.length-1)];
    state.selected=[...next];draw();
  }
  function typeLetter(letter){
    if(!state.selected||!state.active)return;
    const [r,c]=state.selected;state.answers[r][c]=letter.toUpperCase();
    state.checked=false;advanceInEntry();updateCurrentClue();draw();saveProgress();
  }
  function eraseLetter(){
    if(!state.selected||!state.active)return;
    const [r,c]=state.selected;
    if(state.answers[r][c])state.answers[r][c]="";
    else{
      const i=state.active.cells.findIndex(([rr,cc])=>rr===r&&cc===c);
      if(i>0){const [pr,pc]=state.active.cells[i-1];state.selected=[pr,pc];state.answers[pr][pc]="";}
    }
    state.checked=false;draw();saveProgress();
  }
  function moveByKey(key){
    if(!state.selected)return;
    const delta={"ArrowUp":[-1,0],"ArrowDown":[1,0],"ArrowLeft":[0,-1],"ArrowRight":[0,1]}[key];
    if(!delta)return;
    let [r,c]=state.selected;r+=delta[0];c+=delta[1];
    while(inside(r,c)){
      if(state.solution[r][c]){const entry=state.entries.find(e=>e.dir===(delta[0]!==0?1:0)&&e.cells.some(([rr,cc])=>rr===r&&cc===c));if(entry){state.direction=entry.dir;selectCell(r,c,false);return;}selectCell(r,c,false);return;}
      r+=delta[0];c+=delta[1];
    }
  }

  function checkAnswers(){
    state.checked=true;draw();saveProgress();
    const wrong=state.entries.reduce((n,e)=>n+e.cells.filter(([r,c])=>state.answers[r][c]&&state.answers[r][c]!==state.solution[r][c]).length,0);
    const empty=state.entries.reduce((n,e)=>n+e.cells.filter(([r,c])=>!state.answers[r][c]).length,0);
    if(!wrong&&!empty)showToast("Sempurna! Semua jawaban benar.");
    else if(wrong)showToast(`${wrong} huruf belum tepat. Periksa kotak berwarna merah.`);
    else showToast(`Masih ada ${empty} kotak yang belum terisi.`);
  }
  function giveHint(){
    if(!state.selected){showToast("Pilih kotak terlebih dahulu.");return;}
    const [r,c]=state.selected;
    if(state.answers[r][c]===state.solution[r][c]){showToast("Kotak ini sudah benar.");return;}
    state.answers[r][c]=state.solution[r][c];state.hints++;state.checked=false;
    draw();saveProgress();showToast("Satu huruf berhasil dibuka.");
  }
  function revealAnswers(){
    if(!confirm("Tampilkan seluruh jawaban? Progres isian saat ini akan diganti."))return;
    state.answers=state.solution.map(row=>row.slice());state.checked=false;draw();saveProgress();showToast("Seluruh jawaban telah ditampilkan.");
  }
  function clearAnswers(){
    if(!confirm("Kosongkan semua jawaban yang sudah diisi?"))return;
    state.answers=Array.from({length:SIZE},()=>Array(SIZE).fill(""));state.checked=false;state.hints=0;draw();saveProgress();showToast("Semua isian telah dikosongkan.");
  }
  function saveProgress(){
    try{
      localStorage.setItem(`${SAVE_KEY}:${state.category}`,JSON.stringify({category:state.category,answers:state.answers,hints:state.hints,savedAt:Date.now()}));
      localStorage.setItem(LAST_CATEGORY_KEY,state.category);
      $("saveStatus").innerHTML="<i></i> Progres tersimpan";
    }catch(err){$("saveStatus").textContent="Penyimpanan tidak tersedia";}
  }
  function loadSave(category=state.category){
    try{return JSON.parse(localStorage.getItem(`${SAVE_KEY}:${category}`)||"null");}catch{return null;}
  }
  function showToast(message){
    const toast=$("toast");toast.textContent=message;toast.classList.add("show");
    clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>toast.classList.remove("show"),2600);
  }
  function showCompletion(){
    $("completionMessage").textContent=`Kategori ${state.category} berhasil diselesaikan. Hebat, semua kotak sudah benar!`;
    $("completionModal").classList.add("show");$("completionModal").setAttribute("aria-hidden","false");$("closeCompletion").focus();
  }
  function closeCompletion(){$("completionModal").classList.remove("show");$("completionModal").setAttribute("aria-hidden","true");}
  function populateCategories(){
    const select=$("cat");
    Object.keys(WORD_BANK).forEach(name=>{const option=document.createElement("option");option.value=name;option.textContent=name;select.appendChild(option);});
    const lastCategory=localStorage.getItem(LAST_CATEGORY_KEY);if(lastCategory&&WORD_BANK[lastCategory])state.category=lastCategory;
    select.value=state.category;
  }
  function bindEvents(){
    $("cat").addEventListener("change",e=>{if(confirm("Ganti kategori? Progres kategori saat ini tetap tersimpan.")){buildGame(e.target.value,true);}else e.target.value=state.category;});
    $("newGame").addEventListener("click",()=>{if(confirm("Buat susunan teka-teki baru? Progres kategori ini akan direset.")){localStorage.removeItem(`${SAVE_KEY}:${state.category}`);buildGame(state.category,false);}});
    $("checkBtn").addEventListener("click",checkAnswers);
    $("hintBtn").addEventListener("click",giveHint);
    $("revealBtn").addEventListener("click",revealAnswers);
    $("clearBtn").addEventListener("click",clearAnswers);
    $("resetBtn").addEventListener("click",()=>{if(confirm("Reset dan buat ulang permainan kategori ini?")){localStorage.removeItem(`${SAVE_KEY}:${state.category}`);buildGame(state.category,false);}});
    $("closeCompletion").addEventListener("click",closeCompletion);
    $("completionModal").addEventListener("click",e=>{if(e.target===$("completionModal"))closeCompletion();});
    $("themeToggle").addEventListener("click",()=>{document.body.classList.toggle("light");localStorage.setItem("crossword_theme",document.body.classList.contains("light")?"light":"dark");});
    const input=$("keyboardInput");
    input.addEventListener("keydown",e=>{
      if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();moveByKey(e.key);}
      else if(e.key==="Backspace"){e.preventDefault();eraseLetter();}
      else if(e.key==="Tab"){e.preventDefault();if(state.selected)selectCell(...state.selected,true);}
      else if(e.key==="Enter"||e.key===" "){e.preventDefault();if(state.selected)selectCell(...state.selected,true);}
      else if(/^[a-zA-Z]$/.test(e.key)){e.preventDefault();typeLetter(e.key.toUpperCase());}
    });
    input.addEventListener("input",()=>{const value=input.value.replace(/[^a-z]/gi,"");input.value="";if(value)typeLetter(value.slice(-1).toUpperCase());});
    $("grid").addEventListener("touchstart",e=>{state.touchStart={x:e.changedTouches[0].clientX,y:e.changedTouches[0].clientY};},{passive:true});
    $("grid").addEventListener("touchend",e=>{
      if(!state.touchStart)return;const dx=e.changedTouches[0].clientX-state.touchStart.x,dy=e.changedTouches[0].clientY-state.touchStart.y;
      if(Math.max(Math.abs(dx),Math.abs(dy))>35){const key=Math.abs(dx)>Math.abs(dy)?(dx>0?"ArrowRight":"ArrowLeft"):(dy>0?"ArrowDown":"ArrowUp");moveByKey(key);}state.touchStart=null;
    },{passive:true});
    document.addEventListener("visibilitychange",()=>{if(document.hidden)saveProgress();});
    window.addEventListener("beforeunload",saveProgress);
  }

  function init(){
    if(localStorage.getItem("crossword_theme")==="light")document.body.classList.add("light");
    populateCategories();bindEvents();buildGame(state.category,true);
  }
  init();
})();
