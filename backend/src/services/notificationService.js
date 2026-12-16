/**
 * Layanan QR & Notifikasi (ILayananQRNotifikasi - Bab 3.2 & Bab 7.2)
 * Mengelola koneksi Server-Sent Events (SSE) ke layar Kitchen & Pelayan
 */
class NotificationService {
  constructor() {
    this.clients = new Set();
  }

  addClient(res) {
    this.clients.add(res);
  }

  removeClient(res) {
    this.clients.delete(res);
  }

  broadcast(eventName, payload) {
    const data = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const client of this.clients) {
      try {
        client.write(data);
      } catch (_) {
        this.clients.delete(client);
      }
    }
  }
}

module.exports = new NotificationService();
