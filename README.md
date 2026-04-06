# 🌲 čundry.cz
Interaktivní mapová aplikace pro turisty, milovníky přírody a čundráky. Umožňuje podrobné plánování off-roadových tras po těch nejmenších lesních i polních cestách s možností značení vlastních míst na spaní pod širákem a povolených ohnišť.

## ✨ Hlavní Funkce
- **🏔️ Pokročilé routování:** Využívá BRouter (profil pro horskou turistiku) zajišťující výpočet cest i přes neoficiální pěšinky.
- **⛺ Osobní databáze míst:** Kliknutím do mapy si zaznamenejte skrýše, přístřešky i studánky.
- **📔 Zápisník a Fotogalerie:** Ukládejte si k místům a trasám vlastní fotky a poznámky. 
- **💾 100% Soukromé:** Všechna uživatelská data, včetně fotek, se ukládají bezpečně do lokální vestavěné databáze vašeho prohlížeče (IndexedDB). Nic se neposílá na weby třetích stran.

## 🚀 Jak aplikaci spustit lokálně

1. Naklonujte si tento repozitář:
```bash
git clone https://github.com/vaseJmeno/cundry-cz.git
cd cundry-cz
```

2. Nainstalujte balíčky:
```bash
npm install
```

3. Spusťte vývojový server:
```bash
npm run dev
```
Následně otevřete zobrazenou adresu v prohlížeči (typicky `http://localhost:5173`).

---
Vybudováno pomocí: *React, Vite, TypeScript, Leaflet, LocalForage a mocného BRouter.*
