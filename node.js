// =============================
// 🎣 TOKO ALAT PANCING BOT
// Telegram Bot Version
// =============================

const TelegramBot = require('node-telegram-bot-api');

// === MASUKKAN TOKEN TELEGRAM ANDA DI SINI ===
const token = process.env.TELEGRAM_BOT_TOKEN ||
'8472215163:AAF6wMMzcU-gCfIeqfRDrAoslYZsejJis7M';

// Jalankan bot dengan polling
const bot = new TelegramBot(token, { polling: true });

// =============================
// Data Produk Toko Alat Pancing
// =============================
const produk = {
  "Joran Bambu": 100000,
  "Joran Fiber": 150000,
  "Reel Pancing Shimano": 250000,
  "Senar Pancing Super Strong": 50000,
  "Kail Pancing Stainless": 20000,
  "Umpan Ikan Premium": 30000,
  "Tas Pancing Besar": 120000
};

// =============================
// Inline Keyboard Menu Utama
// =============================
const mainMenu = {
  reply_markup: {
    inline_keyboard: [
      [{ text: "🎣 Lihat Produk", callback_data: "lihat_produk" }],
      [{ text: "🛒 Pesan Alat Pancing", callback_data: "pesan_produk" }],
      [{ text: "📍 Info Toko & Jam Buka", callback_data: "info_toko" }],
      [{ text: "📞 Hubungi Admin", callback_data: "hubungi_admin" }]
    ]
  }
};

// =============================
// COMMAND /START
// =============================
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;

  bot.sendMessage(chatId, `
🎣 Halo, selamat datang di *Toko Alat Pancing Mantap Jiwa*!  
Saya *FishingBot*, siap bantu kamu cari perlengkapan pancing terbaik 🎣🐟

Silakan pilih menu di bawah ini:
  `, { parse_mode: 'Markdown', ...mainMenu });
});

// =============================
// HANDLER CALLBACK BUTTON
// =============================
bot.on('callback_query', async (query) => {
  const chatId = query.message.chat.id;
  const action = query.data;

  switch (action) {

    // === FLOW 1: LIHAT PRODUK ===
    case 'lihat_produk':
      await bot.sendMessage(chatId, `
🎣 *Daftar Produk Toko Alat Pancing:*

🪵 Joran Bambu – Rp100.000  
🎋 Joran Fiber – Rp150.000  
🎡 Reel Pancing Shimano – Rp250.000  
🧵 Senar Pancing Super Strong – Rp50.000  
🪝 Kail Pancing Stainless – Rp20.000  
🐟 Umpan Ikan Premium – Rp30.000  
🎒 Tas Pancing Besar – Rp120.000  

Ketik *pesan* untuk mulai order alat pancing.
      `, { parse_mode: 'Markdown' });
      break;

    // === FLOW 2: PESAN PRODUK ===
    case 'pesan_produk':
      await bot.sendMessage(chatId, `
Baik! Ketik pesanan kamu ya, contoh:
*Pesan Joran Fiber 1, Reel Pancing Shimano 1*
      `, { parse_mode: 'Markdown' });
      bot.once('message', (msg) => handleOrder(msg));
      break;

    // === FLOW 3: INFO TOKO ===
    case 'info_toko':
      await bot.sendMessage(chatId, `
🕒 Jam Operasional:
Setiap Hari: *07.00 – 21.00 WIB*  

📍 Alamat Toko:
*Jl. Kolam Pancing No. 45, Tasikmalaya*  

📌 Google Maps:
[bit.ly/toko-alatpancing](https://bit.ly/toko-alatpancing)
      `, { parse_mode: 'Markdown', ...mainMenu });
      break;

    // === FLOW 4: HUBUNGI ADMIN ===
    case 'hubungi_admin':
      await bot.sendMessage(chatId, `
📞 *Hubungi Admin Kami:*

WhatsApp: *0813-9999-8888*  
Email: *tokopancingmantap@gmail.com*

Kami siap bantu kamu dengan semua kebutuhan pancingmu! 🎣
      `, { parse_mode: 'Markdown', ...mainMenu });
      break;

    default:
      fallback(chatId);
  }

  bot.answerCallbackQuery(query.id);
});

// =============================
// FLOW 2.1: PROSES PESAN PRODUK
// =============================
function handleOrder(msg) {
  const chatId = msg.chat.id;
  const orderText = msg.text;
  const items = parseOrder(orderText);
  const total = calculateTotal(items);

  if (total === 0) {
    bot.sendMessage(chatId, "Maaf, saya tidak menemukan produk valid dari pesanan kamu 😅", mainMenu);
    return;
  }

  bot.sendMessage(chatId, `
✅ Pesanan kamu: ${items.map(i => i.name).join(" + ")}  
💰 Total: Rp${total.toLocaleString('id-ID')}

Mau lanjut checkout? (ya/tidak)
  `, { parse_mode: 'Markdown' });

  bot.once('message', (reply) => {
    if (reply.text.toLowerCase() === "ya") {
      bot.sendMessage(chatId, "Silakan kirim *nama dan nomor HP* untuk konfirmasi pesanan.", { parse_mode: 'Markdown' });
      bot.once('message', (contact) => {
        bot.sendMessage(chatId, `
Terima kasih ${contact.text.split(" ")[0]}! 🙏  
Admin kami akan segera menghubungi kamu untuk konfirmasi pesanan 🎣

🎣 *Terima kasih sudah belanja di Toko Alat Pancing Mantap Jiwa!* 💚
        `, { parse_mode: 'Markdown', ...mainMenu });
      });
    } else {
      bot.sendMessage(chatId, "Baik, pesanan dibatalkan. Silakan lihat produk lain atau kembali ke menu utama.", mainMenu);
    }
  });
}

// =============================
// Fungsi Parsing & Hitung Total
// =============================
function parseOrder(orderText) {
  const foundItems = [];
  for (let key in produk) {
    if (orderText.toLowerCase().includes(key.toLowerCase())) {
      foundItems.push({ name: key, price: produk[key] });
    }
  }
  return foundItems;
}

function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.price, 0);
}

// =============================+
// FLOW 5: FALLBACK
// =============================
function fallback(chatId) {
  bot.sendMessage(chatId, `
Maaf, saya belum paham maksud kamu 😅  
Silakan pilih menu berikut:
1️⃣ Lihat Produk  
2️⃣ Pesan Alat Pancing  
3️⃣ Info Toko  
4️⃣ Hubungi Admin
  `, mainMenu);
}

console.log("🎣 Fishing Bot is running...");
