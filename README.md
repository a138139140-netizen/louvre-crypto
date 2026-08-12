# Louvre Crypto — site

Site vitrine + simulateur de l'exchange crypto **Louvre Crypto**, exploité par **MAROAUTO Sp. z o.o.** (VASP Pologne, RDWW-1728). Statique (HTML/CSS/JS), bilingue FR/EN, sans dépendance externe (hors prix live CoinGecko et envoi de formulaire FormSubmit).

## Structure
- Pages FR à la racine, EN dans `en/`
- `assets/js/config.js` — **tout se personnalise ici** (marque, coordonnées, frais, cryptos, endpoint formulaire)
- `assets/js/main.js` — interactions (pyramide animée, calculateur, prix live, formulaire, inscription)
- `assets/css/styles.css` — thème « Pyramide du Louvre »

## Lancer en local
```bash
python -m http.server 8099
```

## Déploiement Fly.io
```bash
fly launch --no-deploy   # 1re fois : choisir le nom d'app + région (cdg = Paris)
fly deploy
```
Puis brancher le domaine :
```bash
fly certs add louvre-crypto.com
fly certs add www.louvre-crypto.com
```
Configurer ensuite les DNS chez le registrar (A/AAAA + CNAME) selon les valeurs indiquées par `fly certs show`.

## À compléter
- Téléphone dans `config.js`
- Hébergeur dans les mentions légales (`legal-compliance.html`)
- Validation juridique des textes (CGU, confidentialité, conformité) par un avocat
- Activer FormSubmit au 1er envoi (e-mail d'activation reçu sur support@louvre-crypto.com)
