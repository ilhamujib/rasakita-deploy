import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';

const CartContext = createContext(null);

function storageKey(qrCode) {
  return `rasakita_cart_${qrCode || 'default'}`;
}

export function CartProvider({ children }) {
  const [activeQr, setActiveQr] = useState('RASAKITA-MEJA-08');
  const [meja, setMeja] = useState(null);
  const [idKeranjang, setIdKeranjang] = useState(null);
  const [items, setItems] = useState([]);

  // Muat keranjang tersimpan saat activeQr berubah
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey(activeQr));
      if (raw) {
        const parsed = JSON.parse(raw);
        setItems(Array.isArray(parsed.items) ? parsed.items : []);
        setIdKeranjang(parsed.idKeranjang || null);
      } else {
        setItems([]);
        setIdKeranjang(null);
      }
    } catch (_) {
      setItems([]);
      setIdKeranjang(null);
    }
  }, [activeQr]);

  // Simpan keranjang ke localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey(activeQr),
        JSON.stringify({ items, idKeranjang })
      );
    } catch (_) {
      // Abaikan galat storage
    }
  }, [activeQr, items, idKeranjang]);

  const setTableContext = (mejaData, qrCode) => {
    if (qrCode && qrCode !== activeQr) {
      setActiveQr(qrCode);
    }
    setMeja(mejaData);
  };

  const ensureServerKeranjang = async (idMejaTarget, qrCodeTarget) => {
    const idMejaUse = idMejaTarget || meja?.id_meja;
    const qrCodeUse = qrCodeTarget || meja?.qr_code || activeQr;
    if (!idMejaUse) throw new Error('Identitas meja tidak ditemukan.');
    const res = await api.initKeranjang(idMejaUse, qrCodeUse);
    const serverCartId = res.data.id_keranjang;
    setIdKeranjang(serverCartId);
    return serverCartId;
  };

  const addItem = (menu, jumlah = 1, catatan = '') => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id_menu === menu.id_menu);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          jumlah: next[idx].jumlah + jumlah,
          catatan: catatan.trim() !== '' ? catatan.trim() : next[idx].catatan
        };
        return next;
      }
      return [
        ...prev,
        {
          id_menu: menu.id_menu,
          nama_menu: menu.nama_menu,
          harga: Number(menu.harga),
          deskripsi: menu.deskripsi || '',
          jumlah,
          catatan: catatan.trim()
        }
      ];
    });
  };

  const updateQuantity = (idMenu, delta) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.id_menu === idMenu
            ? { ...item, jumlah: item.jumlah + delta }
            : item
        )
        .filter((item) => item.jumlah > 0)
    );
  };

  const updateCatatan = (idMenu, catatan) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id_menu === idMenu ? { ...item, catatan } : item
      )
    );
  };

  const removeItem = (idMenu) => {
    setItems((prev) => prev.filter((item) => item.id_menu !== idMenu));
  };

  const clearCart = () => {
    setItems([]);
    setIdKeranjang(null);
    try {
      localStorage.removeItem(storageKey(activeQr));
    } catch (_) {
      // Abaikan
    }
  };

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.jumlah, 0),
    [items]
  );

  const totalHarga = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.harga) * item.jumlah, 0),
    [items]
  );

  const value = {
    activeQr,
    meja,
    idKeranjang,
    items,
    totalItems,
    totalHarga,
    setTableContext,
    ensureServerKeranjang,
    addItem,
    updateQuantity,
    updateCatatan,
    removeItem,
    clearCart
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart harus digunakan di dalam CartProvider');
  return ctx;
}
