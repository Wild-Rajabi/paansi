// =============================
// 🚗 SEWA MOBIL BOT 🏁
// Telegram Bot Version
// =============================

const TelegramBot = require('node-telegram-bot-api');

// === MASUKKAN TOKEN TELEGRAM ANDA DI SINI ===
const token = process.env.TELEGRAM_BOT_TOKEN ||
'8260273639:AAGHNPEP-sX2cl___kE50irsA2d7UtR-Krs'; // ganti token kamu

const bot = new TelegramBot(token, { polling: true });

// =============================
// Data Layanan Sewa Mobil
// =============================
const carList = {
  "Avanza": 350000,
  "Xenia": 330000,
  "Innova": 500000,
  "Fortuner": 850000,
  "Pajero": 900000,
  "Hiace": 1000000
};

// =============================
// Inline Keyboard Menu Utama
// =============================
const mainMenu = {
  reply_markup: {
    inline_keyboard: [
      [{ text: "🚘 Lihat Daftar Mobil", callback_data: "lihat_mobil" }],
      [{ text: "🛒 Sewa Mobil Sekarang", callback_data: "pesan_mobil" }],
      [{ text: "📋 Cara Sewa", callback_data: "cara_sewa" }],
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
🏁 *Selamat Datang di BOT SEWA MOBIL!* 🚗

Saya *RentalBot*, siap bantu kamu pesan mobil dengan mudah dan cepat ⚡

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

    // === FLOW 1: LIHAT MOBIL ===
    case 'lihat_mobil':
      await bot.sendMessage(chatId, `
🚘 *Daftar Harga Sewa Mobil (per hari):*

- Avanza → Rp350.000  
- Xenia → Rp330.000  
- Innova → Rp500.000  
- Fortuner → Rp850.000  
- Pajero → Rp900.000  
- Hiace → Rp1.000.000  

Ketik *sewa Avanza 2 hari untuk Wildan* untuk mulai order.
      `, { parse_mode: 'Markdown' });
      break;

    // === FLOW 2: PESAN MOBIL ===
    case 'pesan_mobil':
      await bot.sendMessage(chatId, `
Silakan ketik pesanan kamu ya, contoh:
*Sewa Innova 3 hari untuk Wildan*
      `, { parse_mode: 'Markdown' });
      bot.once('message', (msg) => handleOrder(msg));
      break;

    // === FLOW 3: CARA SEWA ===
    case 'cara_sewa':
      await bot.sendMessage(chatId, `
📋 *Cara Sewa Mobil:*

1️⃣ Ketik contoh: *Sewa Avanza 2 hari untuk Wildan*  
2️⃣ Tunggu konfirmasi total harga 💰  
3️⃣ Lakukan pembayaran via transfer (DANA / OVO / BCA / GOPAY)  
4️⃣ Mobil akan dikirim ke alamat kamu 🚗  

⚡ *Cepat, Nyaman, dan Terpercaya!*
      `, { parse_mode: 'Markdown', ...mainMenu });
      break;

    // === FLOW 4: HUBUNGI ADMIN ===
    case 'hubungi_admin':
      await bot.sendMessage(chatId, `
📞 *Hubungi Admin untuk bantuan atau pemesanan manual:*

💬 WhatsApp: 0812-3456-7890  
📧 Email: sewamobil.id@gmail.com  
📱 Instagram: [@sewamobil.id](https://instagram.com/sewamobil.id)

Kami siap layani kamu 24 jam 🚗
      `, { parse_mode: 'Markdown', ...mainMenu });
      break;

    default:
      fallback(chatId);
  }

  bot.answerCallbackQuery(query.id);
});

// =============================
// FLOW: PROSES PESAN MOBIL
// =============================
function handleOrder(msg) {
  const chatId = msg.chat.id;
  const orderText = msg.text;

  const items = parseOrder(orderText);
  const total = calculateTotal(items, orderText);

  if (items.length === 0) {
    bot.sendMessage(chatId, "❌ Maaf, saya tidak menemukan jenis mobil yang valid.", mainMenu);
    return;
  }

  // Ambil durasi sewa (jumlah hari)
  const dayMatch = orderText.match(/(\d+)\s*hari/i);
  const days = dayMatch ? parseInt(dayMatch[1]) : 1;

  // Ambil nama pelanggan
  const match = orderText.match(/untuk\s(.+)/i);
  const customerName = match ? match[1] : "Pelanggan";

  bot.sendMessage(chatId, `
✅ Pesanan kamu:
${items.map(i => `• ${i.name} – Rp${i.price.toLocaleString('id-ID')}/hari`).join('\n')}
📆 Lama sewa: ${days} hari
👤 Atas nama: ${customerName}
💰 Total: *Rp${(total * days).toLocaleString('id-ID')}*

Lanjut checkout? (ketik *ya* atau *tidak*)
  `, { parse_mode: 'Markdown' });

  bot.once('message', (reply) => {
    if (reply.text.toLowerCase() === "ya") {
      bot.sendMessage(chatId, `
Silakan kirim *metode pembayaran* (contoh: DANA / OVO / BCA).

Setelah pembayaran diverifikasi, mobil akan segera dikirim ke alamat kamu 🚗
      `, { parse_mode: 'Markdown' });
      bot.once('message', (contact) => {
        bot.sendMessage(chatId, `
Terima kasih *${customerName}!* 🙏  
Pesanan kamu sedang diproses oleh tim kami 🛠️  

🚗 *Rental Mobil – Nyaman di Perjalanan, Aman di Hati!*
        `, { parse_mode: 'Markdown', ...mainMenu });
      });
    } else {
      bot.sendMessage(chatId, "Baik, pesanan dibatalkan. Silakan lihat menu lain.", mainMenu);
    }
  });
}

// =============================
// Fungsi Parsing & Hitung Total
// =============================
function parseOrder(orderText) {
  const foundItems = [];
  for (let key in carList) {
    if (orderText.toLowerCase().includes(key.toLowerCase())) {
      foundItems.push({ name: key, price: carList[key] });
    }
  }
  return foundItems;
}

function calculateTotal(items, orderText) {
  const dayMatch = orderText.match(/(\d+)\s*hari/i);
  const days = dayMatch ? parseInt(dayMatch[1]) : 1;
  const baseTotal = items.reduce((sum, item) => sum + item.price, 0);
  return baseTotal * days;
}

// =============================
// FALLBACK MESSAGE
// =============================
function fallback(chatId) {
  bot.sendMessage(chatId, `
Maaf, saya belum paham maksud kamu 😅  
Silakan pilih menu berikut:
1️⃣ Lihat Daftar Mobil  
2️⃣ Sewa Mobil Sekarang  
3️⃣ Cara Sewa  
4️⃣ Hubungi Admin
  `, mainMenu);
}

console.log("🚗 RentalMobilBot is running...");
