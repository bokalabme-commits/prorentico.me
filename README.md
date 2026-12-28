# ProRentico, sajt za Render

Obične HTML stranice u folderu `public`. Forme šalje Web3Forms na info@prorentico.me.

1. **Web3Forms ključ:** već je upisan u `public/site.js` (konstanta `KLJUC`). Javan je, nije lozinka.
2. **GitHub:** otpremite `render.yaml` i folder `public` u korijen repozitorija.
3. **Render:** New > Blueprint > izaberite repozitorij > Deploy Blueprint.
4. **Proba:** na adresi koja završava sa onrender.com pošaljite upit iz obje forme.
5. **Domen:** u Render-u, Settings > Custom Domains, dodajte prorentico.me.
6. **GoDaddy DNS:** A zapis `@` postavite na 216.24.57.1, a `www` neka bude CNAME na onrender.com adresu sajta. MX i TXT ne dirajte, to je pošta.

Nikad ne stavljajte Zoho lozinku u ovaj repozitorij. Sajtu nije potrebna.
