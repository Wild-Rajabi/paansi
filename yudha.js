// =============================
// ☕ TOKO KOPI BOT 🌿
// Telegram Bot Version
// =============================

const TelegramBot = require('node-telegram-bot-api');

// === MASUKKAN TOKEN TELEGRAM ANDA DI SINI ===
const token = process.env.TELEGRAM_BOT_TOKEN ||
'7583393713:AAHjvqpdrJHhVK72eIPRRA7kYaVMzSgFa3E';

const bot = new TelegramBot(token, { polling: true });

// =============================
// Data Produk Kopi
// =============================
const coffeeList = {
  "Espresso": 15000,
  "Americano": 18000,
  "Cappuccino": 22000,
  "Latte": 23000,
  "Caramel Macchiato": 25000,
  "Cold Brew": 20000
};

// =============================
// Inline Keyboard Menu Utama
// =============================
const mainMenu = {
  reply_markup: {
    inline_keyboard: [
      [{ text: "☕ Lihat Menu Kopi", callback_data: "lihat_menu" }],
      [{ text: "🛒 Pesan Kopi Sekarang", callback_data: "pesan_kopi" }],
      [{ text: "📋 Cara Order", callback_data: "cara_order" }],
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
🌿 *Selamat Datang di TOKO KOPI BOT!* ☕

Saya *CoffeeBot*, siap bantu kamu pesan kopi favoritmu dengan mudah dan cepat ⚡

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

    // === FLOW 1: LIHAT MENU KOPI ===
    case 'lihat_menu':
      await bot.sendMessage(chatId, `
☕ *Menu & Harga Kopi:*

- Espresso → Rp15.000  
- Americano → Rp18.000  
- Cappuccino → Rp22.000  
- Latte → Rp23.000  
- Caramel Macchiato → Rp25.000  
- Cold Brew → Rp20.000  

Ketik *pesan Latte* untuk mulai order.
      `, { parse_mode: 'Markdown' });
      break;

    // === FLOW 2: PESAN KOPI ===
    case 'pesan_kopi':
      await bot.sendMessage(chatId, `
Silakan ketik pesanan kamu ya, contoh:
*Pesan 2 Latte untuk Wildan*
      `, { parse_mode: 'Markdown' });
      bot.once('message', (msg) => handleOrder(msg));
      break;

    // === FLOW 3: CARA ORDER ===
    case 'cara_order':
      await bot.sendMessage(chatId, `
📋 *Cara Order Kopi:*

1️⃣ Ketik contoh: *Pesan 2 Latte untuk Wildan*  
2️⃣ Tunggu konfirmasi total harga 💰  
3️⃣ Lakukan pembayaran via transfer (DANA / GOPAY / OVO / BCA)  
4️⃣ Kopi kamu akan segera disiapkan dan dikirim ☕  

🌿 *Cepat, Hangat, dan Nikmat!*
      `, { parse_mode: 'Markdown', ...mainMenu });
      break;

    // === FLOW 4: HUBUNGI ADMIN ===
    case 'hubungi_admin':
      await bot.sendMessage(chatId, `
📞 *Hubungi Admin untuk bantuan atau pemesanan offline:*

💬 WhatsApp: 0812-3456-7890  
📧 Email: tokokopi.id@gmail.com  
📱 Instagram: [@tokokopi.id](https://instagram.com/tokokopi.id)

Kami siap layani kamu setiap hari ☕
      `, { parse_mode: 'Markdown', ...mainMenu });
      break;

    default:
      fallback(chatId);
  }

  bot.answerCallbackQuery(query.id);
});

// =============================
// FLOW: PROSES PESAN KOPI
// =============================
function handleOrder(msg) {
  const chatId = msg.chat.id;
  const orderText = msg.text;

  const items = parseOrder(orderText);
  const total = calculateTotal(items);

  if (items.length === 0) {
    bot.sendMessage(chatId, "❌ Maaf, saya tidak menemukan jenis kopi yang valid.", mainMenu);
    return;
  }

  // Ambil nama pelanggan
  const match = orderText.match(/untuk\s(.+)/i);
  const customerName = match ? match[1] : "Pelanggan";

  bot.sendMessage(chatId, `
✅ Pesanan kamu:
${items.map(i => `• ${i.name} – Rp${i.price.toLocaleString('id-ID')}`).join('\n')}
👤 Atas nama: ${customerName}
💰 Total: *Rp${total.toLocaleString('id-ID')}*

Lanjut checkout? (ketik *ya* atau *tidak*)
  `, { parse_mode: 'Markdown' });

  bot.once('message', (reply) => {
    if (reply.text.toLowerCase() === "ya") {
      bot.sendMessage(chatId, `
Silakan kirim *metode pembayaran* (contoh: DANA / OVO / BCA).

Setelah pembayaran diverifikasi, kopi akan segera disiapkan ☕
      `, { parse_mode: 'Markdown' });
      bot.once('message', (contact) => {
        bot.sendMessage(chatId, `
Terima kasih *${customerName}!* 🙏  
Pesanan kamu sedang disiapkan barista kami ☕💨  

🌿 *Toko Kopi – Nikmati Hangatnya Setiap Tegukan*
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
  for (let key in coffeeList) {
    if (orderText.toLowerCase().includes(key.toLowerCase().split(" ")[0])) {
      foundItems.push({ name: key, price: coffeeList[key] });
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
1️⃣ Lihat Menu Kopi  
2️⃣ Pesan Kopi Sekarang  
3️⃣ Cara Order  
4️⃣ Hubungi Admin
  `, mainMenu);
}

console.log("☕ CoffeeBot is running...");
