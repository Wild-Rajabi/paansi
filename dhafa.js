// =============================
// 💎 TOKO DIAMOND FF BOT 🔥
// Telegram Bot Version
// =============================

const TelegramBot = require('node-telegram-bot-api');

// === MASUKKAN TOKEN TELEGRAM ANDA DI SINI ===
const token = process.env.TELEGRAM_BOT_TOKEN || 
'8287491195:AAEBi_nUI-CLVAoKhMkGsUE3gJsHBFvEEmM';

const bot = new TelegramBot(token, { polling: true });

// =============================
// Data Produk Diamond FF
// =============================
const diamondList = {
  "50 Diamond": 8000,
  "70 Diamond": 11000,
  "140 Diamond": 21000,
  "355 Diamond": 52000,
  "720 Diamond": 102000,
  "1450 Diamond": 197000
};

// =============================
// Inline Keyboard Menu Utama
// =============================
const mainMenu = {
  reply_markup: {
    inline_keyboard: [
      [{ text: "💎 Lihat Harga Diamond", callback_data: "lihat_menu" }],
      [{ text: "🛒 Top Up Sekarang", callback_data: "pesan_diamond" }],
      [{ text: "📍 Cara Order", callback_data: "cara_order" }],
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
🔥 *Selamat Datang di TOKO DIAMOND FF!* 💎

Saya *FFDiamondBot*, siap bantu kamu top up diamond Free Fire dengan cepat dan aman ⚡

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

    // === FLOW 1: LIHAT MENU DIAMOND ===
    case 'lihat_menu':
      await bot.sendMessage(chatId, `
💎 *List Harga Diamond Free Fire:*

- 50 Diamond  → Rp8.000  
- 70 Diamond  → Rp11.000  
- 140 Diamond → Rp21.000  
- 355 Diamond → Rp52.000  
- 720 Diamond → Rp102.000  
- 1450 Diamond → Rp197.000  

Ketik *beli 140 Diamond* untuk mulai order.
      `, { parse_mode: 'Markdown' });
      break;

    // === FLOW 2: PESAN DIAMOND ===
    case 'pesan_diamond':
      await bot.sendMessage(chatId, `
Silakan ketik pesanan kamu ya, contoh:
*Beli 140 Diamond ID 123456789*
      `, { parse_mode: 'Markdown' });
      bot.once('message', (msg) => handleOrder(msg));
      break;

    // === FLOW 3: CARA ORDER ===
    case 'cara_order':
      await bot.sendMessage(chatId, `
📋 *Cara Order Diamond FF:*

1️⃣ Ketik contoh: *Beli 70 Diamond ID 123456789*  
2️⃣ Tunggu konfirmasi total harga 💰  
3️⃣ Lakukan pembayaran via transfer (DANA / GOPAY / OVO / BCA)  
4️⃣ Diamond dikirim otomatis ke akun kamu dalam 5-10 menit 🚀  

⚡ Cepat, Aman, dan Terpercaya!
      `, { parse_mode: 'Markdown', ...mainMenu });
      break;

    // === FLOW 4: HUBUNGI ADMIN ===
    case 'hubungi_admin':
      await bot.sendMessage(chatId, `
📞 *Hubungi Admin untuk bantuan:*

💬 WhatsApp: 0812-3456-7890  
📧 Email: topupffstore@gmail.com  
📱 Instagram: [@tokodiamond.ff](https://instagram.com/tokodiamond.ff)

Kami siap bantu kamu 24 jam 🔥
      `, { parse_mode: 'Markdown', ...mainMenu });
      break;

    default:
      fallback(chatId);
  }

  bot.answerCallbackQuery(query.id);
});

// =============================
// FLOW: PROSES PESAN DIAMOND
// =============================
function handleOrder(msg) {
  const chatId = msg.chat.id;
  const orderText = msg.text;

  const items = parseOrder(orderText);
  const total = calculateTotal(items);

  if (items.length === 0) {
    bot.sendMessage(chatId, "❌ Maaf, saya tidak menemukan jenis diamond yang valid.", mainMenu);
    return;
  }

  // Ambil ID player dari teks
  const match = orderText.match(/ID\s?(\d+)/i);
  const playerId = match ? match[1] : null;

  if (!playerId) {
    bot.sendMessage(chatId, "⚠️ Tolong sertakan *ID Free Fire* kamu ya.\nContoh: Beli 70 Diamond ID 123456789", { parse_mode: 'Markdown' });
    return;
  }

  bot.sendMessage(chatId, `
✅ Pesanan kamu:
${items.map(i => `• ${i.name} – Rp${i.price.toLocaleString('id-ID')}`).join('\n')}
🆔 ID FF: ${playerId}
💰 Total: *Rp${total.toLocaleString('id-ID')}*

Lanjut checkout? (ketik *ya* atau *tidak*)
  `, { parse_mode: 'Markdown' });

  bot.once('message', (reply) => {
    if (reply.text.toLowerCase() === "ya") {
      bot.sendMessage(chatId, `
Silakan kirim *nama & metode pembayaran* (contoh: Wildan / DANA).

Setelah pembayaran diverifikasi, diamond akan segera dikirim 💎
      `, { parse_mode: 'Markdown' });
      bot.once('message', (contact) => {
        bot.sendMessage(chatId, `
Terima kasih *${contact.text.split(" ")[0]}*! 🙏  
Admin kami akan segera memproses pesananmu 💨

🔥 *Top Up Diamond FF Beres!*  
Terima kasih sudah order di *Toko Diamond FF* 💎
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
  for (let key in diamondList) {
    if (orderText.toLowerCase().includes(key.toLowerCase().split(" ")[0])) {
      foundItems.push({ name: key, price: diamondList[key] });
    }
  }
  return foundItems;
}

function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.price, 0);
}

// =============================
// FALLBACK MESSAGE
// =============================
function fallback(chatId) {
  bot.sendMessage(chatId, `
Maaf, saya belum paham maksud kamu 😅  
Silakan pilih menu berikut:
1️⃣ Lihat Harga Diamond  
2️⃣ Top Up Sekarang  
3️⃣ Cara Order  
4️⃣ Hubungi Admin
  `, mainMenu);
}

console.log("💎 FF Diamond Bot is running...");
